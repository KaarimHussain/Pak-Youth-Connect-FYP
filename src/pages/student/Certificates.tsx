import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, Lock, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const certs = [
  { title: "Bronze Volunteer", hours: 50, earned: true, date: "Jan 2025", color: "from-amber-700 to-amber-500" },
  { title: "Silver Volunteer", hours: 150, earned: false, color: "from-slate-400 to-slate-300", progress: 31 },
  { title: "Gold Volunteer", hours: 300, earned: false, color: "from-yellow-500 to-yellow-300", progress: 16 },
  { title: "Platinum Changemaker", hours: 500, earned: false, color: "from-cyan-400 to-blue-400", progress: 9 },
];

const Certificates = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Certificates & Awards</h1>
      <p className="text-muted-foreground mt-1">Earn recognition as you serve. Each certificate is digitally verified.</p>
    </div>

    <Card className="gradient-hero border-0 overflow-hidden">
      <CardContent className="p-7 text-primary-foreground flex flex-col md:flex-row items-center gap-5">
        <Star className="h-12 w-12" />
        <div className="flex-1 text-center md:text-left">
          <h2 className="font-display font-extrabold text-2xl">You're 3 hours from Bronze!</h2>
          <p className="text-primary-foreground/90">Complete one more event to unlock your first certificate.</p>
        </div>
        <Button size="lg" className="bg-background text-primary hover:bg-background/90">Find Opportunity</Button>
      </CardContent>
    </Card>

    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
      {certs.map(c => (
        <Card key={c.title} className={`relative overflow-hidden ${!c.earned ? "opacity-75" : "hover:shadow-elevated"} transition-all`}>
          <div className={`h-32 bg-gradient-to-br ${c.color} flex items-center justify-center`}>
            <Award className="h-16 w-16 text-primary-foreground drop-shadow-lg" />
            {!c.earned && <Lock className="absolute top-3 right-3 h-4 w-4 text-primary-foreground" />}
          </div>
          <CardContent className="p-5 text-center space-y-2">
            <h3 className="font-display font-bold">{c.title}</h3>
            <p className="text-xs text-muted-foreground">{c.hours} hours required</p>
            {c.earned ? (
              <>
                <Badge className="gradient-secondary text-secondary-foreground border-0">Earned • {c.date}</Badge>
                <Button variant="outline" size="sm" className="w-full"><Download className="h-3 w-3" /> Download</Button>
              </>
            ) : (
              <p className="text-xs font-semibold text-primary">{c.progress}% complete</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  </div>
);

export default Certificates;
