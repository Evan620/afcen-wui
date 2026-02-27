"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SessionProvider } from "next-auth/react";

function PortalShell({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!session) {
    redirect("/login");
  }

  // Parse agentIds from session or use empty array (will be fetched)
  const user = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email!,
    image: session.user.image,
    role: session.user.role,
  };

  return (
    <PortalContent user={user} onMenuToggle={() => setMobileOpen(true)} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
      {children}
    </PortalContent>
  );
}

function PortalContent({
  children,
  user,
  onMenuToggle,
  mobileOpen,
  setMobileOpen,
}: {
  children: React.ReactNode;
  user: { id: string; name?: string | null; email: string; image?: string | null; role: string };
  onMenuToggle: () => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}) {
  const [agentIds, setAgentIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Fetch agent IDs on mount
  if (!loaded) {
    fetch("/api/agents")
      .then((res) => res.json())
      .then((data) => {
        setAgentIds(data.agents?.map((a: { id: string }) => a.id) ?? []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar user={user} agentIds={agentIds} />
      </div>

      {/* Mobile nav */}
      <MobileNav
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        user={user}
        agentIds={agentIds}
      />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onMenuToggle={onMenuToggle} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <PortalShell>{children}</PortalShell>
    </SessionProvider>
  );
}
