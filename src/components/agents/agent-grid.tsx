import { AgentCard } from "./agent-card";

interface AgentGridProps {
  agentIds: string[];
}

export function AgentGrid({ agentIds }: AgentGridProps) {
  if (agentIds.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg font-medium text-muted-foreground">No agents assigned</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Contact your administrator to get access to agents.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {agentIds.map((id) => (
        <AgentCard key={id} agentId={id} />
      ))}
    </div>
  );
}
