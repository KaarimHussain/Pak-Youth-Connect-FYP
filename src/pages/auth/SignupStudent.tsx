import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const interests = ["Education", "Healthcare", "Environment", "Community", "Literacy", "Disaster Relief", "Animal Welfare", "Tech for Good"];

const SignupStudent = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const navigate = useNavigate();

  const toggleInterest = (i: string) => {
    setSelectedInterests((p) => p.includes(i) ? p.filter((x) => x !== i) : [...p, i]);
  };

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Verification code sent to ${email}`);
    setStep(2);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Account created! Welcome to PAK YOUTH CONNECT.");
    setTimeout(() => navigate("/dashboard"), 600);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-background to-secondary-soft/30 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Logo />
          <Link to="/login" className="text-sm text-muted-foreground hover:text-primary">Already have an account? <span className="text-primary font-semibold">Login</span></Link>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-3 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-3">
              <div className={cn(
                "h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm transition-all",
                s <= step ? "gradient-primary text-primary-foreground shadow-soft" : "bg-muted text-muted-foreground"
              )}>
                {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
              </div>
              {s < 2 && <div className={cn("h-0.5 w-16", s < step ? "bg-primary" : "bg-muted")} />}
            </div>
          ))}
        </div>

        <Card className="shadow-elevated">
          <CardContent className="p-7 md:p-9">
            {step === 1 && (
              <form onSubmit={sendCode} className="space-y-6 animate-fade-up">
                <div className="text-center space-y-2 mb-2">
                  <div className="h-14 w-14 mx-auto rounded-2xl gradient-primary flex items-center justify-center shadow-soft">
                    <GraduationCap className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <h1 className="text-3xl font-display font-extrabold">Join as a Volunteer</h1>
                  <p className="text-muted-foreground text-sm">Step 1 of 2 — Verify your email</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <div className="relative">
                    <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9" />
                  </div>
                  <p className="text-xs text-muted-foreground">We'll send a verification code to this email.</p>
                </div>
                <Button type="submit" variant="hero" size="lg" className="w-full">
                  Send Verification Code <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={submit} className="space-y-5 animate-fade-up">
                <div className="space-y-2 mb-2">
                  <h1 className="text-2xl font-display font-extrabold">Complete your profile</h1>
                  <p className="text-muted-foreground text-sm">Step 2 of 2 — A few details about you</p>
                </div>

                <div className="space-y-1.5">
                  <Label>Verification Code</Label>
                  <Input required maxLength={6} placeholder="6-digit code" className="text-center tracking-[0.4em] font-bold text-lg" />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Password</Label>
                    <Input type="password" required minLength={8} placeholder="••••••••" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Confirm Password</Label>
                    <Input type="password" required minLength={8} placeholder="••••••••" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label>First Name</Label><Input required maxLength={50} /></div>
                  <div className="space-y-1.5"><Label>Last Name</Label><Input required maxLength={50} /></div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Education Level</Label>
                    <Select required>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="matric">Matric</SelectItem>
                        <SelectItem value="alevel">A-Level / Intermediate</SelectItem>
                        <SelectItem value="bachelors">Bachelors</SelectItem>
                        <SelectItem value="masters">Masters</SelectItem>
                        <SelectItem value="phd">PhD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Institution</Label><Input required maxLength={100} placeholder="University / College" /></div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label>Contact Number</Label><Input required type="tel" maxLength={15} placeholder="03XX XXXXXXX" /></div>
                  <div className="space-y-1.5">
                    <Label>Age Group</Label>
                    <Select required>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="16-18">16–18</SelectItem>
                        <SelectItem value="20-24">20–24</SelectItem>
                        <SelectItem value="25+">25+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5"><Label>Home Address</Label><Input required maxLength={200} placeholder="City, area, street..." /></div>

                <div className="space-y-2">
                  <Label>Volunteer Interests <span className="text-xs text-muted-foreground font-normal">(select all that apply)</span></Label>
                  <div className="flex flex-wrap gap-2">
                    {interests.map((i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleInterest(i)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all",
                          selectedInterests.includes(i)
                            ? "gradient-primary text-primary-foreground border-transparent shadow-soft"
                            : "border-border text-foreground/70 hover:border-primary hover:text-primary"
                        )}
                      >
                        {i}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-2 pt-2">
                  <Checkbox id="terms" required className="mt-1" />
                  <label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                    I agree to the <Link to="#" className="text-primary font-semibold hover:underline">Terms & Conditions</Link> and <Link to="#" className="text-primary font-semibold hover:underline">Privacy Policy</Link>.
                  </label>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button type="submit" variant="hero" size="lg" className="flex-1">
                    Create Account <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SignupStudent;
