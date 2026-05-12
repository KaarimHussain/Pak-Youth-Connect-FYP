import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { Mail, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "@/lib/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to process request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex relative gradient-hero p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="relative"><Logo variant="white" /></div>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12 bg-background">
        <Card className="w-full max-w-md border-0 shadow-none lg:shadow-elevated">
          <CardContent className="p-0 lg:p-8 space-y-6">
            <div className="lg:hidden mb-2"><Logo /></div>

            {sent ? (
              <div className="text-center space-y-4 py-6">
                <div className="h-16 w-16 mx-auto rounded-full gradient-secondary flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-secondary-foreground" />
                </div>
                <h1 className="text-2xl font-display font-extrabold">Check your email</h1>
                <p className="text-muted-foreground text-sm">
                  If an account exists for <span className="font-semibold text-foreground">{email}</span>, we've sent a password reset link. Check your inbox.
                </p>
                <Button asChild variant="hero" className="w-full">
                  <Link to="/reset-password">Enter Reset Token <ArrowRight className="h-4 w-4" /></Link>
                </Button>
                <p className="text-sm text-muted-foreground">
                  <Link to="/login" className="text-primary hover:underline">Back to Sign In</Link>
                </p>
              </div>
            ) : (
              <>
                <div>
                  <h1 className="text-3xl font-display font-extrabold">Forgot password?</h1>
                  <p className="text-muted-foreground text-sm mt-1">Enter your email and we'll send a reset link.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>Email Address</Label>
                    <div className="relative">
                      <Mail className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9" />
                    </div>
                  </div>
                  <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
                    {submitting ? "Sending..." : "Send Reset Link"} <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
                <div className="text-center text-sm text-muted-foreground">
                  Remember your password?{" "}
                  <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
