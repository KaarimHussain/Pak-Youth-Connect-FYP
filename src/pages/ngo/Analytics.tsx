import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, Clock, Award } from "lucide-react";

const Analytics = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Impact Analytics</h1>
      <p className="text-muted-foreground mt-1">Measure and showcase your organization's impact.</p>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { icon: Users, label: "Volunteers Engaged", value: "892", trend: "+18%" },
        { icon: Clock, label: "Hours Contributed", value: "12,400", trend: "+24%" },
        { icon: Award, label: "Certificates Issued", value: "147", trend: "+12%" },
        { icon: TrendingUp, label: "Impact Score", value: "9.2", trend: "+0.4" },
      ].map(s => (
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
            {[
              { m: "Sep", v: 65 }, { m: "Oct", v: 78 }, { m: "Nov", v: 82 }, { m: "Dec", v: 91 }, { m: "Jan", v: 100 },
            ].map(b => (
              <div key={b.m} className="flex items-center gap-3">
                <span className="text-xs font-semibold w-10 text-muted-foreground">{b.m}</span>
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                  <div className="h-full gradient-primary rounded-full" style={{ width: `${b.v}%` }} />
                </div>
                <span className="text-xs font-bold w-12 text-right">{b.v * 9}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="font-display font-bold mb-4">Top Opportunities</h2>
          <div className="space-y-3">
            {[
              { t: "Tree Plantation Drive", v: 89 },
              { t: "Medical Camp Karachi", v: 67 },
              { t: "Teach English to Kids", v: 54 },
              { t: "Beach Cleanup", v: 41 },
            ].map(o => (
              <div key={o.t} className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                <span className="text-sm font-medium">{o.t}</span>
                <Badge className="gradient-secondary text-secondary-foreground border-0">{o.v} volunteers</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default Analytics;
