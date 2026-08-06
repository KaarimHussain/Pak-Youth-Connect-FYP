import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/Logo";
import { ArrowRight, CheckCircle2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { ngoApi } from "@/lib/api";

const SignupNGO = () => {
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    organizationName: "",
    registrationNumber: "",
    missionStatement: "",
    officialWebsite: "",
    contactEmail: "",
    contactPhone: "",
    adminFullName: "",
    adminEmail: "",
    adminPassword: "",
    adminPasswordConfirmation: ""
  });

  const missionLen = form.missionStatement.trim().length;
  const missionError =
    missionLen > 0 && missionLen < 20
      ? `Please write at least ${20 - missionLen} more character${20 - missionLen === 1 ? "" : "s"} (minimum 20)`
      : null;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (missionLen < 20) {
      toast.error("Mission statement must be at least 20 characters long");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        organizationName: form.organizationName.trim(),
        registrationNumber: form.registrationNumber.trim(),
        missionStatement: form.missionStatement.trim(),
        contactEmail: form.contactEmail.trim(),
        adminFullName: form.adminFullName.trim(),
        adminEmail: form.adminEmail.trim(),
        adminPassword: form.adminPassword,
        adminPasswordConfirmation: form.adminPasswordConfirmation,
        acceptedTerms: true,
        ...(form.officialWebsite.trim() ? { officialWebsite: form.officialWebsite.trim() } : {}),
        ...(form.contactPhone.trim() ? { contactPhone: form.contactPhone.trim() } : {}),
        documents: [
          {
            type: "REGISTRATION_CERTIFICATE",
            fileName: "registration-certificate.pdf",
            mimeType: "application/pdf",
            fileSizeBytes: 1024,
            storageKey: "mock/registration-certificate.pdf",
            secureUrl: "https://example.com/registration-certificate.pdf"
          },
          {
            type: "ORGANIZATION_PROFILE",
            fileName: "organization-profile.pdf",
            mimeType: "application/pdf",
            fileSizeBytes: 1024,
            storageKey: "mock/organization-profile.pdf",
            secureUrl: "https://example.com/organization-profile.pdf"
          }
        ]
      };

      await ngoApi.register({
        ...payload
      });
      toast.success("Application submitted for admin review");
      setDone(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to submit NGO registration");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-soft/40 via-background to-secondary-soft/30 flex items-center justify-center p-4">
        <Card className="max-w-lg w-full shadow-elevated text-center">
          <CardContent className="p-10 space-y-5">
            <div className="h-20 w-20 mx-auto rounded-full gradient-secondary flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-secondary-foreground" />
            </div>
            <h1 className="text-3xl font-display font-extrabold">Application submitted!</h1>
            <p className="text-muted-foreground">Your NGO is now pending verification by admin.</p>
            <Button asChild variant="hero" size="lg" className="w-full"><Link to="/">Back to Home</Link></Button>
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
          <Link to="/login" className="text-sm text-muted-foreground hover:text-primary">Already registered? <span className="text-primary font-semibold">Login</span></Link>
        </div>

        <Card className="shadow-elevated">
          <CardContent className="p-6 md:p-9">
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="text-center mb-2">
                <div className="h-14 w-14 mx-auto rounded-2xl gradient-primary flex items-center justify-center shadow-soft mb-3">
                  <Building2 className="h-7 w-7 text-primary-foreground" />
                </div>
                <h1 className="text-2xl md:text-3xl font-display font-extrabold">NGO Registration</h1>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5"><Label>Organization Name</Label><Input required value={form.organizationName} onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Registration Number</Label><Input required value={form.registrationNumber} onChange={(e) => setForm((p) => ({ ...p, registrationNumber: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Official Website</Label><Input type="url" value={form.officialWebsite} onChange={(e) => setForm((p) => ({ ...p, officialWebsite: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Contact Email</Label><Input required type="email" value={form.contactEmail} onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Contact Phone</Label><Input value={form.contactPhone} onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Admin Full Name</Label><Input required value={form.adminFullName} onChange={(e) => setForm((p) => ({ ...p, adminFullName: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Admin Email</Label><Input required type="email" value={form.adminEmail} onChange={(e) => setForm((p) => ({ ...p, adminEmail: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Password</Label><Input required type="password" value={form.adminPassword} onChange={(e) => setForm((p) => ({ ...p, adminPassword: e.target.value }))} /></div>
                <div className="space-y-1.5"><Label>Confirm Password</Label><Input required type="password" value={form.adminPasswordConfirmation} onChange={(e) => setForm((p) => ({ ...p, adminPasswordConfirmation: e.target.value }))} /></div>
              </div>
              <div className="space-y-1.5">
                <Label>Mission Statement</Label>
                <Textarea
                  required
                  rows={4}
                  placeholder="Describe your organization's mission and the communities you serve (min. 20 characters)…"
                  value={form.missionStatement}
                  onChange={(e) => setForm((p) => ({ ...p, missionStatement: e.target.value }))}
                  className={missionError ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                <div className="flex items-start justify-between gap-2">
                  {missionError ? (
                    <p className="text-xs text-destructive">{missionError}</p>
                  ) : (
                    <span />
                  )}
                  <p className={`text-xs ml-auto shrink-0 ${missionLen > 2000 ? "text-destructive" : "text-muted-foreground"}`}>
                    {missionLen} / 2000
                  </p>
                </div>
              </div>

              <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit for Approval"} <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SignupNGO;
