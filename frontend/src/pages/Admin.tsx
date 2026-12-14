import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Show, useClerk } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Target, Users } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import HistoryList from "@/components/dashboard/HistoryList";
import { apiGet } from "@/lib/api";
import { formatDate, useMe } from "@/lib/hooks";
import type { AdminStats, AdminUser, AdminUserDetail } from "@/lib/types";

function StatCard({ icon: Icon, label, value, testId }: { icon: typeof Users; label: string; value: number | undefined; testId: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <span className="grid size-11 place-items-center rounded-xl bg-accent text-brand"><Icon className="size-5" /></span>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-extrabold" data-testid={testId}>{value ?? "—"}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function UserDetailSheet({ userId, onClose }: { userId: string | null; onClose: () => void }) {
  const q = useQuery({
    queryKey: ["admin-user", userId],
    queryFn: () => apiGet<AdminUserDetail>(`/admin/users/${userId}`),
    enabled: !!userId,
  });
  const d = q.data;
  return (
    <Sheet open={!!userId} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl" data-testid="admin-user-sheet">
        <SheetHeader>
          <SheetTitle data-testid="admin-user-name">{d?.profile.name ?? "User profile"}</SheetTitle>
          <SheetDescription data-testid="admin-user-email">
            {d ? `${d.profile.email} · ${d.profile.role} · joined ${formatDate(d.profile.created_at)}` : q.isError ? "Could not load this user." : "Loading…"}
          </SheetDescription>
        </SheetHeader>
        {d && (
          <div className="px-4 pb-6">
            <HistoryList history={d.history} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function AdminBody() {
  const [selected, setSelected] = useState<string | null>(null);
  const stats = useQuery({ queryKey: ["admin-stats"], queryFn: () => apiGet<AdminStats>("/admin/stats") });
  const users = useQuery({ queryKey: ["admin-users"], queryFn: () => apiGet<AdminUser[]>("/admin/users") });
  const s = stats.isError ? undefined : stats.data;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Admin Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Platform overview and user management.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Registered users" value={s?.total_users} testId="admin-stat-users" />
        <StatCard icon={FileText} label="Resumes analyzed" value={s?.total_resumes} testId="admin-stat-resumes" />
        <StatCard icon={Target} label="Job matches" value={s?.total_matches} testId="admin-stat-matches" />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>Select a user to view their profile and activity.</CardDescription>
        </CardHeader>
        <CardContent>
          {users.isLoading ? (
            <p className="text-sm text-muted-foreground">Loading users…</p>
          ) : users.isError || !users.data ? (
            <p className="text-sm text-muted-foreground" data-testid="admin-users-error">Users are unavailable right now.</p>
          ) : (
            <Table data-testid="admin-users-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Profile</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.data.map((u) => (
                  <TableRow key={u.user_id} data-testid={`admin-user-row-${u.user_id}`}>
                    <TableCell className="font-medium">
                      {u.name}
                      {u.role === "admin" && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">admin</span>}
                    </TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{formatDate(u.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => setSelected(u.user_id)} data-testid={`admin-view-user-${u.user_id}`}>
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <UserDetailSheet userId={selected} onClose={() => setSelected(null)} />
    </main>
  );
}

function AdminGate() {
  const me = useMe();
  const { signOut } = useClerk();
  if (me.isLoading) return <p className="p-8 text-center text-sm text-muted-foreground">Checking access…</p>;
  if (me.data?.role === "admin") return <AdminBody />;
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <Card data-testid="admin-access-denied">
        <CardHeader>
          <CardTitle>Admin access only</CardTitle>
          <CardDescription>
            {me.isError ? "We could not verify your account. Please try again." : "This account does not have admin access."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 sm:flex-row">
          <Link to="/dashboard" className={buttonVariants({ variant: "outline" })} data-testid="admin-denied-dashboard-link">Go to my dashboard</Link>
          <Button onClick={() => signOut({ redirectUrl: "/admin/sign-in" })} data-testid="admin-denied-switch-account">Sign in as admin</Button>
        </CardContent>
      </Card>
    </main>
  );
}

export default function Admin() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <Show when="signed-in"><AdminGate /></Show>
      <Show when="signed-out"><Navigate to="/admin/sign-in" replace /></Show>
    </div>
  );
}
