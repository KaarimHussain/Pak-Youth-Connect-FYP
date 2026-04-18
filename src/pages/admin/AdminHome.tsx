import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Building2, Briefcase, AlertCircle, TrendingUp, Check, X } from "lucide-react";

const AdminHome = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Admin Dashboard</h1>
      <p className="text-muted-foreground mt-1">Platform health, approvals, and oversight.</p>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { icon: Users, label: "Total Users", value: "12,547", trend: "+248 this week", color: "from-blue-500 to-cyan-400" },
        { icon: Building2, label: "Verified NGOs", value: "320", trend: "+12 pending", color: "from-emerald-500 to-green-400" },
        { icon: Briefcase, label: "Live Opportunities", value: "1,842", trend: "+34 today", color: "from-amber-500 to-orange-400" },
        { icon: AlertCircle, label: "Pending Approvals", value: "18", trend: "Needs review", color: "from-rose-500 to-pink-400" },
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

    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-lg">Pending NGO Approvals</h2>
          <Badge className="gradient-secondary text-secondary-foreground border-0">12 awaiting review</Badge>
        </div>
        <div className="space-y-3">
          {[
            { name: "Tehzeeb Foundation", type: "Trust", city: "Lahore", date: "2h ago" },
            { name: "Karachi Youth Alliance", type: "NGO", city: "Karachi", date: "5h ago" },
            { name: "Pakistan Tech for Good", type: "Non-Profit", city: "Islamabad", date: "1d ago" },
            { name: "Quetta Education Trust", type: "Trust", city: "Quetta", date: "2d ago" },
          ].map(n => (
            <div key={n.name} className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary transition-colors">
              <div className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">{n.name.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{n.name}</p>
                <p className="text-xs text-muted-foreground">{n.type} • {n.city} • {n.date}</p>
              </div>
              <Button size="sm" variant="ghost" className="text-secondary hover:bg-secondary/10"><Check className="h-4 w-4" /> Approve</Button>
              <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10"><X className="h-4 w-4" /> Reject</Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>

    <div className="grid lg:grid-cols-2 gap-5">
      <Card>
        <CardContent className="p-6">
          <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /> Platform Growth</h2>
          <div className="space-y-3">
            {[{m:"Sep",u:60},{m:"Oct",u:72},{m:"Nov",u:84},{m:"Dec",u:92},{m:"Jan",u:100}].map(r => (
              <div key={r.m} className="flex items-center gap-3">
                <span className="text-xs font-semibold w-10 text-muted-foreground">{r.m}</span>
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                  <div className="h-full gradient-secondary rounded-full" style={{ width: `${r.u}%` }} />
                </div>
                <span className="text-xs font-bold w-16 text-right">{r.u * 125}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <h2 className="font-display font-bold text-lg mb-4">Top Cities</h2>
          <div className="space-y-2">
            {[{c:"Lahore",n:3420},{c:"Karachi",n:2890},{c:"Islamabad",n:2110},{c:"Faisalabad",n:1240},{c:"Multan",n:980}].map(c => (
              <div key={c.c} className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                <span className="font-medium text-sm">{c.c}</span>
                <Badge variant="outline">{c.n.toLocaleString()} users</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default AdminHome;
