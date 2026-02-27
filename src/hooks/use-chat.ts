"use client";

import { useCallback } from "react";
import { useGateway } from "./use-gateway";
import { useChatStore, type ChatMessage } from "@/stores/chat-store";

interface UseChatOptions {
  agentId: string;
  userId: string;
}

export function useChat({ agentId, userId }: UseChatOptions) {
  const {
    messages,
    isStreaming,
    isConnected,
    isConnecting,
    error,
  } = useChatStore();

  const { addMessage, setError } = useChatStore();

  const { sendMessage: gatewaySend, abortChat, fetchHistory, reconnect } =
    useGateway({ agentId, userId });

  const sendMessage = useCallback(
    (content: string) => {
      if (!content.trim()) return;
      if (isStreaming) return;

      // Add user message to store
      const userMessage: ChatMessage = {
        id: `msg_${Date.now()}_user`,
        role: "user",
        content: content.trim(),
        timestamp: new Date(),
      };
      addMessage(userMessage);
      setError(null);

      // Send via gateway
      gatewaySend(content.trim());
    },
    [isStreaming, addMessage, setError, gatewaySend]
  );

  return {
    messages,
    isStreaming,
    isConnected,
    isConnecting,
    error,
    sendMessage,
    abortChat,
    fetchHistory,
    reconnect,
  };
}
