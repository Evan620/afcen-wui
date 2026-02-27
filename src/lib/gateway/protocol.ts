// OpenClaw Gateway WebSocket Protocol Types

export interface GatewayRequest {
  type: "req";
  id: string;
  method: string;
  params?: Record<string, unknown>;
}

export interface GatewayResponse {
  type: "res";
  id: string;
  ok: boolean;
  payload?: Record<string, unknown>;
  error?: { code: string; message: string };
}

export interface GatewayEvent {
  type: "event";
  event: string;
  payload?: Record<string, unknown>;
  seq?: number;
  stateVersion?: number;
}

export type GatewayFrame = GatewayRequest | GatewayResponse | GatewayEvent;

// Handshake
export interface ConnectChallenge {
  type: "event";
  event: "connect.challenge";
  payload: { nonce: string; ts: number };
}

export interface ConnectRequest {
  type: "req";
  id: string;
  method: "connect";
  params: {
    role: string;
    scopes: string[];
    device: { type: string; name: string };
    auth: { token: string };
  };
}

// Chat methods
export interface ChatSendParams {
  sessionKey: string;
  message: string;
  thinking?: boolean;
  attachments?: unknown[];
  timeoutMs?: number;
  idempotencyKey?: string;
}

export interface ChatSendResponse {
  runId: string;
  status: "started" | "queued";
}

export interface ChatHistoryParams {
  sessionKey: string;
  limit?: number;
  before?: string;
}

export interface ChatDeltaEvent {
  type: "event";
  event: "chat.delta";
  payload: {
    sessionKey: string;
    runId: string;
    delta: string;
    role: "assistant";
  };
}

export interface ChatFinalEvent {
  type: "event";
  event: "chat.final";
  payload: {
    sessionKey: string;
    runId: string;
    content: string;
    role: "assistant";
    model?: string;
    usage?: { input: number; output: number };
  };
}

export interface ChatErrorEvent {
  type: "event";
  event: "chat.error";
  payload: {
    sessionKey: string;
    runId: string;
    error: { code: string; message: string };
  };
}

export interface ChatToolCallEvent {
  type: "event";
  event: "chat.tool_call";
  payload: {
    sessionKey: string;
    runId: string;
    toolName: string;
    args: Record<string, unknown>;
    status: "started" | "completed" | "error";
    result?: unknown;
  };
}

// Session key helper
export function makeSessionKey(agentId: string, userId: string): string {
  return `agent:${agentId}:${userId}`;
}

// Generate unique request ID
let reqCounter = 0;
export function makeReqId(): string {
  return `req_${Date.now()}_${++reqCounter}`;
}

// Generate idempotency key
export function makeIdempotencyKey(): string {
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
