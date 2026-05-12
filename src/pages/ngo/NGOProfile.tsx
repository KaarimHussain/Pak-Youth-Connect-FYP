import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Building2, Mail, Phone, Globe, FileText,
  Users, Briefcase, CheckCircle2, Clock,
  Edit3, X, Save, ShieldCheck, ShieldAlert
} from "lucide-react";
import { ngoApi } from "@/lib/api";
import { toast } from "sonner";

const StatCard = ({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) => (
  <Card>
    <CardContent className="p-5 flex items-center gap-4">
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div>
        <p className="text-2xl font-display font-extrabold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </CardContent>
  </Card>
);

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  APPROVED: { label: "Verified NGO", color: "bg-green-500/10 text-green-700 border-green-200", icon: ShieldCheck },
  PENDING: { label: "Verification Pending", color: "bg-amber-500/10 text-amber-700 border-amber-200", icon: Clock },
  REJECTED: { label: "Verification Rejected", color: "bg-red-500/10 text-red-700 border-red-200", icon: ShieldAlert },
  RESUBMISSION_REQUIRED: { label: "Resubmission Required", color: "bg-orange-500/10 text-orange-700 border-orange-200", icon: ShieldAlert }
};

const NGOProfile = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["ngo-profile"],
    queryFn: () => ngoApi.getProfile()
  });

  const ngo = profileQuery.data?.ngo;
  const user = profileQuery.data?.user;
  const stats = profileQuery.data?.stats;

  const [form, setForm] = useState({
    adminFullName: "",
    missionStatement: "",
    officialWebsite: "",
    contactPhone: ""
  });

  useEffect(() => {
    if (ngo && user) {
      setForm({
        adminFullName: user.fullName ?? "",
        missionStatement: ngo.missionStatement ?? "",
        officialWebsite: ngo.officialWebsite ?? "",
        contactPhone: ngo.contactPhone ?? ""
      });
    }
  }, [ngo, user]);

  const saveMutation = useMutation({
    mutationFn: () => ngoApi.updateProfile({
      adminFullName: form.adminFullName || undefined,
      missionStatement: form.missionStatement || undefined,
      officialWebsite: form.officialWebsite || undefined,
      contactPhone: form.contactPhone || null
    }),
    onSuccess: () => {
      toast.success("Profile updated successfully");
      setEditing(false);
      void queryClient.invalidateQueries({ queryKey: ["ngo-profile"] });
      void queryClient.invalidateQueries({ queryKey: ["ngo-summary"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to save profile")
  });

  const cancelEdit = () => {
    if (ngo && user) {
      setForm({
        adminFullName: user.fullName ?? "",
        missionStatement: ngo.missionStatement ?? "",
        officialWebsite: ngo.officialWebsite ?? "",
        contactPhone: ngo.contactPhone ?? ""
      });
    }
    setEditing(false);
  };

  const verStatus = statusConfig[ngo?.status ?? "PENDING"] ?? statusConfig.PENDING;
  const StatusIcon = verStatus.icon;
  const initials = (ngo?.name ?? "N").split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-extrabold">NGO Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your organisation's public information.</p>
        </div>
        {!editing ? (
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Edit3 className="h-4 w-4" /> Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={cancelEdit} disabled={saveMutation.isPending}>
              <X className="h-4 w-4" /> Cancel
            </Button>
            <Button variant="hero" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
              <Save className="h-4 w-4" /> {saveMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      {/* Banner + identity */}
      <Card className="overflow-hidden">
        <div className="h-24 gradient-hero relative">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)",
              backgroundSize: "25px 25px",
            }}
          />
        </div>
        <CardContent className="p-6 relative z-10 bg-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="h-20 w-20 rounded-2xl gradient-hero border-4 border-background flex items-center justify-center text-primary-foreground text-2xl font-extrabold shadow-elevated shrink-0">
              {initials}
            </div>
            <div className="flex-1 pt-10 sm:pt-0 sm:pb-1">
              <h2 className="text-xl font-display font-extrabold">{ngo?.name ?? "Your NGO"}</h2>
              <p className="text-sm text-muted-foreground">Reg. No: {ngo?.registrationNumber ?? "—"}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant="outline" className={`border ${verStatus.color} gap-1`}>
                  <StatusIcon className="h-3 w-3" /> {verStatus.label}
                </Badge>
                <Badge variant="outline" className="gap-1">
                  <Users className="h-3 w-3" /> Admin: {user?.fullName ?? "—"}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Briefcase} label="Total Opportunities" value={stats?.totalOpportunities ?? 0} color="gradient-primary" />
        <StatCard icon={CheckCircle2} label="Active Now" value={stats?.activeOpportunities ?? 0} color="bg-green-500" />
        <StatCard icon={Users} label="Total Applicants" value={stats?.totalApplicants ?? 0} color="bg-violet-500" />
        <StatCard icon={CheckCircle2} label="Volunteers Accepted" value={stats?.totalAccepted ?? 0} color="bg-amber-500" />
      </div>

      {/* Organisation Info */}
      <Card>
        <CardContent className="p-7 space-y-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <h3 className="font-display font-bold text-lg">Organisation Information</h3>
          </div>
          <Separator />

          <div className="grid md:grid-cols-2 gap-5">
            {/* NGO Name — read-only */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Building2 className="h-3.5 w-3.5" /> Organisation Name
              </Label>
              <p className="text-sm font-medium py-2">{ngo?.name ?? "—"}</p>
            </div>

            {/* Registration No — read-only */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <FileText className="h-3.5 w-3.5" /> Registration Number
              </Label>
              <p className="text-sm font-medium py-2">{ngo?.registrationNumber ?? "—"}</p>
            </div>

            {/* Contact Email — read-only */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Mail className="h-3.5 w-3.5" /> Contact Email
              </Label>
              <p className="text-sm font-medium py-2">{ngo?.contactEmail || <span className="text-muted-foreground italic">Not set</span>}</p>
            </div>

            {/* Contact Phone */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Phone className="h-3.5 w-3.5" /> Contact Phone
              </Label>
              {editing ? (
                <Input type="tel" value={form.contactPhone} onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))} placeholder="+92 300 1234567" />
              ) : (
                <p className="text-sm font-medium py-2">{ngo?.contactPhone || <span className="text-muted-foreground italic">Not set</span>}</p>
              )}
            </div>

            {/* Website */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Globe className="h-3.5 w-3.5" /> Official Website
              </Label>
              {editing ? (
                <Input type="url" value={form.officialWebsite} onChange={(e) => setForm((p) => ({ ...p, officialWebsite: e.target.value }))} placeholder="https://www.yourngo.org" />
              ) : (
                <p className="text-sm font-medium py-2">
                  {ngo?.officialWebsite
                    ? <a href={ngo.officialWebsite} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{ngo.officialWebsite}</a>
                    : <span className="text-muted-foreground italic">Not set</span>}
                </p>
              )}
            </div>

            {/* Mission Statement */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <FileText className="h-3.5 w-3.5" /> Mission Statement
              </Label>
              {editing ? (
                <Textarea rows={4} value={form.missionStatement} onChange={(e) => setForm((p) => ({ ...p, missionStatement: e.target.value }))} placeholder="Describe your NGO's mission and goals..." />
              ) : (
                <p className="text-sm font-medium py-2 leading-relaxed whitespace-pre-wrap">{ngo?.missionStatement || <span className="text-muted-foreground italic">Not set</span>}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admin Account */}
      <Card>
        <CardContent className="p-7 space-y-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <h3 className="font-display font-bold text-lg">Admin Account</h3>
          </div>
          <Separator />

          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Users className="h-3.5 w-3.5" /> Full Name
              </Label>
              {editing ? (
                <Input value={form.adminFullName} onChange={(e) => setForm((p) => ({ ...p, adminFullName: e.target.value }))} />
              ) : (
                <p className="text-sm font-medium py-2">{user?.fullName || <span className="text-muted-foreground italic">Not set</span>}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </Label>
              <p className="text-sm font-medium py-2 text-muted-foreground">{user?.email ?? "—"}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NGOProfile;
