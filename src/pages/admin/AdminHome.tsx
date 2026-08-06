import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Building2, Briefcase, AlertCircle, Check, X, MapPin, Calendar, CheckCircle2, XCircle } from "lucide-react";
import { adminApi, ngoVerificationApi } from "@/lib/api";
import { toast } from "sonner";

const AdminHome = () => {
  const queryClient = useQueryClient();

  const overview = useQuery({ queryKey: ["admin-overview"], queryFn: () => adminApi.overview() });

  const ngoQueueParams = useMemo(() => new URLSearchParams({ page: "1", pageSize: "10", status: "PENDING" }), []);
  const ngoQueue = useQuery({
    queryKey: ["admin-ngo-queue"],
    queryFn: () => ngoVerificationApi.queue(ngoQueueParams)
  });

  const oppQueueParams = useMemo(() => new URLSearchParams({ page: "1", pageSize: "10", status: "PENDING_REVIEW" }), []);
  const oppQueue = useQuery({
    queryKey: ["admin-opp-queue"],
    queryFn: () => adminApi.listOpportunities(oppQueueParams)
  });

  const ngoReviewMutation = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: "APPROVE" | "REJECT" }) =>
      ngoVerificationApi.review(id, decision, decision === "REJECT" ? "Rejected by admin" : undefined),
    onSuccess: () => {
      toast.success("NGO decision saved");
      void queryClient.invalidateQueries({ queryKey: ["admin-ngo-queue"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Action failed")
  });

  const oppApproveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveOpportunity(id),
    onSuccess: () => {
      toast.success("Opportunity approved and is now live");
      void queryClient.invalidateQueries({ queryKey: ["admin-opp-queue"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-opportunities"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Approval failed")
  });

  const oppRejectMutation = useMutation({
    mutationFn: (id: string) => adminApi.rejectOpportunity(id, "Does not meet platform guidelines"),
    onSuccess: () => {
      toast.success("Opportunity rejected");
      void queryClient.invalidateQueries({ queryKey: ["admin-opp-queue"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-opportunities"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Rejection failed")
  });

  const isNgoPending = (id: string) =>
    ngoReviewMutation.isPending && ngoReviewMutation.variables?.id === id;
  const isOppApproving = (id: string) =>
    oppApproveMutation.isPending && oppApproveMutation.variables === id;
  const isOppRejecting = (id: string) =>
    oppRejectMutation.isPending && oppRejectMutation.variables === id;

  const users = overview.data?.users ?? [];
  const ngos = overview.data?.ngos ?? [];
  const opps = overview.data?.opportunities ?? [];
  const totalUsers = users.reduce((sum: number, x: any) => sum + x._count.status, 0);
  const verifiedNgos = ngos.find((x: any) => x.status === "APPROVED")?._count.status ?? 0;
  const liveOpps = opps.find((x: any) => x.status === "ACTIVE")?._count.status ?? 0;
  const pendingNgoCount = ngoQueue.data?.meta?.total ?? 0;
  const pendingOppCount = oppQueue.data?.meta?.total ?? 0;
  const totalPending = pendingNgoCount + pendingOppCount;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform health, approvals, and oversight.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: "Total Users", value: overview.isLoading ? "—" : totalUsers, trend: "Live", color: "from-blue-500 to-cyan-400" },
          { icon: Building2, label: "Verified NGOs", value: overview.isLoading ? "—" : verifiedNgos, trend: "Approved", color: "from-emerald-500 to-green-400" },
          { icon: Briefcase, label: "Live Opportunities", value: overview.isLoading ? "—" : liveOpps, trend: "Active", color: "from-amber-500 to-orange-400" },
          { icon: AlertCircle, label: "Pending Approvals", value: totalPending, trend: `${pendingNgoCount} NGO · ${pendingOppCount} Opportunities`, color: "from-rose-500 to-pink-400" }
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

      {/* Pending NGO Approvals */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg">Pending NGO Approvals</h2>
            <Badge className="gradient-secondary text-secondary-foreground border-0">
              {pendingNgoCount} awaiting review
            </Badge>
          </div>

          {ngoQueue.isLoading && (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-border">
                  <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-1.5"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-32" /></div>
                  <Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>
          )}

          {ngoQueue.isError && (
            <p className="text-sm text-destructive">
              Failed to load NGO queue.{" "}
              <button className="underline" onClick={() => void ngoQueue.refetch()}>Retry</button>
            </p>
          )}

          {!ngoQueue.isLoading && !ngoQueue.isError && (
            <div className="space-y-3">
              {(ngoQueue.data?.items ?? []).map((item: any) => (
                <div key={item.id} className="flex items-center gap-4 p-4 rounded-xl border border-border">
                  <div className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">
                    {item.ngo?.name?.charAt(0) ?? "N"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{item.ngo?.name}</p>
                    <p className="text-xs text-muted-foreground">{item.ngo?.contactEmail}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-secondary hover:bg-secondary/10"
                    disabled={isNgoPending(item.id)}
                    onClick={() => ngoReviewMutation.mutate({ id: item.id, decision: "APPROVE" })}
                  >
                    <Check className="h-4 w-4" />
                    {isNgoPending(item.id) && ngoReviewMutation.variables?.decision === "APPROVE" ? "Approving..." : "Approve"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10"
                    disabled={isNgoPending(item.id)}
                    onClick={() => ngoReviewMutation.mutate({ id: item.id, decision: "REJECT" })}
                  >
                    <X className="h-4 w-4" />
                    {isNgoPending(item.id) && ngoReviewMutation.variables?.decision === "REJECT" ? "Rejecting..." : "Reject"}
                  </Button>
                </div>
              ))}
              {(ngoQueue.data?.items?.length ?? 0) === 0 && (
                <p className="text-sm text-muted-foreground">No pending NGO approvals.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Opportunity Approvals */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-lg">Pending Opportunity Approvals</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Opportunities submitted by NGOs waiting for your review before going live.</p>
            </div>
            <Badge className={pendingOppCount > 0 ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-muted text-muted-foreground"}>
              {pendingOppCount} awaiting review
            </Badge>
          </div>

          {oppQueue.isLoading && (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-border">
                  <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-1.5"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-36" /></div>
                  <Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>
          )}

          {oppQueue.isError && (
            <p className="text-sm text-destructive">
              Failed to load opportunity queue.{" "}
              <button className="underline" onClick={() => void oppQueue.refetch()}>Retry</button>
            </p>
          )}

          {!oppQueue.isLoading && !oppQueue.isError && (
            <div className="space-y-3">
              {(oppQueue.data?.items ?? []).map((o: any) => (
                <div key={o.id} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl border border-amber-200 bg-amber-50/50">
                  <div className="h-11 w-11 rounded-xl gradient-secondary flex items-center justify-center text-secondary-foreground font-bold shrink-0">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{o.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{o.ngo?.name}</p>
                    <div className="flex gap-3 text-[11px] text-muted-foreground mt-1">
                      <span className="flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5" />{o.city ?? o.locationType}</span>
                      <span className="flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5" />{new Date(o.applicationDeadline).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white"
                      disabled={isOppApproving(o.id) || isOppRejecting(o.id)}
                      onClick={() => oppApproveMutation.mutate(o.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isOppApproving(o.id) ? "Approving..." : "Approve"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={isOppApproving(o.id) || isOppRejecting(o.id)}
                      onClick={() => oppRejectMutation.mutate(o.id)}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {isOppRejecting(o.id) ? "Rejecting..." : "Reject"}
                    </Button>
                  </div>
                </div>
              ))}
              {(oppQueue.data?.items?.length ?? 0) === 0 && (
                <p className="text-sm text-muted-foreground">No pending opportunity approvals.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminHome;
