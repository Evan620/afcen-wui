"use client";

import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MarkdownRenderer } from "./markdown-renderer";
import { Wrench, Loader2 } from "lucide-react";
import type { ChatMessage } from "@/stores/chat-store";
import type { AgentDef } from "@/lib/agents";

interface MessageBubbleProps {
  message: ChatMessage;
  agent?: AgentDef;
}

export function MessageBubble({ message, agent }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <Avatar className="h-8 w-8 shrink-0 mt-0.5">
        <AvatarFallback
          className={cn(
            "text-xs font-medium",
            isUser
              ? "bg-primary/10 text-primary"
              : "text-white"
          )}
          style={
            !isUser && agent
              ? { backgroundColor: agent.colorHex + "20", color: agent.colorHex }
              : undefined
          }
        >
          {isUser ? "You" : agent?.role?.slice(0, 2) || "AI"}
        </AvatarFallback>
      </Avatar>

      {/* Message content */}
      <div
        className={cn(
          "max-w-[80%] rounded-xl px-4 py-2.5",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted"
        )}
      >
        {isUser ? (
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="text-sm">
            <MarkdownRenderer content={message.content} />
            {message.isStreaming && (
              <span className="inline-block ml-0.5 h-4 w-0.5 animate-pulse bg-current" />
            )}
          </div>
        )}

        {/* Tool calls */}
        {message.toolCalls && message.toolCalls.length > 0 && (
          <div className="mt-2 space-y-1">
            {message.toolCalls.map((tc, i) => (
              <div
                key={`${tc.toolName}-${i}`}
                className="flex items-center gap-2 rounded-md bg-background/50 px-2 py-1 text-xs"
              >
                {tc.status === "started" ? (
                  <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                ) : (
                  <Wrench className="h-3 w-3 text-muted-foreground" />
                )}
                <span className="font-mono text-muted-foreground">
                  {tc.toolName}
                </span>
                {tc.status === "completed" && (
                  <span className="text-emerald-500">done</span>
                )}
                {tc.status === "error" && (
                  <span className="text-destructive">failed</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <p
          className={cn(
            "mt-1 text-[10px]",
            isUser ? "text-primary-foreground/60" : "text-muted-foreground"
          )}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
}
