import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Clock, CheckCircle2, XCircle } from "lucide-react";

const apps = [
  { title: "Teach English to Kids", org: "Hope Foundation", date: "Jan 15", location: "Lahore", status: "approved", color: "secondary" },
  { title: "Tree Plantation Drive", org: "Green Pakistan", date: "Jan 22", location: "Islamabad", status: "pending", color: "warning" },
  { title: "Beach Cleanup", org: "Karachi Eco Warriors", date: "Jan 25", location: "Karachi", status: "approved", color: "secondary" },
  { title: "Coding Bootcamp", org: "Code for Pakistan", date: "Dec 10", location: "Lahore", status: "completed", color: "primary" },
  { title: "Library Book Drive", org: "Read Pakistan", date: "Nov 20", location: "Faisalabad", status: "rejected", color: "destructive" },
];

const statusConfig = {
  approved: { label: "Approved", icon: CheckCircle2, cls: "bg-secondary/10 text-secondary border-secondary/30" },
  pending: { label: "Pending", icon: Clock, cls: "bg-warning/10 text-warning border-warning/30" },
  completed: { label: "Completed", icon: CheckCircle2, cls: "bg-primary/10 text-primary border-primary/30" },
  rejected: { label: "Rejected", icon: XCircle, cls: "bg-destructive/10 text-destructive border-destructive/30" },
};

const Applications = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">My Applications</h1>
      <p className="text-muted-foreground mt-1">Track all your volunteer applications in one place.</p>
    </div>

    <div className="space-y-3">
      {apps.map(a => {
        const cfg = statusConfig[a.status as keyof typeof statusConfig];
        return (
          <Card key={a.title} className="hover:shadow-elevated transition-all">
            <CardContent className="p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                <Calendar className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold">{a.title}</h3>
                <p className="text-sm text-muted-foreground">{a.org}</p>
                <div className="flex gap-4 text-xs text-muted-foreground mt-1.5">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {a.location}</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {a.date}</span>
                </div>
              </div>
              <Badge variant="outline" className={`${cfg.cls} gap-1.5 px-3 py-1`}><cfg.icon className="h-3 w-3" />{cfg.label}</Badge>
              <Button variant="outline" size="sm">Details</Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  </div>
);

export default Applications;
