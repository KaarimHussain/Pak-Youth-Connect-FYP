import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";
import { Award, Clock, Heart, TrendingUp, Calendar, MapPin, Users, ArrowRight, Flame } from "lucide-react";

const StudentHome = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">Welcome back, Ayesha 👋</h1>
      <p className="text-muted-foreground mt-1">You're making real impact. Here's your week at a glance.</p>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { icon: Clock, label: "Hours Served", value: "47", trend: "+8 this week", color: "from-blue-500 to-cyan-400" },
        { icon: Heart, label: "Active Applications", value: "3", trend: "1 pending", color: "from-rose-500 to-pink-400" },
        { icon: Award, label: "Certificates", value: "2", trend: "1 ready", color: "from-amber-500 to-orange-400" },
        { icon: Flame, label: "Impact Score", value: "820", trend: "+45 pts", color: "from-emerald-500 to-green-400" },
      ].map((s) => (
        <Card key={s.label} className="hover:shadow-elevated transition-all">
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
            <h2 className="font-display font-bold text-lg">Recommended for you</h2>
            <Button asChild variant="ghost" size="sm"><Link to="/dashboard/browse">View all <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
          <div className="space-y-3">
            {[
              { title: "Teach English to Underprivileged Kids", org: "Hope Foundation", location: "Lahore", date: "Jan 15", spots: 12, type: "Education" },
              { title: "Tree Plantation — Margalla Hills", org: "Green Pakistan", location: "Islamabad", date: "Jan 22", spots: 50, type: "Environment" },
              { title: "Free Medical Camp Volunteer", org: "Edhi Foundation", location: "Karachi", date: "Feb 3", spots: 25, type: "Healthcare" },
            ].map((o) => (
              <div key={o.title} className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary hover:bg-primary-soft/30 transition-all">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Heart className="h-5 w-5 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold truncate">{o.title}</h3>
                  <p className="text-xs text-muted-foreground">{o.org}</p>
                  <div className="flex gap-3 text-[11px] text-muted-foreground mt-1">
                    <span className="flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5" />{o.location}</span>
                    <span className="flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5" />{o.date}</span>
                    <span className="flex items-center gap-0.5"><Users className="h-2.5 w-2.5" />{o.spots} spots</span>
                  </div>
                </div>
                <Button size="sm" variant="hero" className="shrink-0">Apply</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card className="overflow-hidden">
          <div className="gradient-hero p-5 text-primary-foreground">
            <Award className="h-6 w-6 mb-2" />
            <h3 className="font-display font-bold">Next Certificate</h3>
            <p className="text-xs text-primary-foreground/90 mt-0.5">3 hours away from Bronze</p>
          </div>
          <CardContent className="p-5">
            <Progress value={70} className="h-2 mb-2" />
            <p className="text-xs text-muted-foreground">47 / 50 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-3">
            <h3 className="font-display font-bold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-secondary" /> This week</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Applications</span><Badge variant="outline">3 new</Badge></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Hours logged</span><span className="font-bold">8h</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Events attended</span><span className="font-bold">2</span></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
);

export default StudentHome;
