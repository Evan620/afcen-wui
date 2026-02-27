import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { canAccessAgent } from "@/lib/rbac";
import { getChatHistory } from "@/lib/gateway/client";
import { makeSessionKey } from "@/lib/gateway/protocol";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ agentId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { agentId } = await params;

  const hasAccess = await canAccessAgent(session.user.id, agentId);
  if (!hasAccess) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const sessionKey = makeSessionKey(agentId, session.user.id);

  try {
    const history = await getChatHistory({ sessionKey });
    return NextResponse.json({ history });
  } catch (err) {
    console.error("[chat-history] Failed:", err);
    return NextResponse.json(
      { error: "Failed to fetch chat history" },
      { status: 502 }
    );
  }
}
