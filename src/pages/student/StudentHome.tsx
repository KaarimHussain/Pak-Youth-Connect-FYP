import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Heart, TrendingUp, Calendar, MapPin, Users, ArrowRight, Flame, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { opportunitiesApi, getSession } from "@/lib/api";

const StudentHome = () => {
  const session = getSession();
  const { data: apps = [] } = useQuery({
    queryKey: ["home-applications"],
    queryFn: () => opportunitiesApi.listMyApplications()
  });
  const { data: oppData } = useQuery({
    queryKey: ["home-opportunities"],
    queryFn: () => opportunitiesApi.list(new URLSearchParams({ page: "1", pageSize: "3", sortBy: "newest" }))
  });

  const activeApps = apps.filter((a: any) => ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"].includes(a.status)).length;
  const acceptedApps = apps.filter((a: any) => a.status === "ACCEPTED").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Welcome back, {session?.user.fullName ?? "Volunteer"}</h1>
        <p className="text-muted-foreground mt-1">Your latest impact data and recommendations are here.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Clock, label: "Total Applications", value: String(apps.length), trend: "All-time", color: "from-blue-500 to-cyan-400" },
          { icon: Heart, label: "Active Applications", value: String(activeApps), trend: "In progress", color: "from-rose-500 to-pink-400" },
          { icon: TrendingUp, label: "Accepted", value: String(acceptedApps), trend: "Success", color: "from-amber-500 to-orange-400" },
          { icon: Flame, label: "Impact Score", value: String(acceptedApps * 100 + activeApps * 30), trend: "Derived", color: "from-emerald-500 to-green-400" }
        ].map((s) => (
          <Card key={s.label} className="hover:shadow-elevated transition-all">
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

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg">Recommended for you</h2>
            <Button asChild variant="ghost" size="sm"><Link to="/dashboard/browse">View all <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
          <div className="space-y-3">
            {(oppData?.items ?? []).map((o: any) => (
              <div key={o.id} className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary hover:bg-primary-soft/30 transition-all">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Heart className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{o.title}</h3>
                  <p className="text-xs text-muted-foreground">{o.ngo?.name}</p>
                  <div className="flex gap-3 text-[11px] text-muted-foreground mt-1">
                    <span className="flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5" />{o.city ?? o.locationType}</span>
                    <span className="flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5" />{new Date(o.applicationDeadline).toLocaleDateString()}</span>
                    <span className="flex items-center gap-0.5"><Users className="h-2.5 w-2.5" />{o._count?.applications ?? 0}</span>
                  </div>
                </div>
                <Badge variant="outline">{o.type}</Badge>
              </div>
            ))}
            {(oppData?.items?.length ?? 0) === 0 && <p className="text-sm text-muted-foreground">No recommendations available yet.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentHome;
