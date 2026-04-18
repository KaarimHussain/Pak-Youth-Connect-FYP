import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Check, X, Mail } from "lucide-react";

const apps = [
  { name: "Ayesha Khan", inst: "LUMS", opp: "Teach English to Kids", date: "2h ago", status: "new" },
  { name: "Bilal Ahmed", inst: "FAST", opp: "Coding Bootcamp", date: "5h ago", status: "review" },
  { name: "Fatima Sheikh", inst: "AKU", opp: "Free Medical Camp", date: "1d ago", status: "approved" },
  { name: "Hamza Tariq", inst: "NUST", opp: "Tree Plantation", date: "1d ago", status: "new" },
  { name: "Sara Malik", inst: "IBA", opp: "Beach Cleanup", date: "2d ago", status: "approved" },
  { name: "Usman Riaz", inst: "Punjab Univ.", opp: "Library Book Drive", date: "3d ago", status: "rejected" },
];

const Applicants = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Applicants</h1>
      <p className="text-muted-foreground mt-1">Review and manage volunteer applications.</p>
    </div>

    <div className="flex gap-3">
      <div className="relative flex-1 max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search applicants..." className="pl-9" />
      </div>
    </div>

    <Card>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {apps.map((a, i) => (
            <div key={i} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4 hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="h-11 w-11 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold shrink-0">{a.name.charAt(0)}</div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">{a.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.inst} • {a.opp}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{a.date}</span>
                <Badge variant="outline" className={
                  a.status === "approved" ? "border-secondary text-secondary" :
                  a.status === "new" ? "border-primary text-primary" :
                  a.status === "rejected" ? "border-destructive text-destructive" :
                  "border-warning text-warning"
                }>{a.status}</Badge>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0"><Mail className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-secondary hover:bg-secondary/10"><Check className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"><X className="h-4 w-4" /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default Applicants;
