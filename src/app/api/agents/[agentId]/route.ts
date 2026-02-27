import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { canAccessAgent } from "@/lib/rbac";
import { AGENTS } from "@/lib/agents";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ agentId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { agentId } = await params;
  const agent = AGENTS[agentId];
  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const hasAccess = await canAccessAgent(session.user.id, agentId);
  if (!hasAccess) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  return NextResponse.json({
    id: agent.id,
    codename: agent.codename,
    title: agent.title,
    role: agent.role,
    color: agent.color,
    colorHex: agent.colorHex,
    description: agent.description,
  });
}
