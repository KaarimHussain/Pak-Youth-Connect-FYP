import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { Facebook, Instagram, Linkedin, Mail, Twitter } from "lucide-react";

export const PublicFooter = () => {
  return (
    <footer className="border-t border-border bg-muted/30 mt-20">
      <div className="container py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2 space-y-4">
          <Logo />
          <p className="text-sm text-muted-foreground max-w-sm">
            Connecting Pakistan's youth with meaningful volunteer opportunities. Empowering the next generation of changemakers.
          </p>
          <div className="flex gap-2">
            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
              <a key={i} href="#" className="h-9 w-9 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-display font-bold mb-3 text-sm">Platform</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/opportunities" className="hover:text-primary">Opportunities</Link></li>
            <li><Link to="/stories" className="hover:text-primary">Success Stories</Link></li>
            <li><Link to="/about" className="hover:text-primary">About Us</Link></li>
            <li><Link to="/help" className="hover:text-primary">Help Center</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-bold mb-3 text-sm">Get Involved</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/signup" className="hover:text-primary">Join as Volunteer</Link></li>
            <li><Link to="/signup-ngo" className="hover:text-primary">Register as NGO</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
            <li className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> hello@pakyouth.pk</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container py-5 text-xs text-muted-foreground flex flex-col md:flex-row gap-2 justify-between items-center">
          <p>© 2025 PAK YOUTH CONNECT. Empowering Pakistan's changemakers.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
