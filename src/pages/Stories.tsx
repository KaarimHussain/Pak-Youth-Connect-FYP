import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Quote, Star, MapPin, Calendar } from "lucide-react";

const stories = [
  { name: "Ayesha Khan", role: "Student, LUMS", city: "Lahore", date: "Dec 2024", text: "Through PAK YOUTH CONNECT I found my calling teaching kids in Anarkali. After 6 months I've taught over 120 children and even mentored 3 other volunteers. This platform doesn't just connect — it transforms lives.", impact: "120 kids taught", rating: 5 },
  { name: "Hamza Ali", role: "Engineering Student", city: "Karachi", date: "Nov 2024", text: "I joined a beach cleanup as a one-off and ended up co-leading the Karachi Eco Warriors chapter. The platform makes it incredibly easy to grow from volunteer to leader.", impact: "1.2 tons trash removed", rating: 5 },
  { name: "Fatima Sheikh", role: "Medical Student", city: "Islamabad", date: "Oct 2024", text: "Free medical camps in remote areas changed my entire perspective on medicine. Every weekend feels purposeful now. The certificates also strengthened my residency application.", impact: "850 patients seen", rating: 5 },
  { name: "Ahmed Bilal", role: "BS Computer Science", city: "Faisalabad", date: "Jan 2025", text: "I taught coding to 30 girls in a low-income neighborhood. Watching them build their first website was the proudest moment of my life.", impact: "30 girls coded", rating: 5 },
  { name: "Sara Malik", role: "Volunteer Coordinator, Edhi", city: "Karachi", date: "Sep 2024", text: "PAK YOUTH CONNECT helped us recruit 200+ volunteers in just 3 months. The verification process gives us confidence in every applicant. Game-changer for NGOs.", impact: "200+ volunteers recruited", rating: 5 },
  { name: "Usman Tariq", role: "A-Level Student", city: "Lahore", date: "Dec 2024", text: "Started volunteering at 17 to add to my college applications — stayed because the work matters. Got into my dream university and will keep volunteering through college.", impact: "180 hours served", rating: 5 },
];

const Stories = () => (
  <div>
    <div className="bg-gradient-to-b from-secondary-soft/40 to-background py-12 md:py-16">
      <div className="container text-center max-w-3xl mx-auto">
        <Badge variant="outline" className="mb-3 border-secondary/40 text-secondary">SUCCESS STORIES</Badge>
        <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-4">
          Real youth. <span className="gradient-text">Real impact.</span>
        </h1>
        <p className="text-muted-foreground">Stories of transformation from volunteers and NGOs across Pakistan.</p>
      </div>
    </div>

    <div className="container py-12">
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stories.map((s) => (
          <Card key={s.name} className="hover:shadow-elevated transition-all">
            <CardContent className="p-6 space-y-4">
              <Quote className="h-8 w-8 text-primary/30" />
              <p className="text-foreground/90 leading-relaxed">"{s.text}"</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5">
                  {[...Array(s.rating)].map((_, i) => <Star key={i} className="h-4 w-4 fill-warning text-warning" />)}
                </div>
                <Badge className="gradient-secondary text-secondary-foreground border-0 text-xs">{s.impact}</Badge>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-border">
                <div className="h-12 w-12 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {s.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-display font-bold">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.role}</p>
                  <div className="flex gap-3 text-[11px] text-muted-foreground mt-0.5">
                    <span className="flex items-center gap-0.5"><MapPin className="h-2.5 w-2.5" />{s.city}</span>
                    <span className="flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5" />{s.date}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

export default Stories;
