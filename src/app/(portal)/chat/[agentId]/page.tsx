"use client";

import { useSession } from "next-auth/react";
import { useParams, redirect } from "next/navigation";
import { ChatContainer } from "@/components/chat/chat-container";
import { AGENTS } from "@/lib/agents";
import { useEffect, useState } from "react";

export default function ChatPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const agentId = params.agentId as string;
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      fetch(`/api/agents/${agentId}`)
        .then((res) => {
          if (res.ok) setHasAccess(true);
          else setHasAccess(false);
        })
        .catch(() => setHasAccess(false));
    }
  }, [status, agentId]);

  if (status === "loading" || hasAccess === null) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!session) {
    redirect("/login");
  }

  if (!AGENTS[agentId]) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading text-xl font-semibold">Agent not found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The agent &quot;{agentId}&quot; does not exist.
          </p>
        </div>
      </div>
    );
  }

  if (hasAccess === false) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="font-heading text-xl font-semibold">Access denied</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            You don&apos;t have permission to chat with this agent.
          </p>
        </div>
      </div>
    );
  }

  return <ChatContainer agentId={agentId} userId={session.user.id} />;
}
