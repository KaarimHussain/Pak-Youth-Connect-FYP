import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BookOpen, MessageCircle, FileText, Video, Mail, ArrowRight } from "lucide-react";

const faqs = [
  { q: "How do I sign up as a volunteer?", a: "Click 'Sign Up' in the top menu, enter your email, verify with the code we send, then complete your profile in under 2 minutes." },
  { q: "Is PAK YOUTH CONNECT free for volunteers?", a: "Yes! 100% free for all volunteers. We're funded through NGO subscriptions and grants." },
  { q: "How are NGOs verified?", a: "Every NGO submits registration documents which our admin team reviews within 24-48 hours. Only verified organizations can post opportunities." },
  { q: "Can I get a volunteer certificate?", a: "Absolutely. After completing 10+ hours, you can request a digital certificate signed by both PAK YOUTH CONNECT and the partner NGO." },
  { q: "What age groups can volunteer?", a: "Volunteers must be 16 or older. We have age-appropriate opportunities for 16-18, 20-24, and 25+ age groups." },
  { q: "How do I report inappropriate content?", a: "Use the 'Report' button on any opportunity or contact us directly at hello@pakyouth.pk. We respond within 4 hours." },
  { q: "Can my university partner with you?", a: "Yes — universities can register as institutional partners and integrate volunteer hours into student records. Contact our partnerships team." },
  { q: "How do I cancel an application?", a: "Open the opportunity in your dashboard, click 'My Applications', and select 'Withdraw'. Please cancel at least 48 hours before the event." },
];

const Help = () => (
  <div className="container py-12 md:py-16">
    <div className="text-center max-w-2xl mx-auto mb-12">
      <Badge variant="outline" className="mb-3 border-primary/30 text-primary">HELP CENTER</Badge>
      <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-3">
        How can we <span className="gradient-text">help?</span>
      </h1>
      <p className="text-muted-foreground">Find answers, guides, and support for everything PAK YOUTH CONNECT.</p>
    </div>

    <div className="grid md:grid-cols-4 gap-4 mb-12 max-w-5xl mx-auto">
      {[
        { icon: BookOpen, title: "Getting Started", desc: "New here? Start with the basics" },
        { icon: Video, title: "Video Tutorials", desc: "Watch step-by-step guides" },
        { icon: FileText, title: "User Guides", desc: "Detailed documentation" },
        { icon: MessageCircle, title: "Contact Support", desc: "Talk to our team" },
      ].map((c) => (
        <Card key={c.title} className="hover:shadow-elevated hover:-translate-y-1 transition-all cursor-pointer group">
          <CardContent className="p-5 text-center space-y-2">
            <div className="h-11 w-11 mx-auto rounded-xl gradient-primary flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform">
              <c.icon className="h-5 w-5 text-primary-foreground" />
            </div>
            <h3 className="font-display font-bold text-sm">{c.title}</h3>
            <p className="text-xs text-muted-foreground">{c.desc}</p>
          </CardContent>
        </Card>
      ))}
    </div>

    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-display font-extrabold mb-5 text-center">Frequently asked questions</h2>
      <Accordion type="single" collapsible className="space-y-2">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="bg-card border border-border rounded-xl px-5 data-[state=open]:border-primary data-[state=open]:shadow-soft">
            <AccordionTrigger className="font-display font-semibold hover:no-underline text-left">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Card className="mt-10 gradient-hero border-0 overflow-hidden">
        <CardContent className="p-7 text-center text-primary-foreground space-y-3">
          <Mail className="h-10 w-10 mx-auto" />
          <h3 className="font-display font-extrabold text-2xl">Still need help?</h3>
          <p className="text-primary-foreground/90">Our support team responds within 24 hours.</p>
          <Button asChild size="lg" className="bg-background text-primary hover:bg-background/90">
            <Link to="/contact">Contact Support <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default Help;
