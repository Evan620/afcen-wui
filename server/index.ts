import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { WebSocketServer } from "ws";
import { createGatewayProxy } from "./gateway-proxy";
import { makeSessionKey } from "../src/lib/gateway/protocol";

// Dynamic import for auth verification
const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

async function main() {
  const app = next({ dev, hostname, port });
  const handle = app.getRequestHandler();

  await app.prepare();

  const server = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  // WebSocket server — only for /api/ws path
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", async (req, socket, head) => {
    const { pathname, query } = parse(req.url!, true);

    if (pathname !== "/api/ws") {
      // Let Next.js handle its own upgrade requests (HMR, etc.)
      return;
    }

    const agentId = query.agentId as string;
    if (!agentId) {
      socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
      socket.destroy();
      return;
    }

    // Extract session token from cookie
    const cookies = parseCookies(req.headers.cookie || "");
    const cookieNames = [
      "__Secure-authjs.session-token",
      "authjs.session-token",
      "next-auth.session-token",
    ];
    let sessionToken: string | undefined;
    let matchedCookieName: string | undefined;
    for (const name of cookieNames) {
      if (cookies[name]) {
        sessionToken = cookies[name];
        matchedCookieName = name;
        break;
      }
    }

    if (!sessionToken || !matchedCookieName) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    // Verify JWT and get user info
    // We use a lightweight approach: decode the JWT to get userId
    // The JWT is signed by NextAuth, so we verify using the same secret
    let userId: string;
    try {
      const userInfo = await verifySessionToken(sessionToken, matchedCookieName);
      if (!userInfo) throw new Error("Invalid session");
      userId = userInfo.userId;

      // Check RBAC
      const hasAccess = await checkAgentAccess(userId, agentId);
      if (!hasAccess) {
        socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
        socket.destroy();
        return;
      }
    } catch (err) {
      console.error("[ws-upgrade] Auth error:", err);
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    const sessionKey = makeSessionKey(agentId, userId);

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit("connection", ws, req);

      createGatewayProxy(ws, req, {
        userId,
        agentId,
        sessionKey,
        onAudit: async (entry) => {
          // Lazy import to avoid circular deps
          const { logAudit } = await import("../src/lib/audit");
          logAudit({
            ...entry,
            ipAddress:
              (req.headers["x-forwarded-for"] as string)?.split(",")[0] ||
              req.socket.remoteAddress,
            userAgent: req.headers["user-agent"],
          });
        },
      });
    });
  });

  server.listen(port, hostname, () => {
    console.log(`> AfCEN Agent Portal ready on http://${hostname}:${port}`);
    console.log(`> WebSocket proxy listening on ws://${hostname}:${port}/api/ws`);
    console.log(`> Environment: ${dev ? "development" : "production"}`);
  });
}

// Helper: parse cookies
function parseCookies(cookieHeader: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  cookieHeader.split(";").forEach((cookie) => {
    const [name, ...rest] = cookie.trim().split("=");
    if (name) cookies[name] = decodeURIComponent(rest.join("="));
  });
  return cookies;
}

// Helper: verify session token using jose (NextAuth JWT)
async function verifySessionToken(
  token: string,
  cookieName: string
): Promise<{ userId: string; role: string } | null> {
  try {
    const { decode } = await import("next-auth/jwt");
    const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
    if (!secret) throw new Error("No NEXTAUTH_SECRET configured");

    const decoded = await decode({
      token,
      secret,
      salt: cookieName,
    });

    if (!decoded?.userId) return null;
    return { userId: decoded.userId as string, role: decoded.role as string };
  } catch (err) {
    console.error("[auth] Token verification failed:", err);
    return null;
  }
}

// Helper: check agent access in DB
async function checkAgentAccess(
  userId: string,
  agentId: string
): Promise<boolean> {
  const { canAccessAgent } = await import("../src/lib/rbac");
  return canAccessAgent(userId, agentId);
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
