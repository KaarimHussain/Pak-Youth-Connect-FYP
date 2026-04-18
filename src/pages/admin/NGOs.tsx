import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Check, X, Eye } from "lucide-react";

const ngos = [
  { name: "Hope Foundation Pakistan", type: "NGO", city: "Lahore", year: 2010, status: "verified", opps: 12 },
  { name: "Edhi Foundation", type: "Trust", city: "Karachi", year: 1951, status: "verified", opps: 28 },
  { name: "Green Pakistan Initiative", type: "Non-Profit", city: "Islamabad", year: 2018, status: "verified", opps: 9 },
  { name: "Tehzeeb Foundation", type: "Trust", city: "Lahore", year: 2020, status: "pending", opps: 0 },
  { name: "Karachi Youth Alliance", type: "NGO", city: "Karachi", year: 2021, status: "pending", opps: 0 },
  { name: "Pakistan Tech for Good", type: "Non-Profit", city: "Islamabad", year: 2022, status: "pending", opps: 0 },
];

const NGOs = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Registered NGOs</h1>
      <p className="text-muted-foreground mt-1">Approve, monitor and manage partner organizations.</p>
    </div>

    <div className="flex gap-3">
      <div className="relative flex-1 max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search NGOs..." className="pl-9" />
      </div>
    </div>

    <div className="grid md:grid-cols-2 gap-4">
      {ngos.map(n => (
        <Card key={n.name} className="hover:shadow-elevated transition-all">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">{n.name.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold truncate">{n.name}</p>
                <p className="text-xs text-muted-foreground">{n.type} • {n.city} • Est. {n.year}</p>
              </div>
              <Badge variant="outline" className={n.status === "verified" ? "border-secondary text-secondary" : "border-warning text-warning"}>{n.status}</Badge>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground">{n.opps} active opportunities</span>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="h-8 px-2"><Eye className="h-3.5 w-3.5" /></Button>
                {n.status === "pending" && (
                  <>
                    <Button size="sm" variant="ghost" className="h-8 px-2 text-secondary"><Check className="h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="ghost" className="h-8 px-2 text-destructive"><X className="h-3.5 w-3.5" /></Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

export default NGOs;
