import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUserAgentIds } from "@/lib/rbac";
import { AGENTS } from "@/lib/agents";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const agentIds = await getUserAgentIds(session.user.id);
  const agents = agentIds
    .map((id) => AGENTS[id])
    .filter(Boolean)
    .map((a) => ({
      id: a.id,
      codename: a.codename,
      title: a.title,
      role: a.role,
      color: a.color,
      colorHex: a.colorHex,
      description: a.description,
    }));

  return NextResponse.json({ agents });
}
