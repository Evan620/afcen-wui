"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { AGENTS, type AgentDef } from "@/lib/agents";
import { useState } from "react";

interface SidebarProps {
  user: {
    id: string;
    name?: string | null;
    email: string;
    image?: string | null;
    role: string;
  };
  agentIds: string[];
}

function AgentIcon({ agent, isActive }: { agent: AgentDef; isActive: boolean }) {
  const Icon = agent.icon;
  return (
    <div
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
        isActive
          ? "bg-white/10 text-white"
          : "text-gray-400 group-hover:text-gray-200"
      )}
      style={isActive ? { backgroundColor: agent.colorHex + "20", color: agent.colorHex } : {}}
    >
      <Icon className="h-4 w-4" />
    </div>
  );
}

export function Sidebar({ user, agentIds }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const isAdmin = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

  const agents = agentIds
    .map((id) => AGENTS[id])
    .filter(Boolean);

  const initials = user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "?";

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-200",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between px-4">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
              <svg
                className="h-4 w-4 text-emerald-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"
                />
              </svg>
            </div>
            <span className="font-heading text-sm font-semibold">AfCEN</span>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-gray-400 hover:text-white hover:bg-sidebar-accent cursor-pointer"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {/* Dashboard link */}
        <Link
          href="/dashboard"
          className={cn(
            "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
            pathname === "/dashboard"
              ? "bg-sidebar-accent text-white"
              : "text-gray-400 hover:bg-sidebar-accent hover:text-gray-200"
          )}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Dashboard</span>}
        </Link>

        {/* Agents section */}
        {!collapsed && (
          <p className="mt-6 mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Agents
          </p>
        )}
        {collapsed && <Separator className="my-3 bg-sidebar-border" />}

        <div className="space-y-1">
          {agents.map((agent) => {
            const isActive = pathname === `/chat/${agent.id}`;
            return (
              <Link
                key={agent.id}
                href={`/chat/${agent.id}`}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-white"
                    : "text-gray-400 hover:bg-sidebar-accent hover:text-gray-200"
                )}
                title={collapsed ? `${agent.codename} — ${agent.role}` : undefined}
              >
                <AgentIcon agent={agent} isActive={isActive} />
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{agent.codename}</p>
                    <p className="truncate text-xs text-gray-500">{agent.role}</p>
                  </div>
                )}
              </Link>
            );
          })}
        </div>

        {/* Admin link */}
        {isAdmin && (
          <>
            {!collapsed && (
              <p className="mt-6 mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Admin
              </p>
            )}
            {collapsed && <Separator className="my-3 bg-sidebar-border" />}
            <Link
              href="/admin"
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-sidebar-accent text-white"
                  : "text-gray-400 hover:bg-sidebar-accent hover:text-gray-200"
              )}
            >
              <Settings className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Admin Panel</span>}
            </Link>
          </>
        )}
      </nav>

      <Separator className="bg-sidebar-border" />

      {/* User menu */}
      <div className="p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-sidebar-accent cursor-pointer",
                collapsed && "justify-center"
              )}
            >
              <Avatar className="h-8 w-8 shrink-0">
                <AvatarImage src={user.image ?? undefined} />
                <AvatarFallback className="bg-emerald-500/20 text-emerald-400 text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="min-w-0 flex-1 text-left">
                  <p className="truncate text-sm font-medium text-gray-200">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-gray-500">{user.email}</p>
                </div>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
