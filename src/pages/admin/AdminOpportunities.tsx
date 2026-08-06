import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, MapPin, Calendar, Users, Eye, CheckCircle2, XCircle } from "lucide-react";
import { adminApi } from "@/lib/api";
import { toast } from "sonner";

type StatusFilter = "ALL" | "PENDING_REVIEW" | "ACTIVE" | "DRAFT" | "CLOSED";

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING_REVIEW", label: "Pending Review" },
  { value: "ACTIVE", label: "Active" },
  { value: "DRAFT", label: "Draft" },
  { value: "CLOSED", label: "Closed" }
];

const AdminOpportunities = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("PENDING_REVIEW");
  const [selectedOpportunity, setSelectedOpportunity] = useState<any | null>(null);
  const queryClient = useQueryClient();

  const params = useMemo(() => {
    const p = new URLSearchParams({ page: "1", pageSize: "100" });
    if (statusFilter !== "ALL") p.set("status", statusFilter);
    return p;
  }, [statusFilter]);

  const oppsQuery = useQuery({
    queryKey: ["admin-opportunities", params.toString()],
    queryFn: () => adminApi.listOpportunities(params)
  });

  const isApproving = (id: string) => approveMutation.isPending && approveMutation.variables === id;
  const isRejecting = (id: string) => rejectMutation.isPending && rejectMutation.variables === id;

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveOpportunity(id),
    onSuccess: () => {
      toast.success("Opportunity approved and is now live");
      void queryClient.invalidateQueries({ queryKey: ["admin-opportunities"] });
      setSelectedOpportunity(null);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Approval failed")
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => adminApi.rejectOpportunity(id, "Does not meet platform guidelines"),
    onSuccess: () => {
      toast.success("Opportunity rejected");
      void queryClient.invalidateQueries({ queryKey: ["admin-opportunities"] });
      setSelectedOpportunity(null);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Rejection failed")
  });

  const filtered = (oppsQuery.data?.items ?? []).filter((o: any) =>
    o.title.toLowerCase().includes(search.toLowerCase()) ||
    (o.ngo?.name ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Monitor Opportunities</h1>
        <p className="text-muted-foreground mt-1">Review and manage opportunities across the platform.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative max-w-md flex-1">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search opportunities or NGOs..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_TABS.map((tab) => (
            <Button
              key={tab.value}
              size="sm"
              variant={statusFilter === tab.value ? "default" : "outline"}
              onClick={() => setStatusFilter(tab.value)}
              className={tab.value === "PENDING_REVIEW" && statusFilter !== "PENDING_REVIEW" ? "border-amber-300 text-amber-700 hover:bg-amber-50" : ""}
            >
              {tab.label}
              {tab.value === "PENDING_REVIEW" && oppsQuery.data?.meta?.total && statusFilter !== "PENDING_REVIEW"
                ? null
                : null}
            </Button>
          ))}
        </div>
      </div>

      {oppsQuery.isError && (
        <div className="text-sm text-destructive">
          Failed to load opportunities.{" "}
          <button className="underline" onClick={() => void oppsQuery.refetch()}>Retry</button>
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {oppsQuery.isLoading ? (
          [0, 1, 2, 3, 4, 5].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="h-1.5 gradient-hero" />
              <CardContent className="p-5 space-y-3">
                <div className="flex justify-between"><Skeleton className="h-5 w-24" /><Skeleton className="h-5 w-16" /></div>
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-32" />
                <div className="flex gap-3 pt-2 border-t border-border">
                  <Skeleton className="h-3 w-20" /><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-12" />
                </div>
                <div className="flex gap-2"><Skeleton className="h-8 flex-1" /><Skeleton className="h-8 flex-1" /><Skeleton className="h-8 w-10" /></div>
              </CardContent>
            </Card>
          ))
        ) : filtered.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3">
            <p className="text-sm text-muted-foreground">
              {statusFilter === "PENDING_REVIEW"
                ? "No opportunities pending review — the queue is clear."
                : "No opportunities found for this filter."}
            </p>
          </div>
        ) : filtered.map((o: any) => (
          <Card key={o.id} className={`overflow-hidden hover:shadow-elevated transition-all ${o.status === "PENDING_REVIEW" ? "border-amber-200" : ""}`}>
            <div className={`h-1.5 ${o.status === "PENDING_REVIEW" ? "bg-amber-400" : "gradient-hero"}`} />
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge className={o.status === "PENDING_REVIEW" ? "bg-amber-100 text-amber-700 border-amber-200" : "gradient-secondary text-secondary-foreground border-0"}>
                  {o.status === "PENDING_REVIEW" ? "Pending Review" : o.status}
                </Badge>
                <Badge variant="outline">{o.type}</Badge>
              </div>
              <h3 className="font-display font-bold leading-snug">{o.title}</h3>
              <p className="text-sm text-muted-foreground">{o.ngo?.name}</p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.city ?? o.locationType}</span>
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(o.applicationDeadline).toLocaleDateString()}</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o._count?.applications ?? 0}</span>
              </div>
              <div className="flex gap-2">
                {o.status === "PENDING_REVIEW" && (
                  <>
                    <Button
                      size="sm"
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                      disabled={isApproving(o.id) || isRejecting(o.id)}
                      onClick={() => approveMutation.mutate(o.id)}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {isApproving(o.id) ? "Approving..." : "Approve"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="flex-1"
                      disabled={isApproving(o.id) || isRejecting(o.id)}
                      onClick={() => rejectMutation.mutate(o.id)}
                    >
                      <XCircle className="h-3 w-3" />
                      {isRejecting(o.id) ? "Rejecting..." : "Reject"}
                    </Button>
                  </>
                )}
                {o.status === "DRAFT" && (
                  <p className="flex-1 text-xs text-muted-foreground italic self-center">
                    NGO hasn't submitted for review yet
                  </p>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className={o.status === "PENDING_REVIEW" ? "w-10 p-0" : o.status === "DRAFT" ? "w-10 p-0" : "w-full"}
                  onClick={() => setSelectedOpportunity(o)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={Boolean(selectedOpportunity)} onOpenChange={(open) => !open && setSelectedOpportunity(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Opportunity Details</DialogTitle>
            <DialogDescription>Full details for admin review.</DialogDescription>
          </DialogHeader>

          {selectedOpportunity && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-display font-bold">{selectedOpportunity.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{selectedOpportunity.ngo?.name ?? "Unknown NGO"}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">Status:</span> {selectedOpportunity.status}</div>
                <div className="rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">Type:</span> {selectedOpportunity.type}</div>
                <div className="rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">Location:</span> {selectedOpportunity.city ?? selectedOpportunity.locationType}</div>
                <div className="rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">Duration:</span> {selectedOpportunity.duration ?? "N/A"}</div>
                <div className="rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">Commitment Hours:</span> {selectedOpportunity.commitmentHours ?? "N/A"}</div>
                <div className="rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">Applicants:</span> {selectedOpportunity._count?.applications ?? 0}</div>
                <div className="rounded-xl border border-border p-3 text-sm sm:col-span-2"><span className="text-muted-foreground">Deadline:</span> {new Date(selectedOpportunity.applicationDeadline).toLocaleString()}</div>
              </div>

              <div className="rounded-xl border border-border p-4">
                <h4 className="font-semibold mb-2">Description</h4>
                <p className="text-sm whitespace-pre-wrap">{selectedOpportunity.description ?? "No description provided."}</p>
              </div>

              <div className="rounded-xl border border-border p-4">
                <h4 className="font-semibold mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {(selectedOpportunity.requiredSkills ?? []).map((skill: string) => (
                    <Badge key={skill} variant="outline">{skill}</Badge>
                  ))}
                  {(selectedOpportunity.requiredSkills?.length ?? 0) === 0 && <span className="text-sm text-muted-foreground">No specific skills listed.</span>}
                </div>
              </div>

              {selectedOpportunity.status === "DRAFT" && (
                <div className="rounded-xl border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                  This opportunity is still a <strong>Draft</strong> — the NGO has not submitted it for review yet. No action required from admin.
                </div>
              )}

              {selectedOpportunity.status === "PENDING_REVIEW" && (
                <div className="flex gap-3 pt-2 border-t border-border">
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    disabled={isApproving(selectedOpportunity.id) || isRejecting(selectedOpportunity.id)}
                    onClick={() => approveMutation.mutate(selectedOpportunity.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isApproving(selectedOpportunity.id) ? "Approving..." : "Approve & Publish"}
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    disabled={isApproving(selectedOpportunity.id) || isRejecting(selectedOpportunity.id)}
                    onClick={() => rejectMutation.mutate(selectedOpportunity.id)}
                  >
                    <XCircle className="h-4 w-4" />
                    {isRejecting(selectedOpportunity.id) ? "Rejecting..." : "Reject"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOpportunities;
