import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

export async function getUserAgentIds(userId: string): Promise<string[]> {
  const access = await prisma.agentAccess.findMany({
    where: { userId },
    select: { agentId: true },
  });
  return access.map((a) => a.agentId);
}

export async function canAccessAgent(
  userId: string,
  agentId: string,
): Promise<boolean> {
  const access = await prisma.agentAccess.findUnique({
    where: { userId_agentId: { userId, agentId } },
  });
  return !!access;
}

export function isAdmin(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "ADMIN";
}

export function isSuperAdmin(role: UserRole): boolean {
  return role === "SUPER_ADMIN";
}
