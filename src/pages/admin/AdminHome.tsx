import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Building2, Briefcase, AlertCircle, Check, X } from "lucide-react";
import { adminApi, ngoVerificationApi } from "@/lib/api";
import { toast } from "sonner";

const AdminHome = () => {
  const queryClient = useQueryClient();
  const overview = useQuery({ queryKey: ["admin-overview"], queryFn: () => adminApi.overview() });
  const queue = useQuery({
    queryKey: ["admin-ngo-queue"],
    queryFn: () => ngoVerificationApi.queue(new URLSearchParams({ page: "1", pageSize: "10", status: "PENDING" }))
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: "APPROVE" | "REJECT" }) =>
      ngoVerificationApi.review(id, decision, decision === "REJECT" ? "Rejected by admin" : undefined),
    onSuccess: () => {
      toast.success("Decision saved");
      void queryClient.invalidateQueries({ queryKey: ["admin-ngo-queue"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Action failed")
  });

  const users = overview.data?.users ?? [];
  const ngos = overview.data?.ngos ?? [];
  const opps = overview.data?.opportunities ?? [];
  const totalUsers = users.reduce((sum: number, x: any) => sum + x._count.status, 0);
  const verifiedNgos = ngos.find((x: any) => x.status === "APPROVED")?._count.status ?? 0;
  const liveOpps = opps.find((x: any) => x.status === "ACTIVE")?._count.status ?? 0;
  const pendingApprovals = queue.data?.meta?.total ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform health, approvals, and oversight.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: "Total Users", value: totalUsers, trend: "Live", color: "from-blue-500 to-cyan-400" },
          { icon: Building2, label: "Verified NGOs", value: verifiedNgos, trend: "Approved", color: "from-emerald-500 to-green-400" },
          { icon: Briefcase, label: "Live Opportunities", value: liveOpps, trend: "Active", color: "from-amber-500 to-orange-400" },
          { icon: AlertCircle, label: "Pending Approvals", value: pendingApprovals, trend: "Needs review", color: "from-rose-500 to-pink-400" }
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-soft mb-3`}>
                <s.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-display font-extrabold mt-0.5">{s.value}</p>
              <p className="text-xs text-secondary mt-1 font-medium">{s.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg">Pending NGO Approvals</h2>
            <Badge className="gradient-secondary text-secondary-foreground border-0">{pendingApprovals} awaiting review</Badge>
          </div>
          <div className="space-y-3">
            {(queue.data?.items ?? []).map((item: any) => (
              <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl border border-border">
                <div className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">{item.ngo?.name?.charAt(0) ?? "N"}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{item.ngo?.name}</p>
                  <p className="text-xs text-muted-foreground">{item.ngo?.contactEmail}</p>
                </div>
                <Button size="sm" variant="ghost" className="text-secondary hover:bg-secondary/10" onClick={() => reviewMutation.mutate({ id: item.id, decision: "APPROVE" })}><Check className="h-4 w-4" /> Approve</Button>
                <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => reviewMutation.mutate({ id: item.id, decision: "REJECT" })}><X className="h-4 w-4" /> Reject</Button>
              </div>
            ))}
            {(queue.data?.items?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">No pending NGO approvals.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminHome;
