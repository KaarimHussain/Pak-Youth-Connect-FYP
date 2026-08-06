import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, Check, X, Eye } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ngoApi } from "@/lib/api";
import { toast } from "sonner";

const Applicants = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedApplication, setSelectedApplication] = useState<any | null>(null);

  const params = useMemo(() => {
    const p = new URLSearchParams({ page: "1", pageSize: "100" });
    if (search.trim()) p.set("search", search.trim());
    return p;
  }, [search]);

  const appsQuery = useQuery({
    queryKey: ["ngo-applicants", params.toString()],
    queryFn: () => ngoApi.listApplicants(params)
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "UNDER_REVIEW" | "INTERVIEW" | "ACCEPTED" | "REJECTED" }) =>
      ngoApi.updateApplicantStatus(id, status),
    onSuccess: () => {
      toast.success("Applicant status updated");
      void queryClient.invalidateQueries({ queryKey: ["ngo-applicants"] });
      void queryClient.invalidateQueries({ queryKey: ["ngo-summary"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Status update failed")
  });

  const isPendingFor = (id: string) =>
    statusMutation.isPending && statusMutation.variables?.id === id;

  const allApplicants = appsQuery.data?.items ?? [];
  const activeApplicants = allApplicants.filter((a: any) => a.status !== "ACCEPTED" && a.status !== "REJECTED");
  const acceptedApplicants = allApplicants.filter((a: any) => a.status === "ACCEPTED");
  const rejectedApplicants = allApplicants.filter((a: any) => a.status === "REJECTED");

  const renderApplicantRow = (a: any, showActions: boolean) => (
    <div key={a.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4 hover:bg-muted/30 transition-colors">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="h-11 w-11 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold shrink-0">
          {a.user?.fullName?.charAt(0) ?? "U"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold truncate">{a.user?.fullName}</p>
          <p className="text-xs text-muted-foreground truncate">{a.user?.email} — {a.opportunity?.title}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</span>
        <Badge variant="outline">{a.status}</Badge>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setSelectedApplication(a)} title="View details">
            <Eye className="h-4 w-4" />
          </Button>
          {showActions && (
            <>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 text-secondary"
                disabled={isPendingFor(a.id)}
                onClick={() => statusMutation.mutate({ id: a.id, status: "ACCEPTED" })}
                title="Accept"
              >
                <Check className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 text-destructive"
                disabled={isPendingFor(a.id)}
                onClick={() => statusMutation.mutate({ id: a.id, status: "REJECTED" })}
                title="Reject"
              >
                <X className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="divide-y divide-border">
      {[0, 1, 2].map((i) => (
        <div key={i} className="p-4 md:p-5 flex items-center gap-4">
          <Skeleton className="h-11 w-11 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-6 w-20" />
          <div className="flex gap-1">
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Applicants</h1>
        <p className="text-muted-foreground mt-1">Review and manage live applications.</p>
      </div>

      <div className="relative flex-1 max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search applicants..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {appsQuery.isError && (
        <div className="text-sm text-destructive">
          Failed to load applicants.{" "}
          <button className="underline" onClick={() => void appsQuery.refetch()}>Retry</button>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {appsQuery.isLoading ? <LoadingSkeleton /> : (
              <>
                {activeApplicants.map((a: any) => renderApplicantRow(a, true))}
                {activeApplicants.length === 0 && (
                  <div className="p-4 text-sm text-muted-foreground">No pending applicants found.</div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-border">
            <h2 className="font-display font-bold text-lg">Accepted Applicants</h2>
          </div>
          <div className="divide-y divide-border">
            {acceptedApplicants.map((a: any) => renderApplicantRow(a, false))}
            {acceptedApplicants.length === 0 && (
              <div className="p-4 text-sm text-muted-foreground">No accepted applicants yet.</div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b border-border">
            <h2 className="font-display font-bold text-lg">Rejected Applicants</h2>
          </div>
          <div className="divide-y divide-border">
            {rejectedApplicants.map((a: any) => renderApplicantRow(a, false))}
            {rejectedApplicants.length === 0 && (
              <div className="p-4 text-sm text-muted-foreground">No rejected applicants yet.</div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(selectedApplication)} onOpenChange={(open) => !open && setSelectedApplication(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Applicant Details</DialogTitle>
            <DialogDescription>Complete application and candidate information for this opportunity.</DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-5">
              <div className="rounded-xl border border-border p-4 space-y-2">
                <h3 className="font-semibold">Candidate</h3>
                <div className="text-sm"><span className="text-muted-foreground">Name:</span> {selectedApplication.user?.fullName ?? "N/A"}</div>
                <div className="text-sm"><span className="text-muted-foreground">Email:</span> {selectedApplication.user?.email ?? "N/A"}</div>
              </div>

              <div className="rounded-xl border border-border p-4 space-y-2">
                <h3 className="font-semibold">Opportunity</h3>
                <div className="text-sm"><span className="text-muted-foreground">Title:</span> {selectedApplication.opportunity?.title ?? "N/A"}</div>
                <div className="text-sm"><span className="text-muted-foreground">Location:</span> {selectedApplication.opportunity?.city ?? selectedApplication.opportunity?.locationType ?? "N/A"}</div>
                <div className="text-sm"><span className="text-muted-foreground">Applied on:</span> {new Date(selectedApplication.createdAt).toLocaleString()}</div>
                <div className="text-sm"><span className="text-muted-foreground">Current status:</span> {selectedApplication.status}</div>
              </div>

              <div className="rounded-xl border border-border p-4 space-y-2">
                <h3 className="font-semibold">Application</h3>
                <div className="text-sm break-all">
                  <span className="text-muted-foreground">Resume:</span>{" "}
                  {selectedApplication.resumeUrl ? (
                    <a href={selectedApplication.resumeUrl} target="_blank" rel="noreferrer" className="underline text-primary">Open resume</a>
                  ) : "N/A"}
                </div>
                <div className="text-sm whitespace-pre-wrap">
                  <span className="text-muted-foreground">Cover letter:</span>{" "}
                  {selectedApplication.coverLetter?.trim() ? selectedApplication.coverLetter : "Not provided"}
                </div>
              </div>

              <div className="rounded-xl border border-border p-4 space-y-2">
                <h3 className="font-semibold">Status Timeline</h3>
                {(selectedApplication.statusHistory ?? []).map((h: any) => (
                  <div key={h.id} className="text-sm">
                    <span className="font-medium">{h.fromStatus ?? "NONE"} → {h.toStatus}</span>
                    <span className="text-muted-foreground"> ({new Date(h.createdAt).toLocaleString()})</span>
                    {h.note ? <span className="text-muted-foreground"> — {h.note}</span> : null}
                  </div>
                ))}
                {(selectedApplication.statusHistory?.length ?? 0) === 0 && (
                  <p className="text-sm text-muted-foreground">No status history available.</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Applicants;
