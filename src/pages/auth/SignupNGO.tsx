import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowRight, ArrowLeft, CheckCircle2, Building2, Upload, Clock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const SignupNGO = () => {
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const next = (e: React.FormEvent) => { e.preventDefault(); setStep((s) => s + 1); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setDone(true);
    toast.success("Application submitted for admin review");
  };

  if (done) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-background to-secondary-soft/30 flex items-center justify-center p-4">
        <Card className="max-w-lg w-full shadow-elevated text-center">
          <CardContent className="p-10 space-y-5">
            <div className="h-20 w-20 mx-auto rounded-full gradient-secondary flex items-center justify-center shadow-green-glow animate-pulse-glow">
              <CheckCircle2 className="h-10 w-10 text-secondary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-extrabold mb-2">Application submitted!</h1>
              <p className="text-muted-foreground">Your registration has been sent to our admin team for review.</p>
            </div>
            <div className="bg-muted/50 rounded-xl p-4 text-sm space-y-2 text-left">
              <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /><span><strong>Status:</strong> Pending Verification</span></div>
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" /><span><strong>Estimated Review:</strong> 24–48 hours</span></div>
              <p className="text-xs text-muted-foreground pt-2">We'll send a confirmation email once your NGO is approved. You can then log in to post opportunities.</p>
            </div>
            <Button asChild variant="hero" size="lg" className="w-full">
              <Link to="/">Back to Home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-background to-secondary-soft/30 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Logo />
          <Link to="/login" className="text-sm text-muted-foreground hover:text-primary">
            Already registered? <span className="text-primary font-semibold">Login</span>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2 md:gap-3 mb-8">
          {["Organization", "Representative", "Review"].map((label, i) => {
            const s = i + 1;
            return (
              <div key={s} className="flex items-center gap-2 md:gap-3">
                <div className="flex flex-col items-center gap-1">
                  <div className={cn(
                    "h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm transition-all",
                    s <= step ? "gradient-primary text-primary-foreground shadow-soft" : "bg-muted text-muted-foreground"
                  )}>
                    {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
                  </div>
                  <span className={cn("text-[10px] md:text-xs font-medium", s <= step ? "text-primary" : "text-muted-foreground")}>{label}</span>
                </div>
                {s < 3 && <div className={cn("h-0.5 w-8 md:w-16 -mt-4", s < step ? "bg-primary" : "bg-muted")} />}
              </div>
            );
          })}
        </div>

        <Card className="shadow-elevated">
          <CardContent className="p-6 md:p-9">
            {step === 1 && (
              <form onSubmit={next} className="space-y-5 animate-fade-up">
                <div className="text-center mb-2">
                  <div className="h-14 w-14 mx-auto rounded-2xl gradient-primary flex items-center justify-center shadow-soft mb-3">
                    <Building2 className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <h1 className="text-2xl md:text-3xl font-display font-extrabold">Organization Details</h1>
                  <p className="text-muted-foreground text-sm mt-1">Step 1 of 3 — Tell us about your organization</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label>Organization Name</Label><Input required maxLength={150} /></div>
                  <div className="space-y-1.5">
                    <Label>Organization Type</Label>
                    <Select required>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ngo">NGO</SelectItem>
                        <SelectItem value="university">University</SelectItem>
                        <SelectItem value="trust">Trust</SelectItem>
                        <SelectItem value="non-profit">Non-Profit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Registration Number</Label><Input required maxLength={50} /></div>
                  <div className="space-y-1.5"><Label>Year Established</Label><Input required type="number" min="1900" max="2025" /></div>
                  <div className="space-y-1.5"><Label>Website</Label><Input type="url" maxLength={200} placeholder="https://" /></div>
                  <div className="space-y-1.5"><Label>Official Email</Label><Input required type="email" maxLength={150} /></div>
                  <div className="space-y-1.5"><Label>Contact Number</Label><Input required type="tel" maxLength={15} /></div>
                  <div className="space-y-1.5">
                    <Label>City</Label>
                    <Select required>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {["Karachi","Lahore","Islamabad","Rawalpindi","Faisalabad","Multan","Peshawar","Quetta"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5"><Label>Full Address</Label><Input required maxLength={250} /></div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Registration Certificate (PDF)</Label>
                    <label className="flex items-center justify-center gap-2 h-24 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary hover:bg-primary-soft/30 transition-all">
                      <Upload className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Click to upload PDF</span>
                      <input type="file" accept=".pdf" className="hidden" />
                    </label>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Organization Logo</Label>
                    <label className="flex items-center justify-center gap-2 h-24 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary hover:bg-primary-soft/30 transition-all">
                      <Upload className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Upload logo image</span>
                      <input type="file" accept="image/*" className="hidden" />
                    </label>
                  </div>
                </div>

                <Button type="submit" variant="hero" size="lg" className="w-full">Next: Representative Details <ArrowRight className="h-4 w-4" /></Button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={next} className="space-y-5 animate-fade-up">
                <div className="text-center mb-2">
                  <h1 className="text-2xl md:text-3xl font-display font-extrabold">Representative Details</h1>
                  <p className="text-muted-foreground text-sm mt-1">Step 2 of 3 — Authorized contact person</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5"><Label>Full Name</Label><Input required maxLength={100} /></div>
                  <div className="space-y-1.5">
                    <Label>Designation</Label>
                    <Select required>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="director">Director</SelectItem>
                        <SelectItem value="coordinator">Coordinator</SelectItem>
                        <SelectItem value="hr">HR Manager</SelectItem>
                        <SelectItem value="founder">Founder</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5"><Label>Official Email</Label><Input required type="email" maxLength={150} /></div>
                  <div className="space-y-1.5"><Label>Phone Number</Label><Input required type="tel" maxLength={15} /></div>
                  <div className="space-y-1.5 md:col-span-2"><Label>CNIC Number</Label><Input required maxLength={15} placeholder="XXXXX-XXXXXXX-X" /></div>
                  <div className="space-y-1.5"><Label>Create Password</Label><Input required type="password" minLength={8} /></div>
                  <div className="space-y-1.5"><Label>Confirm Password</Label><Input required type="password" minLength={8} /></div>
                </div>

                <div className="flex items-start gap-2 bg-primary-soft/50 rounded-xl p-4">
                  <Checkbox id="auth" required className="mt-0.5" />
                  <label htmlFor="auth" className="text-sm leading-relaxed cursor-pointer">
                    I confirm that I am authorized to register this organization and represent it on PAK YOUTH CONNECT.
                  </label>
                </div>

                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1"><ArrowLeft className="h-4 w-4" /> Back</Button>
                  <Button type="submit" variant="hero" className="flex-1">Review <ArrowRight className="h-4 w-4" /></Button>
                </div>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={submit} className="space-y-5 animate-fade-up">
                <div className="text-center mb-2">
                  <h1 className="text-2xl md:text-3xl font-display font-extrabold">Review & Submit</h1>
                  <p className="text-muted-foreground text-sm mt-1">Step 3 of 3 — Confirm your information</p>
                </div>

                <div className="space-y-3">
                  {[
                    { title: "Organization Info", items: ["Hope Foundation Pakistan", "NGO • Est. 2010", "Lahore, Pakistan"] },
                    { title: "Representative", items: ["Sample Representative", "Director • +92 3XX XXXXXXX"] },
                    { title: "Documents", items: ["✓ Registration Certificate", "✓ Organization Logo"] },
                  ].map((sec) => (
                    <div key={sec.title} className="bg-muted/40 rounded-xl p-4 border border-border">
                      <h3 className="font-display font-bold text-sm text-primary mb-2">{sec.title}</h3>
                      {sec.items.map((it, i) => <p key={i} className="text-sm text-foreground/80">{it}</p>)}
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-2 pt-2">
                  <Checkbox id="terms-ngo" required className="mt-1" />
                  <label htmlFor="terms-ngo" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                    I agree to the <Link to="#" className="text-primary font-semibold hover:underline">Terms & Conditions</Link> and confirm all information is accurate.
                  </label>
                </div>

                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(2)} className="flex-1"><ArrowLeft className="h-4 w-4" /> Back</Button>
                  <Button type="submit" variant="heroGreen" size="lg" className="flex-1">Submit for Approval <CheckCircle2 className="h-4 w-4" /></Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SignupNGO;
