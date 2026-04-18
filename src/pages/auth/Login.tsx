import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const Login = () => {
  const [show, setShow] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent, role: "student" | "ngo" | "admin") => {
    e.preventDefault();
    toast.success(`Welcome back!`);
    setTimeout(() => {
      if (role === "student") navigate("/dashboard");
      else if (role === "ngo") navigate("/ngo");
      else navigate("/admin");
    }, 400);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: brand panel */}
      <div className="hidden lg:flex relative gradient-hero p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)",
          backgroundSize: "30px 30px"
        }} />
        <div className="relative">
          <Logo variant="white" />
        </div>
        <div className="relative space-y-4 text-primary-foreground">
          <h2 className="text-4xl font-display font-extrabold leading-tight">
            Welcome back,<br />changemaker.
          </h2>
          <p className="text-primary-foreground/90 max-w-md">
            Continue your journey of impact. Your next opportunity to make Pakistan better is one click away.
          </p>
          <div className="flex gap-6 pt-4">
            <div>
              <div className="text-3xl font-display font-extrabold">12.5K+</div>
              <div className="text-sm text-primary-foreground/80">Volunteers</div>
            </div>
            <div>
              <div className="text-3xl font-display font-extrabold">320+</div>
              <div className="text-sm text-primary-foreground/80">NGOs</div>
            </div>
            <div>
              <div className="text-3xl font-display font-extrabold">85K+</div>
              <div className="text-sm text-primary-foreground/80">Hours</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center p-6 lg:p-12 bg-background">
        <Card className="w-full max-w-md border-0 shadow-none lg:shadow-elevated">
          <CardContent className="p-0 lg:p-8 space-y-6">
            <div className="lg:hidden mb-2"><Logo /></div>
            <div>
              <h1 className="text-3xl font-display font-extrabold">Sign in</h1>
              <p className="text-muted-foreground text-sm mt-1">Choose your account type to continue</p>
            </div>

            <Tabs defaultValue="student">
              <TabsList className="grid grid-cols-3 w-full">
                <TabsTrigger value="student">Student</TabsTrigger>
                <TabsTrigger value="ngo">NGO</TabsTrigger>
                <TabsTrigger value="admin">Admin</TabsTrigger>
              </TabsList>

              {(["student", "ngo", "admin"] as const).map((role) => (
                <TabsContent key={role} value={role} className="mt-5">
                  <form onSubmit={(e) => handleLogin(e, role)} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Email</Label>
                      <Input type="email" required placeholder={
                        role === "admin" ? "admin@pakyouth.pk" : role === "ngo" ? "contact@ngo.org" : "you@example.com"
                      } />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label>Password</Label>
                        <Link to="#" className="text-xs text-primary hover:underline">Forgot?</Link>
                      </div>
                      <div className="relative">
                        <Input type={show ? "text" : "password"} required placeholder="••••••••" />
                        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <Button type="submit" variant="hero" size="lg" className="w-full">
                      Sign In <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                </TabsContent>
              ))}
            </Tabs>

            <div className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary font-semibold hover:underline">Sign up as Volunteer</Link>
              {" or "}
              <Link to="/signup-ngo" className="text-primary font-semibold hover:underline">NGO</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
