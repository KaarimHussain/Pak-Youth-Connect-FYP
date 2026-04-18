import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";

const Contact = () => {
  const [sending, setSending] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      toast.success("Message sent! We'll get back to you within 24 hours.");
      setSending(false);
      (e.target as HTMLFormElement).reset();
    }, 800);
  };

  return (
    <div className="container py-12 md:py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <Badge variant="outline" className="mb-3 border-primary/30 text-primary">CONTACT US</Badge>
        <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-3">
          Let's <span className="gradient-text">talk</span>
        </h1>
        <p className="text-muted-foreground">Questions, partnerships, or feedback — we'd love to hear from you.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        <div className="space-y-4">
          {[
            { icon: Mail, title: "Email Us", value: "hello@pakyouth.pk", sub: "We reply within 24h" },
            { icon: Phone, title: "Call Us", value: "+92 300 1234567", sub: "Mon–Fri, 9am–6pm" },
            { icon: MapPin, title: "Visit Us", value: "Islamabad, Pakistan", sub: "F-7 Markaz, Office 12" },
            { icon: MessageSquare, title: "Live Chat", value: "Available now", sub: "Response under 2 min" },
          ].map((c) => (
            <Card key={c.title} className="hover:shadow-elevated hover:border-primary transition-all">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center shrink-0 shadow-soft">
                  <c.icon className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm">{c.title}</h3>
                  <p className="font-semibold mt-0.5">{c.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.sub}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="lg:col-span-2 shadow-elevated">
          <CardContent className="p-7 md:p-9">
            <h2 className="text-2xl font-display font-bold mb-1">Send us a message</h2>
            <p className="text-sm text-muted-foreground mb-6">Fill in the form and we'll respond as soon as possible.</p>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" required maxLength={100} placeholder="Your name" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required maxLength={255} placeholder="you@example.com" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" required maxLength={150} placeholder="How can we help?" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="msg">Message</Label>
                <Textarea id="msg" required maxLength={1000} rows={5} placeholder="Tell us more..." />
              </div>
              <Button type="submit" variant="hero" size="lg" className="w-full md:w-auto" disabled={sending}>
                {sending ? "Sending..." : <>Send Message <Send className="h-4 w-4" /></>}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Contact;
