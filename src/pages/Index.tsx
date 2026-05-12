import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { opportunitiesApi } from "@/lib/api";
import {
  Users, Heart, Building2, Trophy, ArrowRight, Sparkles,
  GraduationCap, HandHeart, Globe, BookOpen, MapPin, Calendar,
  Quote, Star, CheckCircle2, TrendingUp
} from "lucide-react";

import HeroBg from "@/assets/Hero-bg.png"

const stats = [
  { icon: Users, value: "12,500+", label: "Active Volunteers" },
  { icon: Building2, value: "320+", label: "Partner NGOs" },
  { icon: HandHeart, value: "1,800+", label: "Live Opportunities" },
  { icon: Trophy, value: "85K+", label: "Hours Served" },
];

const categories = [
  { icon: GraduationCap, title: "Education", color: "from-blue-500 to-cyan-400", count: 240 },
  { icon: Heart, title: "Healthcare", color: "from-rose-500 to-pink-400", count: 180 },
  { icon: Globe, title: "Environment", color: "from-emerald-500 to-green-400", count: 320 },
  { icon: BookOpen, title: "Literacy", color: "from-amber-500 to-orange-400", count: 95 },
  { icon: Users, title: "Community", color: "from-violet-500 to-purple-400", count: 410 },
  { icon: Building2, title: "Disaster Relief", color: "from-red-500 to-rose-400", count: 65 },
];


const testimonials = [
  {
    name: "Ayesha Khan",
    role: "Student, LUMS",
    text: "PAK YOUTH CONNECT changed my life. I found my passion teaching kids and built friendships I'll cherish forever.",
    rating: 5,
  },
  {
    name: "Hamza Ali",
    role: "Volunteer Coordinator",
    text: "We've recruited over 200 volunteers in 6 months. The platform is incredibly easy and the youth here are so motivated.",
    rating: 5,
  },
  {
    name: "Fatima Sheikh",
    role: "Medical Student",
    text: "From medical camps to literacy drives, every opportunity here has shaped me into a better human being.",
    rating: 5,
  },
];

const Index = () => {
  const featuredParams = new URLSearchParams({ page: "1", pageSize: "3", status: "ACTIVE" });
  const featuredQuery = useQuery({
    queryKey: ["featured-opportunities"],
    queryFn: () => opportunitiesApi.list(featuredParams),
    staleTime: 5 * 60 * 1000
  });
  const featuredOpps = featuredQuery.data?.items ?? [];

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden min-h-[80vh] flex items-center justify-center">
        <img src={HeroBg} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover object-center" />
        <div className="absolute inset-0" />

        <div className="relative container flex flex-col items-center text-center py-20 space-y-7 animate-fade-up">
          <Badge className="gradient-secondary text-secondary-foreground border-0 px-3 py-1 gap-1.5">
            <Sparkles className="h-3 w-3" /> Pakistan's #1 Youth Volunteer Platform
          </Badge>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-extrabold leading-[1.05] text-black max-w-4xl">
            Be the change <br />
            <span className="gradient-text">Pakistan needs.</span>
          </h1>

          <p className="text-lg md:text-xl text-black/80 max-w-2xl leading-relaxed">
            Join thousands of young Pakistanis serving their communities through verified NGOs.
            Find opportunities, build skills, earn certificates, and make real impact.
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Button asChild size="xl" variant="hero">
              <Link to="/signup">Start Volunteering <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild size="xl" className="bg-black/10 backdrop-blur text-black border border-black/30 hover:bg-black/20">
              <Link to="/signup-ngo">Register Your NGO</Link>
            </Button>
          </div>

          <div className="flex items-center gap-6 pt-2">
            <div className="flex -space-x-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={`h-10 w-10 rounded-full border-2 border-white/30 ${i === 0 ? "bg-primary" : i === 1 ? "bg-secondary" : i === 2 ? "bg-primary-glow" : "gradient-hero"}`} />
              ))}
            </div>
            <div className="text-sm text-left">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-warning text-warning" />)}
                <span className="font-bold ml-1 text-black">4.9</span>
              </div>
              <p className="text-black/60 text-xs">Trusted by 12,500+ youth</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 bg-card rounded-2xl shadow-elevated border border-border p-4 md:p-6">
          {stats.map((s) => (
            <div key={s.label} className="text-center p-3">
              <div className="h-10 w-10 mx-auto rounded-xl gradient-primary flex items-center justify-center mb-2 shadow-soft">
                <s.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="text-2xl md:text-3xl font-display font-extrabold gradient-text">{s.value}</div>
              <div className="text-xs md:text-sm text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="outline" className="mb-3 border-primary/30 text-primary">CATEGORIES</Badge>
          <h2 className="text-3xl md:text-4xl font-display font-extrabold">Causes that matter</h2>
          <p className="text-muted-foreground mt-3">Find opportunities aligned with what you care about most.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((c) => (
            <Link to="/opportunities" key={c.title} className="group">
              <Card className="border-border hover:border-primary hover:-translate-y-1 transition-all cursor-pointer h-full">
                <CardContent className="p-5 text-center space-y-3">
                  <div className={`h-12 w-12 mx-auto rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform`}>
                    <c.icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm">{c.title}</h3>
                    <p className="text-xs text-muted-foreground">{c.count} opportunities</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED OPPORTUNITIES */}
      <section className="bg-gradient-to-b from-primary-soft/30 to-background py-20">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="outline" className="mb-3 border-primary/30 text-primary">LIVE NOW</Badge>
              <h2 className="text-3xl md:text-4xl font-display font-extrabold">Featured opportunities</h2>
              <p className="text-muted-foreground mt-2">Hand-picked from verified NGOs across Pakistan.</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/opportunities">View all <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {featuredQuery.isLoading ? (
              [0, 1, 2].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="h-2 gradient-hero" />
                  <CardContent className="p-6 space-y-4">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))
            ) : featuredOpps.length > 0 ? (
              featuredOpps.map((o: any) => (
                <Card key={o.id} className="overflow-hidden hover:shadow-elevated hover:-translate-y-1 transition-all group">
                  <div className="h-2 gradient-hero" />
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge className="gradient-secondary text-secondary-foreground border-0">{o.type}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-secondary" /> Verified
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-lg leading-snug group-hover:text-primary transition-colors">
                      {o.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{o.ngo?.name ?? "Partner NGO"}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.city ?? o.locationType}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(o.applicationDeadline).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o._count?.applications ?? 0} applicants</span>
                    </div>
                    <Button asChild className="w-full" variant="hero">
                      <Link to="/signup">Apply Now</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-muted-foreground text-sm col-span-3 text-center py-8">No opportunities available right now. Check back soon!</p>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="outline" className="mb-3 border-primary/30 text-primary">HOW IT WORKS</Badge>
          <h2 className="text-3xl md:text-4xl font-display font-extrabold">Three steps to impact</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6 relative">
          {[
            { n: "01", title: "Sign Up Free", desc: "Create your verified profile in under 2 minutes." },
            { n: "02", title: "Browse & Apply", desc: "Filter by cause, location, and skills. Apply in one click." },
            { n: "03", title: "Volunteer & Earn", desc: "Make impact, log hours, earn certificates and recognition." },
          ].map((step, i) => (
            <Card key={step.n} className="relative border-border hover:shadow-elevated transition-all">
              <CardContent className="p-7 space-y-3">
                <div className="text-5xl font-display font-extrabold gradient-text opacity-90">{step.n}</div>
                <h3 className="font-display font-bold text-xl">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
                {i < 2 && (
                  <ArrowRight className="hidden md:block h-6 w-6 text-primary/30 absolute top-1/2 -right-3 -translate-y-1/2" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-muted/30 py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="outline" className="mb-3 border-primary/30 text-primary">SUCCESS STORIES</Badge>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold">Voices from our community</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <Card key={t.name} className="border-border hover:shadow-elevated transition-all">
                <CardContent className="p-6 space-y-4">
                  <Quote className="h-8 w-8 text-primary/30" />
                  <p className="text-foreground/90 leading-relaxed">"{t.text}"</p>
                  <div className="flex gap-0.5">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-warning text-warning" />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-border">
                    <div className="h-10 w-10 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <Card className="overflow-hidden border-0 shadow-elevated">
          <div className="gradient-hero relative p-10 md:p-16 text-center">
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)",
              backgroundSize: "30px 30px"
            }} />
            <div className="relative max-w-2xl mx-auto space-y-6">
              <TrendingUp className="h-12 w-12 mx-auto text-primary-foreground" />
              <h2 className="text-3xl md:text-5xl font-display font-extrabold text-primary-foreground">
                Ready to make your mark?
              </h2>
              <p className="text-primary-foreground/90 text-lg">
                Join 12,500+ young Pakistanis already changing their communities.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Button asChild size="xl" variant="heroOutline">
                  <Link to="/signup">Sign Up as Volunteer</Link>
                </Button>
                <Button asChild size="xl" className="bg-background text-primary hover:bg-background/90">
                  <Link to="/signup-ngo">Register Your NGO</Link>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
};

export default Index;
