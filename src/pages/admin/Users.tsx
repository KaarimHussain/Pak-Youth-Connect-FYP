import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Ban, CheckCircle2 } from "lucide-react";
import { adminApi, getSession } from "@/lib/api";
import { toast } from "sonner";

const Users = () => {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const currentAdminId = getSession()?.user?.id;

  const params = useMemo(() => new URLSearchParams({ page: "1", pageSize: "100" }), []);

  const usersQuery = useQuery({
    queryKey: ["admin-users", params.toString()],
    queryFn: () => adminApi.listUsers(params)
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: "ACTIVE" | "SUSPENDED" }) =>
      adminApi.updateUserStatus(userId, status),
    onSuccess: () => {
      toast.success("User status updated");
      void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Update failed")
  });

  const isPendingFor = (userId: string) =>
    statusMutation.isPending && statusMutation.variables?.userId === userId;

  const filtered = (usersQuery.data?.items ?? [])
    .filter((u: any) => u.role !== "PLATFORM_ADMIN" && u.id !== currentAdminId)
    .filter((u: any) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Registered Users</h1>
        <p className="text-muted-foreground mt-1">Live user management.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search users..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {usersQuery.isError && (
        <div className="text-sm text-destructive">
          Failed to load users.{" "}
          <button className="underline" onClick={() => void usersQuery.refetch()}>Retry</button>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {usersQuery.isLoading ? (
              [0, 1, 2, 3].map((i) => (
                <div key={i} className="p-4 md:p-5 flex items-center gap-4">
                  <Skeleton className="h-11 w-11 rounded-full shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-56" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-8 w-20" />
                </div>
              ))
            ) : (
              <>
                {filtered.map((u: any) => (
                  <div key={u.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="h-11 w-11 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold shrink-0">
                        {u.fullName.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate">{u.fullName}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email} — {u.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className={u.status === "ACTIVE" ? "border-secondary text-secondary" : "border-destructive text-destructive"}>
                        {u.status}
                      </Badge>
                      {u.status === "ACTIVE" ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 px-2 text-destructive"
                          disabled={isPendingFor(u.id)}
                          onClick={() => statusMutation.mutate({ userId: u.id, status: "SUSPENDED" })}
                        >
                          <Ban className="h-4 w-4" />
                          {isPendingFor(u.id) ? "Suspending..." : "Suspend"}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 px-2 text-secondary"
                          disabled={isPendingFor(u.id)}
                          onClick={() => statusMutation.mutate({ userId: u.id, status: "ACTIVE" })}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {isPendingFor(u.id) ? "Activating..." : "Activate"}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="p-4 text-sm text-muted-foreground">No users found.</div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Users;
