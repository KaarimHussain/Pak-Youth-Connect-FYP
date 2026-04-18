import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Eye, Plus, Calendar, Users } from "lucide-react";
import { Link } from "react-router-dom";

const opps = [
  { title: "Teach English to Kids", date: "Jan 15", apps: 24, spots: 12, status: "active" },
  { title: "Tree Plantation Drive", date: "Jan 22", apps: 89, spots: 50, status: "active" },
  { title: "Medical Camp Karachi", date: "Feb 3", apps: 31, spots: 25, status: "active" },
  { title: "Coding Bootcamp Spring", date: "Mar 1", apps: 12, spots: 20, status: "draft" },
  { title: "Winter Blanket Drive", date: "Dec 15, 2024", apps: 156, spots: 100, status: "completed" },
];

const NGOOpportunities = () => (
  <div className="space-y-6">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-display font-extrabold">My Opportunities</h1>
        <p className="text-muted-foreground mt-1">Manage all your posted volunteer opportunities.</p>
      </div>
      <Button asChild variant="hero"><Link to="/ngo/post"><Plus className="h-4 w-4" /> New Opportunity</Link></Button>
    </div>

    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
      {opps.map(o => (
        <Card key={o.title} className="overflow-hidden hover:shadow-elevated transition-all">
          <div className="h-1.5 gradient-hero" />
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className={
                o.status === "active" ? "border-secondary text-secondary" :
                o.status === "draft" ? "border-warning text-warning" : "border-muted-foreground text-muted-foreground"
              }>{o.status}</Badge>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Eye className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Edit className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
            <h3 className="font-display font-bold leading-snug">{o.title}</h3>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {o.date}</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o.apps} applicants</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{o.spots} spots</span>
              <span className="font-bold text-primary">{Math.round((o.apps / o.spots) * 100)}% filled</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

export default NGOOpportunities;
