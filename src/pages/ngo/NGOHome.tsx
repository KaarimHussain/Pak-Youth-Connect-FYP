import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Users, Briefcase, Eye, TrendingUp, Plus, Calendar, MapPin, ArrowRight } from "lucide-react";

const NGOHome = () => (
  <div className="space-y-6">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Hope Foundation Pakistan</h1>
        <p className="text-muted-foreground mt-1">Manage opportunities, applicants, and impact.</p>
      </div>
      <Button asChild variant="hero" size="lg"><Link to="/ngo/post"><Plus className="h-4 w-4" /> Post Opportunity</Link></Button>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { icon: Briefcase, label: "Active Posts", value: "12", trend: "+3 this month", color: "from-blue-500 to-cyan-400" },
        { icon: Users, label: "Total Applicants", value: "248", trend: "+47 this week", color: "from-emerald-500 to-green-400" },
        { icon: Eye, label: "Profile Views", value: "1,840", trend: "+12% MoM", color: "from-violet-500 to-purple-400" },
        { icon: TrendingUp, label: "Approval Rate", value: "94%", trend: "Excellent", color: "from-amber-500 to-orange-400" },
      ].map(s => (
        <Card key={s.label}>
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

    <div className="grid lg:grid-cols-3 gap-5">
      <Card className="lg:col-span-2">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg">Recent Applicants</h2>
            <Button asChild variant="ghost" size="sm"><Link to="/ngo/applicants">View all <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
          <div className="space-y-3">
            {[
              { name: "Ayesha Khan", role: "LUMS Student", opp: "Teach English", status: "new" },
              { name: "Bilal Ahmed", role: "FAST CS Student", opp: "Coding Bootcamp", status: "review" },
              { name: "Fatima Sheikh", role: "Medical Student", opp: "Medical Camp", status: "approved" },
              { name: "Hamza Tariq", role: "Engineering", opp: "Tree Plantation", status: "new" },
            ].map(a => (
              <div key={a.name} className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors">
                <div className="h-10 w-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0">{a.name.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{a.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.role} • {a.opp}</p>
                </div>
                <Badge variant={a.status === "approved" ? "default" : "outline"} className={
                  a.status === "approved" ? "gradient-secondary text-secondary-foreground border-0" :
                  a.status === "new" ? "border-primary/30 text-primary" : "border-warning/30 text-warning"
                }>{a.status}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-display font-bold text-lg mb-4">Active Opportunities</h2>
          <div className="space-y-3">
            {[
              { title: "Teach English to Kids", date: "Jan 15", apps: 24 },
              { title: "Tree Plantation Drive", date: "Jan 22", apps: 89 },
              { title: "Medical Camp", date: "Feb 3", apps: 31 },
            ].map(o => (
              <div key={o.title} className="p-3 rounded-xl border border-border hover:border-primary transition-colors">
                <p className="font-semibold text-sm">{o.title}</p>
                <div className="flex items-center justify-between mt-1.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{o.date}</span>
                  <Badge variant="outline" className="text-xs">{o.apps} apps</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default NGOHome;
