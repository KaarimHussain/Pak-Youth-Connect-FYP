import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, MapPin, Calendar, Users, Eye, CheckCircle2, XCircle } from "lucide-react";
import { adminApi } from "@/lib/api";
import { toast } from "sonner";

const AdminOpportunities = () => {
  const [search, setSearch] = useState("");
  const [selectedOpportunity, setSelectedOpportunity] = useState<any | null>(null);
  const params = useMemo(() => new URLSearchParams({ page: "1", pageSize: "100" }), []);
  const queryClient = useQueryClient();

  const oppsQuery = useQuery({
    queryKey: ["admin-opportunities", params.toString()],
    queryFn: () => adminApi.listOpportunities(params)
  });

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
    o.title.toLowerCase().includes(search.toLowerCase()) || (o.ngo?.name ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Monitor Opportunities</h1>
        <p className="text-muted-foreground mt-1">Live opportunities across the platform.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search opportunities..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((o: any) => (
          <Card key={o.id} className="overflow-hidden hover:shadow-elevated transition-all">
            <div className="h-1.5 gradient-hero" />
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge className="gradient-secondary text-secondary-foreground border-0">{o.status}</Badge>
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
                    <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => approveMutation.mutate(o.id)} disabled={approveMutation.isPending}>
                      <CheckCircle2 className="h-3 w-3" /> Approve
                    </Button>
                    <Button size="sm" variant="destructive" className="flex-1" onClick={() => rejectMutation.mutate(o.id)} disabled={rejectMutation.isPending}>
                      <XCircle className="h-3 w-3" /> Reject
                    </Button>
                  </>
                )}
                <Button variant="outline" size="sm" className={o.status === "PENDING_REVIEW" ? "w-10 p-0" : "w-full"} onClick={() => setSelectedOpportunity(o)}>
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {(filtered.length === 0) && <p className="text-sm text-muted-foreground">No opportunities found.</p>}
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

              {selectedOpportunity.status === "PENDING_REVIEW" && (
                <div className="flex gap-3 pt-2 border-t border-border">
                  <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => approveMutation.mutate(selectedOpportunity.id)} disabled={approveMutation.isPending}>
                    <CheckCircle2 className="h-4 w-4" /> Approve & Publish
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => rejectMutation.mutate(selectedOpportunity.id)} disabled={rejectMutation.isPending}>
                    <XCircle className="h-4 w-4" /> Reject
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
