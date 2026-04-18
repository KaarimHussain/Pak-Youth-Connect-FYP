import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Calendar, Users, CheckCircle2 } from "lucide-react";

const data = [
  { title: "Teach English to Underprivileged Kids", org: "Hope Foundation Pakistan", location: "Lahore", type: "Education", spots: 12, date: "Jan 15" },
  { title: "Tree Plantation Drive — Margalla Hills", org: "Green Pakistan Initiative", location: "Islamabad", type: "Environment", spots: 50, date: "Jan 22" },
  { title: "Free Medical Camp Volunteer", org: "Edhi Foundation", location: "Karachi", type: "Healthcare", spots: 25, date: "Feb 3" },
  { title: "Flood Relief Distribution", org: "Akhuwat Foundation", location: "Sindh", type: "Disaster Relief", spots: 30, date: "Jan 28" },
  { title: "Coding Bootcamp for Girls", org: "Code for Pakistan", location: "Lahore", type: "Education", spots: 20, date: "Feb 10" },
  { title: "Beach Cleanup — Clifton", org: "Karachi Eco Warriors", location: "Karachi", type: "Environment", spots: 100, date: "Jan 25" },
];

const cats = ["All", "Education", "Healthcare", "Environment", "Disaster Relief"];

const Browse = () => {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const filt = data.filter(d => (cat === "All" || d.type === cat) && (q === "" || d.title.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Browse Opportunities</h1>
        <p className="text-muted-foreground mt-1">Find your next way to make impact.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="pl-9" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {cats.map(c => (
            <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              cat === c ? "gradient-primary text-primary-foreground shadow-soft" : "bg-muted hover:bg-primary-soft hover:text-primary"
            }`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filt.map(o => (
          <Card key={o.title} className="overflow-hidden hover:shadow-elevated hover:-translate-y-1 transition-all">
            <div className="h-1.5 gradient-hero" />
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge className="gradient-secondary text-secondary-foreground border-0">{o.type}</Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-secondary" /> Verified</span>
              </div>
              <h3 className="font-display font-bold leading-snug">{o.title}</h3>
              <p className="text-sm text-muted-foreground">{o.org}</p>
              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.location}</span>
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {o.date}</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o.spots}</span>
              </div>
              <Button className="w-full" variant="hero">Apply Now</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Browse;
