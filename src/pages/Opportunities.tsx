import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Calendar, Users, CheckCircle2, Filter } from "lucide-react";

const allOpps = [
  { title: "Teach English to Underprivileged Kids", org: "Hope Foundation Pakistan", location: "Lahore", type: "Education", spots: 12, date: "Jan 15, 2025" },
  { title: "Tree Plantation Drive — Margalla Hills", org: "Green Pakistan Initiative", location: "Islamabad", type: "Environment", spots: 50, date: "Jan 22, 2025" },
  { title: "Free Medical Camp Volunteer", org: "Edhi Foundation", location: "Karachi", type: "Healthcare", spots: 25, date: "Feb 3, 2025" },
  { title: "Flood Relief Distribution", org: "Akhuwat Foundation", location: "Sindh", type: "Disaster Relief", spots: 30, date: "Jan 28, 2025" },
  { title: "Coding Bootcamp for Girls", org: "Code for Pakistan", location: "Lahore", type: "Education", spots: 20, date: "Feb 10, 2025" },
  { title: "Beach Cleanup — Clifton", org: "Karachi Eco Warriors", location: "Karachi", type: "Environment", spots: 100, date: "Jan 25, 2025" },
  { title: "Orphan Care Weekend", org: "SOS Children's Villages", location: "Islamabad", type: "Community", spots: 15, date: "Every Weekend" },
  { title: "Blood Donation Drive", org: "Indus Hospital", location: "Multan", type: "Healthcare", spots: 40, date: "Feb 5, 2025" },
  { title: "Library Book Drive", org: "Read Pakistan", location: "Faisalabad", type: "Literacy", spots: 18, date: "Feb 14, 2025" },
];

const types = ["All", "Education", "Healthcare", "Environment", "Community", "Literacy", "Disaster Relief"];
const cities = ["All Cities", "Lahore", "Karachi", "Islamabad", "Multan", "Faisalabad"];

const Opportunities = () => {
  const [type, setType] = useState("All");
  const [city, setCity] = useState("All Cities");
  const [q, setQ] = useState("");

  const filtered = allOpps.filter((o) =>
    (type === "All" || o.type === type) &&
    (city === "All Cities" || o.location === city) &&
    (q === "" || o.title.toLowerCase().includes(q.toLowerCase()) || o.org.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div>
      <div className="bg-gradient-to-b from-primary-soft/40 to-background py-12 md:py-16">
        <div className="container text-center max-w-3xl mx-auto">
          <Badge variant="outline" className="mb-3 border-primary/30 text-primary">OPPORTUNITIES</Badge>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-4">
            Find your <span className="gradient-text">perfect cause</span>
          </h1>
          <p className="text-muted-foreground mb-6">Browse {allOpps.length}+ verified opportunities across Pakistan.</p>
          <div className="relative max-w-xl mx-auto">
            <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search opportunities, NGOs..."
              className="pl-11 h-12 bg-background border-2 shadow-soft"
            />
          </div>
        </div>
      </div>

      <div className="container py-10">
        <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground">
          <Filter className="h-4 w-4" /> Filter by category
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                type === t ? "gradient-primary text-primary-foreground shadow-soft" : "bg-muted text-foreground/70 hover:bg-primary-soft hover:text-primary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mb-8">
          {cities.map((c) => (
            <button
              key={c}
              onClick={() => setCity(c)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                city === c ? "gradient-secondary text-secondary-foreground shadow-soft" : "bg-muted text-foreground/70 hover:bg-secondary-soft hover:text-secondary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <p className="text-sm text-muted-foreground mb-5">Showing <span className="font-bold text-foreground">{filtered.length}</span> opportunities</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((o) => (
            <Card key={o.title} className="overflow-hidden hover:shadow-elevated hover:-translate-y-1 transition-all group">
              <div className="h-1.5 gradient-hero" />
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge className="gradient-secondary text-secondary-foreground border-0">{o.type}</Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-secondary" /> Verified
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg leading-snug group-hover:text-primary transition-colors">{o.title}</h3>
                <p className="text-sm text-muted-foreground">{o.org}</p>
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.location}</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {o.date}</span>
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o.spots} spots</span>
                </div>
                <Button asChild className="w-full" variant="hero">
                  <Link to="/signup">Apply Now</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No opportunities match your filters. Try adjusting them.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Opportunities;
