"use client";

import { useChat } from "@/hooks/use-chat";
import { ChatInput } from "./chat-input";
import { MessageList } from "./message-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { getAgent } from "@/lib/agents";

interface ChatContainerProps {
  agentId: string;
  userId: string;
}

export function ChatContainer({ agentId, userId }: ChatContainerProps) {
  const agent = getAgent(agentId);
  const {
    messages,
    isStreaming,
    isConnected,
    isConnecting,
    error,
    sendMessage,
    abortChat,
    reconnect,
  } = useChat({ agentId, userId });

  return (
    <div className="flex h-full flex-col">
      {/* Connection status bar */}
      {(error || isConnecting) && (
        <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-2">
          <div className="flex items-center gap-2 text-sm">
            {isConnecting ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground">Connecting to gateway...</span>
              </>
            ) : error ? (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                <span className="text-destructive">{error}</span>
              </>
            ) : null}
          </div>
          {error && (
            <Button
              variant="ghost"
              size="sm"
              onClick={reconnect}
              className="h-7 text-xs cursor-pointer"
            >
              <RefreshCw className="mr-1.5 h-3 w-3" />
              Retry
            </Button>
          )}
        </div>
      )}

      {/* Connection indicator */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-2">
        <Badge
          variant="outline"
          className="gap-1.5 text-xs"
        >
          {isConnected ? (
            <Wifi className="h-3 w-3 text-emerald-500" />
          ) : (
            <WifiOff className="h-3 w-3 text-muted-foreground" />
          )}
          {isConnected ? "Connected" : "Disconnected"}
        </Badge>
        {agent && (
          <Badge
            variant="secondary"
            className="text-xs"
            style={{ color: agent.colorHex }}
          >
            {agent.codename}
          </Badge>
        )}
      </div>

      {/* Messages */}
      <MessageList messages={messages} agent={agent} />

      {/* Input */}
      <ChatInput
        onSend={sendMessage}
        onAbort={abortChat}
        isStreaming={isStreaming}
        isConnected={isConnected}
      />
    </div>
  );
}
