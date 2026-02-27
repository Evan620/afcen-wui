import type WebSocket from "ws";

interface SessionEntry {
  userId: string;
  agentId: string;
  browserWs: WebSocket;
  gatewayWs: WebSocket;
  sessionKey: string;
  connectedAt: Date;
}

class SessionManager {
  private sessions = new Map<string, SessionEntry>();

  /** Key for the session map */
  private key(userId: string, agentId: string): string {
    return `${userId}:${agentId}`;
  }

  /** Register a new browser↔gateway WS pair */
  add(entry: SessionEntry): void {
    const key = this.key(entry.userId, entry.agentId);
    // Close existing session if any
    const existing = this.sessions.get(key);
    if (existing) {
      this.cleanup(key);
    }
    this.sessions.set(key, entry);
  }

  /** Get a session by userId + agentId */
  get(userId: string, agentId: string): SessionEntry | undefined {
    return this.sessions.get(this.key(userId, agentId));
  }

  /** Remove and close both WebSockets for a session */
  cleanup(key: string): void {
    const entry = this.sessions.get(key);
    if (entry) {
      try {
        if (entry.browserWs.readyState <= 1) entry.browserWs.close();
      } catch {}
      try {
        if (entry.gatewayWs.readyState <= 1) entry.gatewayWs.close();
      } catch {}
      this.sessions.delete(key);
    }
  }

  /** Remove session by userId + agentId */
  remove(userId: string, agentId: string): void {
    this.cleanup(this.key(userId, agentId));
  }

  /** Remove all sessions for a user */
  removeUser(userId: string): void {
    for (const [key, entry] of this.sessions) {
      if (entry.userId === userId) {
        this.cleanup(key);
      }
    }
  }

  /** Get count of active sessions */
  get count(): number {
    return this.sessions.size;
  }

  /** Get all active sessions (for monitoring) */
  getAll(): SessionEntry[] {
    return Array.from(this.sessions.values());
  }
}

export const sessionManager = new SessionManager();
