import WebSocket from "ws";
import {
  type GatewayFrame,
  type GatewayResponse,
  type ChatHistoryParams,
  makeReqId,
} from "./protocol";

const GATEWAY_URL = process.env.OPENCLAW_GATEWAY_URL || "ws://127.0.0.1:18789";
const GATEWAY_TOKEN = process.env.OPENCLAW_GATEWAY_TOKEN || "";

/**
 * Server-side OpenClaw gateway client for one-shot requests
 * (e.g., fetching chat history from API routes).
 * For streaming chat, the WS proxy handles everything.
 */
export async function gatewayRequest(
  method: string,
  params: Record<string, unknown>,
  timeoutMs = 10000
): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(GATEWAY_URL);
    const reqId = makeReqId();
    let settled = false;

    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        ws.close();
        reject(new Error(`Gateway request timed out after ${timeoutMs}ms`));
      }
    }, timeoutMs);

    ws.on("open", () => {
      // Wait for challenge, then connect
    });

    ws.on("message", (data: Buffer) => {
      try {
        const frame: GatewayFrame = JSON.parse(data.toString());

        // Handle connect challenge
        if (frame.type === "event" && frame.event === "connect.challenge") {
          ws.send(
            JSON.stringify({
              type: "req",
              id: makeReqId(),
              method: "connect",
              params: {
                role: "client",
                scopes: ["chat"],
                device: { type: "server", name: "afcen-portal" },
                auth: { token: GATEWAY_TOKEN },
              },
            })
          );
          return;
        }

        // Handle connect response (hello-ok), then send our actual request
        if (frame.type === "res" && frame.ok && !settled) {
          // Check if this is the connect response by seeing if we haven't sent our request yet
          if (frame.id !== reqId) {
            ws.send(
              JSON.stringify({
                type: "req",
                id: reqId,
                method,
                params,
              })
            );
            return;
          }
        }

        // Handle our actual response
        if (frame.type === "res" && frame.id === reqId) {
          settled = true;
          clearTimeout(timeout);
          ws.close();
          resolve(frame as GatewayResponse);
        }
      } catch (err) {
        // Ignore parse errors
      }
    });

    ws.on("error", (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(err);
      }
    });

    ws.on("close", () => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(new Error("Gateway connection closed unexpectedly"));
      }
    });
  });
}

/**
 * Fetch chat history for a session
 */
export async function getChatHistory(params: ChatHistoryParams) {
  const res = await gatewayRequest("chat.history", params as unknown as Record<string, unknown>);
  if (!res.ok) {
    throw new Error(res.error?.message || "Failed to fetch chat history");
  }
  return res.payload;
}
