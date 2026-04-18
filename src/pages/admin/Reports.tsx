import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, BarChart3, Users, Calendar } from "lucide-react";

const Reports = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Reports & Analytics</h1>
      <p className="text-muted-foreground mt-1">Generate insights and download platform reports.</p>
    </div>

    <div className="grid md:grid-cols-3 gap-4">
      {[
        { icon: Users, title: "Volunteer Participation", desc: "Hours, engagement, demographics", count: "12,547 records" },
        { icon: BarChart3, title: "NGO Activity", desc: "Posts, applicants, fulfillment", count: "320 NGOs" },
        { icon: Calendar, title: "Event Outcomes", desc: "Completion rates, impact data", count: "1,842 events" },
      ].map(r => (
        <Card key={r.title} className="hover:shadow-elevated transition-all">
          <CardContent className="p-6 space-y-3">
            <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
              <r.icon className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-display font-bold">{r.title}</h3>
              <p className="text-sm text-muted-foreground">{r.desc}</p>
            </div>
            <Badge variant="outline">{r.count}</Badge>
            <Button variant="hero" className="w-full"><Download className="h-4 w-4" /> Generate Report</Button>
          </CardContent>
        </Card>
      ))}
    </div>

    <Card>
      <CardContent className="p-6">
        <h2 className="font-display font-bold mb-4">Recent Reports</h2>
        <div className="divide-y divide-border">
          {[
            { name: "Q4 2024 Impact Report.pdf", date: "Jan 5, 2025", size: "2.4 MB" },
            { name: "December NGO Summary.xlsx", date: "Jan 2, 2025", size: "890 KB" },
            { name: "Annual Volunteer Stats.pdf", date: "Dec 28, 2024", size: "1.8 MB" },
            { name: "City-wise Engagement.csv", date: "Dec 20, 2024", size: "340 KB" },
          ].map(f => (
            <div key={f.name} className="flex items-center gap-4 py-3">
              <div className="h-10 w-10 rounded-xl bg-primary-soft flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate">{f.name}</p>
                <p className="text-xs text-muted-foreground">{f.date} • {f.size}</p>
              </div>
              <Button size="sm" variant="ghost"><Download className="h-4 w-4" /></Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default Reports;
