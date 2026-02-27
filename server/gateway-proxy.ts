import { WebSocket as WsWebSocket, type WebSocket } from "ws";
import type { IncomingMessage } from "http";
import { makeSessionKey, makeReqId, type GatewayFrame } from "../src/lib/gateway/protocol";
import { sessionManager } from "./session-manager";

const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL || "ws://127.0.0.1:18789";
const GATEWAY_TOKEN = process.env.OPENCLAW_GATEWAY_TOKEN || "";

interface ProxyContext {
  userId: string;
  agentId: string;
  sessionKey: string;
  onAudit: (entry: {
    userId: string;
    agentId: string;
    action: string;
    direction: string;
    messagePreview?: string;
    sessionKey: string;
  }) => void;
}

/**
 * Create a bidirectional WebSocket proxy between a browser client
 * and the OpenClaw gateway, with auth injection and message interception.
 */
export function createGatewayProxy(
  browserWs: WebSocket,
  req: IncomingMessage,
  ctx: ProxyContext
): void {
  const { userId, agentId, sessionKey, onAudit } = ctx;

  // Connect to upstream gateway
  const gatewayWs = new WsWebSocket(GATEWAY_URL);
  let gatewayReady = false;
  let connectReqId: string | null = null;

  // Track session
  sessionManager.add({
    userId,
    agentId,
    browserWs,
    gatewayWs,
    sessionKey,
    connectedAt: new Date(),
  });

  // ---- Gateway → Browser relay ----
  gatewayWs.on("message", (data: Buffer) => {
    try {
      const frame: GatewayFrame = JSON.parse(data.toString());

      // Handle connect challenge — inject auth token (browser never sees this)
      if (frame.type === "event" && frame.event === "connect.challenge") {
        connectReqId = makeReqId();
        gatewayWs.send(
          JSON.stringify({
            type: "req",
            id: connectReqId,
            method: "connect",
            params: {
              role: "client",
              scopes: ["chat"],
              device: { type: "web", name: `portal:${userId}` },
              auth: { token: GATEWAY_TOKEN },
            },
          })
        );
        return; // Don't forward challenge to browser
      }

      // Handle connect response
      if (frame.type === "res" && frame.id === connectReqId) {
        gatewayReady = true;
        // Notify browser that proxy is ready
        browserWs.send(JSON.stringify({ type: "proxy.ready" }));
        return;
      }

      // Audit response events
      if (frame.type === "event") {
        if (frame.event === "chat.final" || frame.event === "chat.delta") {
          const preview =
            frame.event === "chat.final"
              ? (frame.payload?.content as string)?.slice(0, 200)
              : undefined;
          if (frame.event === "chat.final") {
            onAudit({
              userId,
              agentId,
              action: "chat.response",
              direction: "inbound",
              messagePreview: preview,
              sessionKey,
            });
          }
        }
      }

      // Forward everything else to browser
      if (browserWs.readyState === WsWebSocket.OPEN) {
        browserWs.send(data.toString());
      }
    } catch {
      // Forward raw data on parse error
      if (browserWs.readyState === WsWebSocket.OPEN) {
        browserWs.send(data.toString());
      }
    }
  });

  // ---- Browser → Gateway relay ----
  browserWs.on("message", (data: Buffer) => {
    try {
      const frame: GatewayFrame = JSON.parse(data.toString());

      // Validate: only allow chat methods
      if (frame.type === "req") {
        const allowed = ["chat.send", "chat.history", "chat.abort", "chat.inject"];
        if (!allowed.includes(frame.method)) {
          browserWs.send(
            JSON.stringify({
              type: "res",
              id: frame.id,
              ok: false,
              error: { code: "FORBIDDEN", message: `Method ${frame.method} not allowed` },
            })
          );
          return;
        }

        // Enforce session key scoping
        if (frame.params?.sessionKey) {
          const expectedKey = makeSessionKey(agentId, userId);
          if (frame.params.sessionKey !== expectedKey) {
            browserWs.send(
              JSON.stringify({
                type: "res",
                id: frame.id,
                ok: false,
                error: { code: "FORBIDDEN", message: "Session key mismatch" },
              })
            );
            return;
          }
        }

        // Auto-inject session key if missing
        if (frame.method === "chat.send" && !frame.params?.sessionKey) {
          frame.params = frame.params || {};
          frame.params.sessionKey = makeSessionKey(agentId, userId);
        }

        // Audit outbound messages
        if (frame.method === "chat.send") {
          onAudit({
            userId,
            agentId,
            action: "chat.send",
            direction: "outbound",
            messagePreview: (frame.params?.message as string)?.slice(0, 200),
            sessionKey: (frame.params?.sessionKey as string) || sessionKey,
          });
        }
      }

      // Forward to gateway
      if (gatewayReady && gatewayWs.readyState === WsWebSocket.OPEN) {
        gatewayWs.send(JSON.stringify(frame));
      } else {
        // Queue or reject if not ready
        browserWs.send(
          JSON.stringify({
            type: "error",
            message: "Gateway not ready yet",
          })
        );
      }
    } catch {
      // Invalid JSON from browser — ignore
    }
  });

  // ---- Cleanup ----
  browserWs.on("close", () => {
    sessionManager.remove(userId, agentId);
  });

  gatewayWs.on("close", () => {
    if (browserWs.readyState === WsWebSocket.OPEN) {
      browserWs.send(JSON.stringify({ type: "proxy.disconnected" }));
      browserWs.close();
    }
    sessionManager.remove(userId, agentId);
  });

  gatewayWs.on("error", (err) => {
    console.error(`[gateway-proxy] Gateway WS error for ${userId}/${agentId}:`, err.message);
    if (browserWs.readyState === WsWebSocket.OPEN) {
      browserWs.send(
        JSON.stringify({
          type: "proxy.error",
          message: "Gateway connection error",
        })
      );
    }
    sessionManager.remove(userId, agentId);
  });

  browserWs.on("error", (err) => {
    console.error(`[gateway-proxy] Browser WS error for ${userId}/${agentId}:`, err.message);
    sessionManager.remove(userId, agentId);
  });
}
