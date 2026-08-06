import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, MapPin, Clock, CheckCircle2, XCircle } from "lucide-react";
import { opportunitiesApi } from "@/lib/api";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const statusConfig: Record<string, { label: string; icon: any; cls: string }> = {
  ACCEPTED: { label: "Accepted", icon: CheckCircle2, cls: "bg-secondary/10 text-secondary border-secondary/30" },
  UNDER_REVIEW: { label: "Under Review", icon: Clock, cls: "bg-warning/10 text-warning border-warning/30" },
  INTERVIEW: { label: "Interview", icon: Clock, cls: "bg-primary/10 text-primary border-primary/30" },
  REJECTED: { label: "Rejected", icon: XCircle, cls: "bg-destructive/10 text-destructive border-destructive/30" },
  SUBMITTED: { label: "Submitted", icon: Clock, cls: "bg-muted text-foreground border-border" }
};

const Applications = () => {
  const [selected, setSelected] = useState<any | null>(null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["my-applications"],
    queryFn: () => opportunitiesApi.listMyApplications()
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">My Applications</h1>
        <p className="text-muted-foreground mt-1">Track all your volunteer applications in one place.</p>
      </div>

      {isError && (
        <div className="text-sm text-destructive">
          Failed to load applications.{" "}
          <button className="underline" onClick={() => void refetch()}>Retry</button>
        </div>
      )}

      <div className="space-y-3">
        {isLoading && [0, 1, 2].map((i) => (
          <Card key={i}>
            <CardContent className="p-5 flex items-center gap-4">
              <Skeleton className="h-12 w-12 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
                <div className="flex gap-4">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="h-8 w-16 rounded" />
            </CardContent>
          </Card>
        ))}
        {(data ?? []).map((a: any) => {
          const cfg = statusConfig[a.status] ?? statusConfig.SUBMITTED;
          const Icon = cfg.icon;
          return (
            <Card key={a.id} className="hover:shadow-elevated transition-all">
              <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-4">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold">{a.opportunity?.title}</h3>
                  <p className="text-sm text-muted-foreground">{a.opportunity?.ngo?.name}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground mt-1.5">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {a.opportunity?.city ?? a.opportunity?.locationType}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(a.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <Badge variant="outline" className={`${cfg.cls} gap-1.5 px-3 py-1`}><Icon className="h-3 w-3" />{cfg.label}</Badge>
                <Button variant="outline" size="sm" onClick={() => setSelected(a)}>Details</Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {!isLoading && (data?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">You have not applied to any opportunities yet.</p>}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>Review your submission and current status.</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div><span className="text-muted-foreground">Opportunity:</span> {selected.opportunity?.title ?? "N/A"}</div>
              <div><span className="text-muted-foreground">Organization:</span> {selected.opportunity?.ngo?.name ?? "N/A"}</div>
              <div><span className="text-muted-foreground">Status:</span> {selected.status}</div>
              <div><span className="text-muted-foreground">Applied On:</span> {new Date(selected.createdAt).toLocaleString()}</div>
              <div>
                <span className="text-muted-foreground">Resume URL:</span>{" "}
                {selected.resumeUrl ? (
                  <a className="text-primary underline break-all" href={selected.resumeUrl} target="_blank" rel="noreferrer">
                    {selected.resumeUrl}
                  </a>
                ) : "Not provided"}
              </div>
              <div>
                <span className="text-muted-foreground">Cover Letter:</span>
                <p className="mt-1 rounded-md border bg-muted/40 p-3">{selected.coverLetter ?? "No cover letter submitted."}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Applications;
