import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Logo } from "@/components/Logo";
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, Phone, MapPin, GraduationCap, Calendar } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { authApi } from "@/lib/api";

const SignupStudent = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [instituteName, setInstituteName] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authApi.registerStudent({
        fullName, email, password, passwordConfirmation, acceptedTerms,
        ...(dateOfBirth ? { dateOfBirth } : {}),
        ...(phone ? { phone } : {}),
        ...(address ? { address } : {}),
        ...(city ? { city } : {}),
        ...(instituteName ? { instituteName } : {})
      });
      toast.success(`Verification code sent to ${email}`);
      setStep(2);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create account");
    } finally {
      setSubmitting(false);
    }
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authApi.verifyStudentEmail(email, verificationCode);
      toast.success("Email verified. Please sign in.");
      navigate("/login");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-background to-secondary-soft/30 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Logo />
          <Link to="/login" className="text-sm text-muted-foreground hover:text-primary">Already have an account? <span className="text-primary font-semibold">Login</span></Link>
        </div>

        <div className="flex items-center justify-center gap-3 mb-8">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-3">
              <div className={cn("h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm transition-all", s <= step ? "gradient-primary text-primary-foreground shadow-soft" : "bg-muted text-muted-foreground")}>
                {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
              </div>
              {s < 2 && <div className={cn("h-0.5 w-16", s < step ? "bg-primary" : "bg-muted")} />}
            </div>
          ))}
        </div>

        <Card className="shadow-elevated">
          <CardContent className="p-7 md:p-9">
            {step === 1 && (
              <form onSubmit={sendCode} className="space-y-5">
                <h1 className="text-2xl font-display font-extrabold">Create Student Account</h1>
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <div className="relative">
                    <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Password</Label>
                    <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Confirm Password</Label>
                    <Input type="password" required value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} />
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-1">
                  <p className="text-sm font-semibold text-foreground">Profile Details <span className="text-muted-foreground font-normal">(optional)</span></p>
                  <p className="text-xs text-muted-foreground">Help NGOs learn more about you.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Date of Birth</Label>
                    <div className="relative">
                      <Calendar className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className="pl-9" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone Number</Label>
                    <div className="relative">
                      <Phone className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input type="tel" placeholder="+92 300 1234567" value={phone} onChange={(e) => setPhone(e.target.value)} className="pl-9" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>City</Label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input placeholder="e.g. Lahore" value={city} onChange={(e) => setCity(e.target.value)} className="pl-9" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Institute Name</Label>
                    <div className="relative">
                      <GraduationCap className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input placeholder="e.g. LUMS, NUST" value={instituteName} onChange={(e) => setInstituteName(e.target.value)} className="pl-9" />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Address</Label>
                  <div className="relative">
                    <MapPin className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
                    <Input placeholder="Street address" value={address} onChange={(e) => setAddress(e.target.value)} className="pl-9" />
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Checkbox checked={acceptedTerms} onCheckedChange={(v) => setAcceptedTerms(v === true)} className="mt-1" />
                  <span className="text-sm text-muted-foreground">I agree to Terms & Conditions and Privacy Policy.</span>
                </div>
                <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting || !acceptedTerms}>
                  {submitting ? "Submitting..." : "Send Verification Code"} <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={verifyCode} className="space-y-5">
                <h1 className="text-2xl font-display font-extrabold">Verify Email</h1>
                <p className="text-sm text-muted-foreground">Enter the 6-digit code sent to {email}.</p>
                <div className="space-y-1.5">
                  <Label>Verification Code</Label>
                  <Input required maxLength={6} value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} className="text-center tracking-[0.4em] font-bold text-lg" />
                </div>
                <div className="flex gap-3">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button type="submit" variant="hero" className="flex-1" disabled={submitting}>
                    {submitting ? "Verifying..." : "Verify & Continue"} <ArrowRight className="h-4 w-4" />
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
