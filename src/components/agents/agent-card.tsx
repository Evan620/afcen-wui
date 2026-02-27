"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AGENTS, type AgentDef } from "@/lib/agents";
import { MessageSquare } from "lucide-react";

interface AgentCardProps {
  agentId: string;
}

export function AgentCard({ agentId }: AgentCardProps) {
  const agent = AGENTS[agentId];
  if (!agent) return null;

  const Icon = agent.icon;

  return (
    <Link href={`/chat/${agentId}`}>
      <Card className="group relative overflow-hidden border border-border/50 transition-all hover:border-border hover:shadow-md cursor-pointer">
        {/* Color accent bar */}
        <div
          className="h-1"
          style={{ backgroundColor: agent.colorHex }}
        />
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{
                backgroundColor: agent.colorHex + "15",
                color: agent.colorHex,
              }}
            >
              <Icon className="h-5 w-5" />
            </div>
            <Badge variant="secondary" className="text-xs font-normal">
              {agent.role}
            </Badge>
          </div>

          <div className="mt-4">
            <h3 className="font-heading text-base font-semibold">{agent.codename}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{agent.title}</p>
          </div>

          <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
            {agent.description}
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Start conversation</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
