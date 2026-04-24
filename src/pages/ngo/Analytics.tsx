import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Clock, Award } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { ngoApi } from "@/lib/api";

const Analytics = () => {
  const analyticsQuery = useQuery({
    queryKey: ["ngo-analytics"],
    queryFn: () => ngoApi.analytics()
  });

  const summary = analyticsQuery.data?.summary;
  const monthly = analyticsQuery.data?.monthlyEngagement ?? [];
  const maxMonthly = Math.max(...monthly.map((m: any) => m.applications), 1);
  const topOpportunities = analyticsQuery.data?.topOpportunities ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Impact Analytics</h1>
        <p className="text-muted-foreground mt-1">Measure and showcase your organization's impact.</p>
      </div>

      {analyticsQuery.isLoading && <p className="text-sm text-muted-foreground">Loading analytics...</p>}
      {analyticsQuery.isError && (
        <p className="text-sm text-destructive">
          Failed to load analytics. <button className="underline" onClick={() => void analyticsQuery.refetch()}>Retry</button>
        </p>
      )}

      {!analyticsQuery.isLoading && !analyticsQuery.isError && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Users, label: "Volunteers Engaged", value: summary?.volunteersEngaged ?? 0, trend: `${summary?.approvalRate ?? 0}% accepted` },
              { icon: Clock, label: "Hours Contributed", value: summary?.hoursContributed ?? 0, trend: "Accepted applications" },
              { icon: Award, label: "Certificates Issued", value: summary?.certificatesIssued ?? 0, trend: "Auto-derived" },
              { icon: TrendingUp, label: "Impact Score", value: summary?.impactScore ?? 0, trend: "0 to 10 scale" }
            ].map((s) => (
              <Card key={s.label}>
                <CardContent className="p-5">
                  <div className="h-10 w-10 rounded-xl gradient-primary flex items-center justify-center shadow-soft mb-3">
                    <s.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-display font-extrabold mt-0.5">{s.value}</p>
                  <Badge variant="outline" className="mt-2 border-secondary/40 text-secondary">{s.trend}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-5">
            <Card>
              <CardContent className="p-6">
                <h2 className="font-display font-bold mb-4">Monthly Volunteer Engagement</h2>
                <div className="space-y-3">
                  {monthly.map((b: any) => {
                    const width = Math.max(10, Math.round((b.applications / maxMonthly) * 100));
                    return (
                      <div key={b.key} className="flex items-center gap-3">
                        <span className="text-xs font-semibold w-10 text-muted-foreground">{b.month}</span>
                        <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                          <div className="h-full gradient-primary rounded-full" style={{ width: `${width}%` }} />
                        </div>
                        <span className="text-xs font-bold w-12 text-right">{b.applications}</span>
                      </div>
                    );
                  })}
                  {monthly.length === 0 && <p className="text-sm text-muted-foreground">No engagement data yet.</p>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="font-display font-bold mb-4">Top Opportunities</h2>
                <div className="space-y-3">
                  {topOpportunities.map((o: any) => (
                    <div key={o.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                      <span className="text-sm font-medium">{o.title}</span>
                      <Badge className="gradient-secondary text-secondary-foreground border-0">{o.volunteers} volunteers</Badge>
                    </div>
                  ))}
                  {topOpportunities.length === 0 && <p className="text-sm text-muted-foreground">No opportunities yet.</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
