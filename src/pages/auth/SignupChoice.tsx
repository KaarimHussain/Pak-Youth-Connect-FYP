import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { GraduationCap, Building2, ArrowRight, Check } from "lucide-react";

const SignupChoice = () => (
  <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-background to-secondary-soft/30 flex items-center justify-center p-4">
    <div className="max-w-4xl w-full">
      <div className="flex justify-center mb-8"><Logo size="lg" /></div>
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-3">Join PAK YOUTH CONNECT</h1>
        <p className="text-muted-foreground">Choose how you want to get started</p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <Card className="hover:shadow-elevated hover:-translate-y-1 transition-all cursor-pointer group border-2 hover:border-primary">
          <CardContent className="p-7 space-y-4">
            <div className="h-14 w-14 rounded-2xl gradient-primary flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform">
              <GraduationCap className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-extrabold">I'm a Student</h2>
              <p className="text-muted-foreground text-sm mt-1">Find volunteer opportunities and make impact</p>
            </div>
            <ul className="space-y-1.5 text-sm">
              {["Browse 1,800+ verified opportunities", "Earn certificates and recognition", "Build skills and your resume", "Free forever"].map((b) => (
                <li key={b} className="flex items-center gap-2"><Check className="h-4 w-4 text-secondary" /> {b}</li>
              ))}
            </ul>
            <Button asChild variant="hero" size="lg" className="w-full">
              <Link to="/signup">Sign up as Volunteer <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-elevated hover:-translate-y-1 transition-all cursor-pointer group border-2 hover:border-secondary">
          <CardContent className="p-7 space-y-4">
            <div className="h-14 w-14 rounded-2xl gradient-secondary flex items-center justify-center shadow-soft group-hover:scale-110 transition-transform">
              <Building2 className="h-7 w-7 text-secondary-foreground" />
            </div>
            <div>
              <h2 className="text-2xl font-display font-extrabold">I'm an NGO</h2>
              <p className="text-muted-foreground text-sm mt-1">Post opportunities and recruit volunteers</p>
            </div>
            <ul className="space-y-1.5 text-sm">
              {["Reach 12,500+ active volunteers", "Verified by our admin team", "Manage applicants in one place", "Track impact with analytics"].map((b) => (
                <li key={b} className="flex items-center gap-2"><Check className="h-4 w-4 text-secondary" /> {b}</li>
              ))}
            </ul>
            <Button asChild variant="heroGreen" size="lg" className="w-full">
              <Link to="/signup-ngo">Register your NGO <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <p className="text-center mt-6 text-sm text-muted-foreground">
        Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
      </p>
    </div>
  </div>
);

export default SignupChoice;
