import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { adminApi } from "@/lib/api";
import { toast } from "sonner";

const Reports = () => {
  const queryClient = useQueryClient();
  const reportsParams = useMemo(() => new URLSearchParams({ page: "1", pageSize: "50", status: "PENDING" }), []);
  const overview = useQuery({ queryKey: ["admin-overview"], queryFn: () => adminApi.overview() });
  const reports = useQuery({ queryKey: ["admin-reports", reportsParams.toString()], queryFn: () => adminApi.listReports(reportsParams) });

  const moderateMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "REMOVE_CONTENT" | "WARN_USER" | "DISMISS_REPORT" }) => adminApi.moderateReport(id, action),
    onSuccess: () => {
      toast.success("Report handled");
      void queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Action failed")
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Reports & Analytics</h1>
        <p className="text-muted-foreground mt-1">Live moderation queue and platform metrics.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card><CardContent className="p-6"><p className="text-xs text-muted-foreground">Users</p><p className="text-2xl font-display font-extrabold">{(overview.data?.users ?? []).reduce((s: number, x: any) => s + x._count.status, 0)}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-xs text-muted-foreground">Applications</p><p className="text-2xl font-display font-extrabold">{overview.data?.applications ?? 0}</p></CardContent></Card>
        <Card><CardContent className="p-6"><p className="text-xs text-muted-foreground">Pending Reports</p><p className="text-2xl font-display font-extrabold">{reports.data?.meta?.total ?? 0}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-display font-bold mb-4">Moderation Queue</h2>
          <div className="divide-y divide-border">
            {(reports.data?.items ?? []).map((r: any) => (
              <div key={r.id} className="flex items-center gap-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{r.contentType} - {r.contentId}</p>
                  <p className="text-xs text-muted-foreground">{r.reason}</p>
                </div>
                <Badge variant="outline">{r.status}</Badge>
                <Button size="sm" variant="ghost" onClick={() => moderateMutation.mutate({ id: r.id, action: "WARN_USER" })}>Warn</Button>
                <Button size="sm" variant="ghost" className="text-secondary" onClick={() => moderateMutation.mutate({ id: r.id, action: "DISMISS_REPORT" })}>Dismiss</Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => moderateMutation.mutate({ id: r.id, action: "REMOVE_CONTENT" })}>Remove</Button>
              </div>
            ))}
            {(reports.data?.items?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground py-2">No pending reports.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;
