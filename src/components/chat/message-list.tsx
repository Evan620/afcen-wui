"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";
import { MessageBubble } from "./message-bubble";
import type { ChatMessage } from "@/stores/chat-store";
import type { AgentDef } from "@/lib/agents";

interface MessageListProps {
  messages: ChatMessage[];
  agent?: AgentDef;
}

export function MessageList({ messages, agent }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior });
  }, []);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollToBottom();
  }, [messages.length, messages[messages.length - 1]?.content, scrollToBottom]);

  // Track scroll position
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 100);
  }, []);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-center">
        <div>
          {agent && (
            <div
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: agent.colorHex + "15",
                color: agent.colorHex,
              }}
            >
              <agent.icon className="h-8 w-8" />
            </div>
          )}
          <h3 className="font-heading text-lg font-semibold">
            {agent ? `Chat with ${agent.codename}` : "Start a conversation"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {agent?.description || "Send a message to begin"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 overflow-hidden">
      <div
        ref={scrollRef}
        className="h-full overflow-y-auto px-4 py-4"
        onScroll={handleScroll}
      >
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} agent={agent} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <Button
          onClick={() => scrollToBottom()}
          size="icon"
          variant="secondary"
          className="absolute bottom-4 right-4 h-8 w-8 rounded-full shadow-md cursor-pointer"
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
