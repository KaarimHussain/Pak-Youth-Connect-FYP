import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Users, Briefcase, Eye, TrendingUp, Plus, Calendar, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { ngoApi } from "@/lib/api";

const NGOHome = () => {
  const summary = useQuery({ queryKey: ["ngo-summary"], queryFn: () => ngoApi.dashboardSummary() });
  const stats = summary.data?.stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-display font-extrabold">{summary.data?.ngo?.name ?? "NGO Dashboard"}</h1>
          <p className="text-muted-foreground mt-1">Manage opportunities, applicants, and impact.</p>
        </div>
        <Button asChild variant="hero" size="lg"><Link to="/ngo/post"><Plus className="h-4 w-4" /> Post Opportunity</Link></Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Briefcase, label: "Active Posts", value: stats?.activePosts ?? 0, trend: "Live", color: "from-blue-500 to-cyan-400" },
          { icon: Users, label: "Total Applicants", value: stats?.totalApplicants ?? 0, trend: "All time", color: "from-emerald-500 to-green-400" },
          { icon: Eye, label: "Profile Views", value: stats?.profileViews ?? 0, trend: "Derived", color: "from-violet-500 to-purple-400" },
          { icon: TrendingUp, label: "Approval Rate", value: `${stats?.approvalRate ?? 0}%`, trend: "Current", color: "from-amber-500 to-orange-400" }
        ].map((s) => (
          <Card key={s.label}><CardContent className="p-5"><div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center shadow-soft mb-3`}><s.icon className="h-5 w-5 text-primary-foreground" /></div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-2xl font-display font-extrabold mt-0.5">{s.value}</p><p className="text-xs text-secondary mt-1 font-medium">{s.trend}</p></CardContent></Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg">Recent Applicants</h2>
              <Button asChild variant="ghost" size="sm"><Link to="/ngo/applicants">View all <ArrowRight className="h-4 w-4" /></Link></Button>
            </div>
            <div className="space-y-3">
              {(summary.data?.recentApplicants ?? []).map((a: any) => (
                <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                  <div className="h-10 w-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">{a.user?.fullName?.charAt(0) ?? "U"}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{a.user?.fullName}</p>
                    <p className="text-xs text-muted-foreground truncate">{a.user?.email} - {a.opportunity?.title}</p>
                  </div>
                  <Badge variant="outline">{a.status}</Badge>
                </div>
              ))}
              {(summary.data?.recentApplicants?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">No applicants yet.</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="font-display font-bold text-lg mb-4">Active Opportunities</h2>
            <div className="space-y-3">
              {(summary.data?.activeOpportunities ?? []).map((o: any) => (
                <div key={o.id} className="p-3 rounded-xl border border-border hover:border-primary transition-colors">
                  <p className="font-semibold text-sm">{o.title}</p>
                  <div className="flex items-center justify-between mt-1.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{new Date(o.applicationDeadline).toLocaleDateString()}</span>
                    <Badge variant="outline" className="text-xs">{o._count?.applications ?? 0} apps</Badge>
                  </div>
                </div>
              ))}
              {(summary.data?.activeOpportunities?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">No active opportunities.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NGOHome;
