import { prisma } from "@/lib/prisma";

interface AuditEntry {
  userId: string;
  agentId?: string;
  action: string;
  direction?: string;
  messagePreview?: string;
  sessionKey?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

export async function logAudit(entry: AuditEntry): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: entry.userId,
        agentId: entry.agentId,
        action: entry.action,
        direction: entry.direction,
        messagePreview: entry.messagePreview?.slice(0, 200),
        sessionKey: entry.sessionKey,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        metadata: entry.metadata ?? undefined,
      },
    });
  } catch (err) {
    console.error("[audit] Failed to log:", err);
  }
}
