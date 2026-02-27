import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserAgentIds } from "@/lib/rbac";
import { AgentGrid } from "@/components/agents/agent-grid";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const agentIds = await getUserAgentIds(session.user.id);

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold">
          Welcome back{session.user.name ? `, ${session.user.name.split(" ")[0]}` : ""}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Select an agent to start a conversation
        </p>
      </div>

      <AgentGrid agentIds={agentIds} />
    </div>
  );
}
