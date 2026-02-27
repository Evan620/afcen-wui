"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AGENTS } from "@/lib/agents";

interface HeaderProps {
  onMenuToggle?: () => void;
}

function getBreadcrumb(pathname: string): { label: string; sublabel?: string } {
  if (pathname === "/dashboard") return { label: "Dashboard" };
  if (pathname.startsWith("/admin")) return { label: "Admin" };

  const match = pathname.match(/^\/chat\/([^/]+)/);
  if (match) {
    const agent = AGENTS[match[1]];
    if (agent) {
      return {
        label: agent.codename,
        sublabel: agent.title,
      };
    }
  }

  return { label: "Portal" };
}

export function Header({ onMenuToggle }: HeaderProps) {
  const pathname = usePathname();
  const breadcrumb = getBreadcrumb(pathname);

  return (
    <header className="flex h-16 items-center gap-4 border-b border-border bg-background px-4 lg:px-6">
      {onMenuToggle && (
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden cursor-pointer"
          onClick={onMenuToggle}
        >
          <Menu className="h-5 w-5" />
        </Button>
      )}
      <div>
        <h1 className="font-heading text-lg font-semibold">{breadcrumb.label}</h1>
        {breadcrumb.sublabel && (
          <p className="text-xs text-muted-foreground">{breadcrumb.sublabel}</p>
        )}
      </div>
    </header>
  );
}
