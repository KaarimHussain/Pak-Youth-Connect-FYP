import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, MapPin, Calendar, Users, CheckCircle2, Eye } from "lucide-react";
import { opportunitiesApi } from "@/lib/api";
import { toast } from "sonner";

const cats = ["All", "VOLUNTEER", "INTERNSHIP", "MENTORSHIP", "TRAINING"] as const;

const Browse = () => {
  const queryClient = useQueryClient();
  const [cat, setCat] = useState<(typeof cats)[number]>("All");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null);
  const [detailsOpportunityId, setDetailsOpportunityId] = useState<string | null>(null);

  useEffect(() => {
    const openId = searchParams.get("open");
    if (openId) {
      setDetailsOpportunityId(openId);
      setSearchParams({}, { replace: true });
    }
  }, []);
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const params = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("pageSize", "20");
    if (cat !== "All") p.set("type", cat);
    if (q.trim()) p.set("search", q.trim());
    p.set("sortBy", "newest");
    return p;
  }, [cat, q, page]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["opportunities", params.toString()],
    queryFn: () => opportunitiesApi.list(params)
  });

  const { data: myApplications = [] } = useQuery({
    queryKey: ["my-applications"],
    queryFn: () => opportunitiesApi.listMyApplications()
  });

  // opportunityId → application status (or null if never applied)
  const appliedMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const a of myApplications as any[]) {
      if (a.opportunity?.id) map[a.opportunity.id] = a.status;
    }
    return map;
  }, [myApplications]);

  // null = never applied, "REJECTED" = can re-apply, anything else = disabled
  const getApplyState = (id: string): "apply" | "reapply" | "applied" => {
    const status = appliedMap[id];
    if (!status) return "apply";
    if (status === "REJECTED") return "reapply";
    return "applied";
  };

  const detailsQuery = useQuery({
    queryKey: ["opportunity-details", detailsOpportunityId],
    queryFn: () => opportunitiesApi.getById(detailsOpportunityId as string),
    enabled: Boolean(detailsOpportunityId)
  });

  const applyMutation = useMutation({
    mutationFn: (input: { opportunityId: string; resumeUrl: string; coverLetter?: string }) =>
      opportunitiesApi.apply(input.opportunityId, input.resumeUrl, input.coverLetter),
    onSuccess: () => {
      toast.success("Application submitted");
      setSelectedOpportunityId(null);
      setResumeUrl("");
      setCoverLetter("");
      void queryClient.invalidateQueries({ queryKey: ["my-applications"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Apply failed")
  });

  const saveMutation = useMutation({
    mutationFn: (opportunityId: string) => opportunitiesApi.save(opportunityId),
    onSuccess: () => toast.success("Opportunity saved"),
    onError: (error) => toast.error(error instanceof Error ? error.message : "Save failed")
  });

  const isSaving = (id: string) => saveMutation.isPending && saveMutation.variables === id;

  const onApply = () => {
    if (!selectedOpportunityId) return;
    try {
      new URL(resumeUrl);
    } catch {
      toast.error("Please provide a valid resume URL");
      return;
    }
    applyMutation.mutate({
      opportunityId: selectedOpportunityId,
      resumeUrl: resumeUrl.trim(),
      coverLetter: coverLetter.trim() || undefined
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Browse Opportunities</h1>
        <p className="text-muted-foreground mt-1">Find your next way to make impact.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search..." className="pl-9" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {cats.map((c) => (
            <button key={c} onClick={() => { setCat(c); setPage(1); }} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${cat === c ? "gradient-primary text-primary-foreground shadow-soft" : "bg-muted hover:bg-primary-soft hover:text-primary"}`}>{c}</button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading opportunities...</p>}
      {isError && (
        <div className="text-sm text-destructive">
          Failed to load opportunities. <button className="underline" onClick={() => void refetch()}>Retry</button>
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {(data?.items ?? []).map((o: any) => (
          <Card key={o.id} className="overflow-hidden hover:shadow-elevated hover:-translate-y-1 transition-all">
            <div className="h-1.5 gradient-hero" />
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge className="gradient-secondary text-secondary-foreground border-0">{o.type}</Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-secondary" /> Verified</span>
              </div>
              <h3 className="font-display font-bold leading-snug">{o.title}</h3>
              <p className="text-sm text-muted-foreground">{o.ngo?.name}</p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.city ?? o.locationType}</span>
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(o.applicationDeadline).toLocaleDateString()}</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o._count?.applications ?? 0}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button className="w-full" variant="outline" onClick={() => setDetailsOpportunityId(o.id)}>
                  <Eye className="h-4 w-4" /> Details
                </Button>
                {(() => {
                  const applyState = getApplyState(o.id);
                  if (applyState === "applied") {
                    return (
                      <Button className="w-full" variant="outline" disabled>
                        <CheckCircle2 className="h-3 w-3" /> Applied
                      </Button>
                    );
                  }
                  return (
                    <Button
                      className="w-full"
                      variant="hero"
                      disabled={applyMutation.isPending && applyMutation.variables?.opportunityId === o.id}
                      onClick={() => setSelectedOpportunityId(o.id)}
                    >
                      {applyState === "reapply" ? "Re-apply" : "Apply"}
                    </Button>
                  );
                })()}
                <Button className="w-full" variant="outline" disabled={isSaving(o.id)} onClick={() => saveMutation.mutate(o.id)}>
                  {isSaving(o.id) ? "Saving..." : "Save"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!isLoading && (data?.items?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">No opportunities found for your current filters.</p>}

      {(data?.meta?.total ?? 0) > (data?.meta?.pageSize ?? 20) && (
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)}>Next</Button>
        </div>
      )}

      <Dialog open={Boolean(selectedOpportunityId)} onOpenChange={(open) => !open && setSelectedOpportunityId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Application</DialogTitle>
            <DialogDescription>Add your resume link and optional cover letter.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resumeUrl">Resume URL</Label>
              <Input
                id="resumeUrl"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="coverLetter">Cover Letter (optional)</Label>
              <Textarea
                id="coverLetter"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Write a short note about why you're a fit..."
                rows={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedOpportunityId(null)}>Cancel</Button>
            <Button variant="hero" onClick={onApply} disabled={applyMutation.isPending}>
              {applyMutation.isPending ? "Submitting..." : "Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(detailsOpportunityId)} onOpenChange={(open) => !open && setDetailsOpportunityId(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Opportunity Details</DialogTitle>
            <DialogDescription>Review the full details before applying.</DialogDescription>
          </DialogHeader>

          {detailsQuery.isLoading && <p className="text-sm text-muted-foreground">Loading details...</p>}
          {detailsQuery.isError && (
            <p className="text-sm text-destructive">
              Failed to load opportunity details.{" "}
              <button className="underline" onClick={() => void detailsQuery.refetch()}>
                Retry
              </button>
            </p>
          )}

          {detailsQuery.data && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-display font-bold">{detailsQuery.data.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{detailsQuery.data.ngo?.name}</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-border p-3 text-sm">
                  <span className="text-muted-foreground">Type:</span> {detailsQuery.data.type}
                </div>
                <div className="rounded-xl border border-border p-3 text-sm">
                  <span className="text-muted-foreground">Location:</span> {detailsQuery.data.city ?? detailsQuery.data.locationType}
                </div>
                <div className="rounded-xl border border-border p-3 text-sm">
                  <span className="text-muted-foreground">Duration:</span> {detailsQuery.data.duration}
                </div>
                <div className="rounded-xl border border-border p-3 text-sm">
                  <span className="text-muted-foreground">Weekly Hours:</span> {detailsQuery.data.commitmentHours}
                </div>
                <div className="rounded-xl border border-border p-3 text-sm sm:col-span-2">
                  <span className="text-muted-foreground">Deadline:</span> {new Date(detailsQuery.data.applicationDeadline).toLocaleString()}
                </div>
              </div>

              <div className="rounded-xl border border-border p-4">
                <h4 className="font-semibold mb-2">Description</h4>
                <p className="text-sm whitespace-pre-wrap">{detailsQuery.data.description}</p>
              </div>

              <div className="rounded-xl border border-border p-4">
                <h4 className="font-semibold mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {(detailsQuery.data.requiredSkills ?? []).map((skill: string) => (
                    <Badge key={skill} variant="outline">{skill}</Badge>
                  ))}
                  {(detailsQuery.data.requiredSkills?.length ?? 0) === 0 && <span className="text-sm text-muted-foreground">No specific skills listed.</span>}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Browse;
