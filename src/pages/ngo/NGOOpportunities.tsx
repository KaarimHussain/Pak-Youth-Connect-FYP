import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, MapPin, Calendar, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ngoApi } from "@/lib/api";
import { toast } from "sonner";

const NGOOpportunities = () => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<"ALL" | "DRAFT" | "PENDING_REVIEW" | "ACTIVE" | "CLOSED">("ALL");

  const params = useMemo(() => {
    const p = new URLSearchParams({ page: "1", pageSize: "50" });
    if (status !== "ALL") p.set("status", status);
    return p;
  }, [status]);

  const oppsQuery = useQuery({
    queryKey: ["ngo-opps", params.toString()],
    queryFn: () => ngoApi.listOpportunities(params)
  });

  const closeMutation = useMutation({
    mutationFn: (id: string) => ngoApi.closeOpportunity(id),
    onSuccess: () => {
      toast.success("Opportunity closed");
      void queryClient.invalidateQueries({ queryKey: ["ngo-opps"] });
      void queryClient.invalidateQueries({ queryKey: ["ngo-summary"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Close failed")
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => ngoApi.publishOpportunity(id),
    onSuccess: () => {
      toast.success("Opportunity submitted for admin review");
      void queryClient.invalidateQueries({ queryKey: ["ngo-opps"] });
      void queryClient.invalidateQueries({ queryKey: ["ngo-summary"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Publish failed")
  });

  const isPublishing = (id: string) => publishMutation.isPending && publishMutation.variables === id;
  const isClosing = (id: string) => closeMutation.isPending && closeMutation.variables === id;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-display font-extrabold">My Opportunities</h1>
          <p className="text-muted-foreground mt-1">Manage all your posted opportunities.</p>
        </div>
        <Button asChild variant="hero">
          <Link to="/ngo/post"><Plus className="h-4 w-4" /> New Opportunity</Link>
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(["ALL", "DRAFT", "PENDING_REVIEW", "ACTIVE", "CLOSED"] as const).map((s) => (
          <Button key={s} variant={status === s ? "default" : "outline"} size="sm" onClick={() => setStatus(s)}>
            {s}
          </Button>
        ))}
      </div>

      {oppsQuery.isError && (
        <div className="text-sm text-destructive">
          Failed to load opportunities.{" "}
          <button className="underline" onClick={() => void oppsQuery.refetch()}>Retry</button>
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {oppsQuery.isLoading ? (
          [0, 1, 2].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="h-1.5 gradient-hero" />
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-5 w-20" />
                  <div className="flex gap-1">
                    <Skeleton className="h-7 w-16" />
                    <Skeleton className="h-7 w-12" />
                  </div>
                </div>
                <Skeleton className="h-5 w-full" />
                <div className="flex gap-3 pt-2 border-t border-border">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            {(oppsQuery.data?.items ?? []).map((o: any) => (
              <Card key={o.id} className="overflow-hidden hover:shadow-elevated transition-all">
                <div className="h-1.5 gradient-hero" />
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{o.status}</Badge>
                    <div className="flex gap-1">
                      {o.status === "DRAFT" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-primary"
                          disabled={isPublishing(o.id)}
                          onClick={() => publishMutation.mutate(o.id)}
                        >
                          {isPublishing(o.id) ? "Submitting..." : "Publish"}
                        </Button>
                      )}
                      {o.status !== "CLOSED" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive"
                          disabled={isClosing(o.id)}
                          onClick={() => closeMutation.mutate(o.id)}
                        >
                          {isClosing(o.id) ? "Closing..." : "Close"}
                        </Button>
                      )}
                    </div>
                  </div>
                  <h3 className="font-display font-bold leading-snug">{o.title}</h3>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.city ?? o.locationType}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(o.applicationDeadline).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o._count?.applications ?? 0} applicants</span>
                  </div>
                </CardContent>
              </Card>
            ))}
            {(oppsQuery.data?.items?.length ?? 0) === 0 && (
              <p className="text-sm text-muted-foreground">No opportunities found.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NGOOpportunities;
