"use client";

import { useCallback, useEffect, useRef } from "react";
import { useChatStore } from "@/stores/chat-store";
import {
  makeSessionKey,
  makeReqId,
  makeIdempotencyKey,
  type GatewayFrame,
} from "@/lib/gateway/protocol";

interface UseGatewayOptions {
  agentId: string;
  userId: string;
  enabled?: boolean;
}

const MAX_RECONNECT_DELAY = 30000;
const BASE_RECONNECT_DELAY = 1000;

export function useGateway({ agentId, userId, enabled = true }: UseGatewayOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempt = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const {
    setConnected,
    setConnecting,
    setError,
    setStreaming,
    setCurrentRunId,
    appendDelta,
    finalizeMessage,
    addToolCall,
    updateToolCall,
  } = useChatStore();

  const sessionKey = makeSessionKey(agentId, userId);

  const connect = useCallback(() => {
    if (!enabled || !mountedRef.current) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setConnecting(true);
    setError(null);

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/api/ws?agentId=${agentId}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      reconnectAttempt.current = 0;
    };

    ws.onmessage = (event) => {
      try {
        const frame = JSON.parse(event.data);

        // Proxy ready signal
        if (frame.type === "proxy.ready") {
          setConnecting(false);
          setConnected(true);
          setError(null);
          return;
        }

        // Proxy disconnected
        if (frame.type === "proxy.disconnected" || frame.type === "proxy.error") {
          setError(frame.message || "Connection lost");
          setConnected(false);
          return;
        }

        // Gateway response to chat.send
        if (frame.type === "res" && frame.ok && frame.payload?.runId) {
          setCurrentRunId(frame.payload.runId as string);
          setStreaming(true);
          return;
        }

        // Gateway error response
        if (frame.type === "res" && !frame.ok) {
          setError(frame.error?.message || "Request failed");
          setStreaming(false);
          return;
        }

        // Chat events
        if (frame.type === "event") {
          switch (frame.event) {
            case "chat.delta":
              appendDelta(
                frame.payload?.runId as string,
                frame.payload?.delta as string
              );
              break;

            case "chat.final":
              finalizeMessage(
                frame.payload?.runId as string,
                frame.payload?.content as string
              );
              break;

            case "chat.error":
              setError(frame.payload?.error?.message || "Chat error");
              setStreaming(false);
              break;

            case "chat.tool_call":
              if (frame.payload?.status === "started") {
                addToolCall(frame.payload.runId as string, {
                  toolName: frame.payload.toolName as string,
                  status: "started",
                  args: frame.payload.args as Record<string, unknown>,
                });
              } else {
                updateToolCall(
                  frame.payload?.runId as string,
                  frame.payload?.toolName as string,
                  {
                    status: frame.payload?.status as "completed" | "error",
                    result: frame.payload?.result,
                  }
                );
              }
              break;
          }
        }
      } catch {
        // Ignore parse errors
      }
    };

    ws.onclose = () => {
      setConnected(false);
      setConnecting(false);
      wsRef.current = null;

      // Reconnect with exponential backoff
      if (mountedRef.current && enabled) {
        const delay = Math.min(
          BASE_RECONNECT_DELAY * Math.pow(2, reconnectAttempt.current),
          MAX_RECONNECT_DELAY
        );
        reconnectAttempt.current++;
        reconnectTimer.current = setTimeout(connect, delay);
      }
    };

    ws.onerror = () => {
      // onclose will fire after this
    };
  }, [
    agentId,
    enabled,
    setConnected,
    setConnecting,
    setError,
    setStreaming,
    setCurrentRunId,
    appendDelta,
    finalizeMessage,
    addToolCall,
    updateToolCall,
  ]);

  // Send a chat message
  const sendMessage = useCallback(
    (message: string) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        setError("Not connected");
        return;
      }

      const frame = {
        type: "req",
        id: makeReqId(),
        method: "chat.send",
        params: {
          sessionKey,
          message,
          idempotencyKey: makeIdempotencyKey(),
        },
      };

      ws.send(JSON.stringify(frame));
    },
    [sessionKey, setError]
  );

  // Abort current chat
  const abortChat = useCallback(() => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    const runId = useChatStore.getState().currentRunId;
    if (!runId) return;

    ws.send(
      JSON.stringify({
        type: "req",
        id: makeReqId(),
        method: "chat.abort",
        params: { sessionKey, runId },
      })
    );
  }, [sessionKey]);

  // Fetch history
  const fetchHistory = useCallback(() => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    ws.send(
      JSON.stringify({
        type: "req",
        id: makeReqId(),
        method: "chat.history",
        params: { sessionKey },
      })
    );
  }, [sessionKey]);

  // Connect on mount
  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  return {
    sendMessage,
    abortChat,
    fetchHistory,
    reconnect: connect,
  };
}
