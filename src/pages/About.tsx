import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, Eye, Heart, Users, Award, Lightbulb } from "lucide-react";

const About = () => (
  <div className="container py-12 md:py-20">
    <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-up">
      <Badge variant="outline" className="mb-4 border-primary/30 text-primary">ABOUT US</Badge>
      <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-5">
        Empowering Pakistan's <span className="gradient-text">next generation</span>
      </h1>
      <p className="text-lg text-muted-foreground leading-relaxed">
        PAK YOUTH CONNECT bridges the gap between passionate young Pakistanis and trusted organizations creating real change. We believe every student has the power to transform their community.
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-5 mb-20">
      {[
        { icon: Target, title: "Our Mission", text: "To connect 1 million Pakistani youth with meaningful volunteer work by 2030." },
        { icon: Eye, title: "Our Vision", text: "A Pakistan where every young person actively shapes their community's future." },
        { icon: Heart, title: "Our Values", text: "Integrity, impact, inclusivity, and unwavering belief in youth potential." },
      ].map((b) => (
        <Card key={b.title} className="hover:shadow-elevated transition-all">
          <CardContent className="p-7 space-y-3">
            <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center shadow-soft">
              <b.icon className="h-6 w-6 text-primary-foreground" />
            </div>
            <h3 className="font-display font-bold text-xl">{b.title}</h3>
            <p className="text-muted-foreground">{b.text}</p>
          </CardContent>
        </Card>
      ))}
    </div>

    <div className="bg-muted/40 rounded-3xl p-8 md:p-14 mb-16">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <Badge variant="outline" className="mb-3 border-primary/30 text-primary">OUR STORY</Badge>
          <h2 className="text-3xl md:text-4xl font-display font-extrabold mb-4">Built by youth, for youth</h2>
          <p className="text-muted-foreground mb-3 leading-relaxed">
            Founded in 2024 by a team of university students who saw the gap between eager volunteers and overwhelmed NGOs. We built PAK YOUTH CONNECT to be the trust layer Pakistan's volunteer ecosystem needed.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Today, we partner with 320+ verified NGOs and serve 12,500+ active volunteers across all major cities of Pakistan.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Users, label: "Volunteers", value: "12.5K+" },
            { icon: Award, label: "Hours Served", value: "85K+" },
            { icon: Heart, label: "NGO Partners", value: "320+" },
            { icon: Lightbulb, label: "Cities", value: "25+" },
          ].map((s) => (
            <Card key={s.label} className="bg-background">
              <CardContent className="p-5 text-center">
                <s.icon className="h-7 w-7 mx-auto text-primary mb-2" />
                <div className="text-2xl font-display font-extrabold gradient-text">{s.value}</div>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>

    <div>
      <h2 className="text-3xl font-display font-extrabold text-center mb-10">Meet the team</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {[
          { name: "Arham Ahmed", role: "Founder" },
          { name: "Areej Fatima", role: "Technical Head" },
          { name: "Ashna Shoaib", role: "Communication Head" },
          { name: "Uzair Adnan", role: "Marketing Head" },
        ].map((m) => (
          <Card key={m.name} className="text-center hover:shadow-elevated transition-all">
            <CardContent className="p-6">
              <div className="h-20 w-20 mx-auto rounded-full gradient-hero mb-3 flex items-center justify-center text-primary-foreground text-2xl font-bold">
                {m.name.charAt(0)}
              </div>
              <h4 className="font-display font-bold">{m.name}</h4>
              <p className="text-sm text-muted-foreground">{m.role}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </div>
);

export default About;
