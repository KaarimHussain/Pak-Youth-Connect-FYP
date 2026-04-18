import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Pause, Trash2, MapPin, Calendar, Users } from "lucide-react";

const opps = [
  { title: "Teach English to Kids", org: "Hope Foundation", city: "Lahore", date: "Jan 15", apps: 24, flagged: false },
  { title: "Tree Plantation Drive", org: "Green Pakistan", city: "Islamabad", date: "Jan 22", apps: 89, flagged: false },
  { title: "Free Medical Camp", org: "Edhi Foundation", city: "Karachi", date: "Feb 3", apps: 31, flagged: false },
  { title: "Beach Cleanup Drive", org: "Karachi Eco Warriors", city: "Karachi", date: "Jan 25", apps: 67, flagged: true },
  { title: "Coding Bootcamp", org: "Code for Pakistan", city: "Lahore", date: "Feb 10", apps: 15, flagged: false },
];

const AdminOpportunities = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Monitor Opportunities</h1>
      <p className="text-muted-foreground mt-1">Oversee all opportunities posted across the platform.</p>
    </div>

    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
      {opps.map(o => (
        <Card key={o.title} className={`overflow-hidden hover:shadow-elevated transition-all ${o.flagged ? "border-warning" : ""}`}>
          <div className="h-1.5 gradient-hero" />
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <Badge className="gradient-secondary text-secondary-foreground border-0">Active</Badge>
              {o.flagged && <Badge variant="outline" className="border-warning text-warning">⚠ Flagged</Badge>}
            </div>
            <h3 className="font-display font-bold leading-snug">{o.title}</h3>
            <p className="text-sm text-muted-foreground">{o.org}</p>
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.city}</span>
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {o.date}</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o.apps}</span>
            </div>
            <div className="flex gap-1 pt-1">
              <Button size="sm" variant="ghost" className="flex-1"><Eye className="h-3.5 w-3.5" /> View</Button>
              <Button size="sm" variant="ghost" className="text-warning"><Pause className="h-3.5 w-3.5" /></Button>
              <Button size="sm" variant="ghost" className="text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

export default AdminOpportunities;
