import { create } from "zustand";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  runId?: string;
  isStreaming?: boolean;
  toolCalls?: Array<{
    toolName: string;
    status: "started" | "completed" | "error";
    args?: Record<string, unknown>;
    result?: unknown;
  }>;
}

interface ChatState {
  messages: ChatMessage[];
  isStreaming: boolean;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  currentRunId: string | null;

  // Actions
  addMessage: (message: ChatMessage) => void;
  appendDelta: (runId: string, delta: string) => void;
  finalizeMessage: (runId: string, content: string) => void;
  setStreaming: (streaming: boolean) => void;
  setConnected: (connected: boolean) => void;
  setConnecting: (connecting: boolean) => void;
  setError: (error: string | null) => void;
  setCurrentRunId: (runId: string | null) => void;
  addToolCall: (
    runId: string,
    toolCall: ChatMessage["toolCalls"][0]
  ) => void;
  updateToolCall: (
    runId: string,
    toolName: string,
    update: Partial<ChatMessage["toolCalls"][0]>
  ) => void;
  setMessages: (messages: ChatMessage[]) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isStreaming: false,
  isConnected: false,
  isConnecting: false,
  error: null,
  currentRunId: null,

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  appendDelta: (runId, delta) =>
    set((state) => {
      const messages = [...state.messages];
      const idx = messages.findIndex(
        (m) => m.runId === runId && m.role === "assistant"
      );
      if (idx >= 0) {
        messages[idx] = {
          ...messages[idx],
          content: messages[idx].content + delta,
        };
      } else {
        // Create new streaming message
        messages.push({
          id: `msg_${Date.now()}`,
          role: "assistant",
          content: delta,
          timestamp: new Date(),
          runId,
          isStreaming: true,
        });
      }
      return { messages };
    }),

  finalizeMessage: (runId, content) =>
    set((state) => {
      const messages = state.messages.map((m) =>
        m.runId === runId && m.role === "assistant"
          ? { ...m, content, isStreaming: false }
          : m
      );
      return { messages, isStreaming: false, currentRunId: null };
    }),

  setStreaming: (isStreaming) => set({ isStreaming }),
  setConnected: (isConnected) => set({ isConnected }),
  setConnecting: (isConnecting) => set({ isConnecting }),
  setError: (error) => set({ error }),
  setCurrentRunId: (currentRunId) => set({ currentRunId }),

  addToolCall: (runId, toolCall) =>
    set((state) => {
      const messages = state.messages.map((m) => {
        if (m.runId === runId && m.role === "assistant") {
          return {
            ...m,
            toolCalls: [...(m.toolCalls || []), toolCall],
          };
        }
        return m;
      });
      return { messages };
    }),

  updateToolCall: (runId, toolName, update) =>
    set((state) => {
      const messages = state.messages.map((m) => {
        if (m.runId === runId && m.role === "assistant" && m.toolCalls) {
          const toolCalls = m.toolCalls.map((tc) =>
            tc.toolName === toolName ? { ...tc, ...update } : tc
          );
          return { ...m, toolCalls };
        }
        return m;
      });
      return { messages };
    }),

  setMessages: (messages) => set({ messages }),
  clearMessages: () =>
    set({ messages: [], isStreaming: false, currentRunId: null, error: null }),
}));
