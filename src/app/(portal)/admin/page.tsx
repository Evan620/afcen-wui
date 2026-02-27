import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const role = session.user.role;
  if (role !== "SUPER_ADMIN" && role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-6">
        <h2 className="font-heading text-2xl font-bold">Admin Panel</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage users, access permissions, and view audit logs
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* User Management Card */}
        <div className="rounded-xl border border-border p-6">
          <h3 className="font-heading text-base font-semibold">User Management</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, edit, or deactivate user accounts
          </p>
          <p className="mt-4 text-xs text-muted-foreground italic">Coming in Phase 2</p>
        </div>

        {/* Access Matrix Card */}
        <div className="rounded-xl border border-border p-6">
          <h3 className="font-heading text-base font-semibold">Access Matrix</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure which users can access which agents
          </p>
          <p className="mt-4 text-xs text-muted-foreground italic">Coming in Phase 2</p>
        </div>

        {/* Audit Logs Card */}
        <div className="rounded-xl border border-border p-6">
          <h3 className="font-heading text-base font-semibold">Audit Logs</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            View conversation logs and system events
          </p>
          <p className="mt-4 text-xs text-muted-foreground italic">Coming in Phase 2</p>
        </div>
      </div>
    </div>
  );
}
