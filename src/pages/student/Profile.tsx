import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  Award,
  FileText,
  Clock,
  CheckCircle2,
  Edit3,
  X,
  Save,
  Plus,
  Sparkles,
} from "lucide-react";
import { studentApi } from "@/lib/api";
import { toast } from "sonner";

const StatCard = ({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: string | number;
  color: string;
}) => (
  <Card>
    <CardContent className="p-5 flex items-center gap-4">
      <div
        className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}
      >
        <Icon className="h-5 w-5 text-primary-foreground" />
      </div>
      <div>
        <p className="text-2xl font-display font-extrabold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </CardContent>
  </Card>
);

const Profile = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const skillInputRef = useRef<HTMLInputElement>(null);

  const profileQuery = useQuery({
    queryKey: ["student-profile"],
    queryFn: () => studentApi.getProfile(),
  });

  const u = profileQuery.data?.user;
  const stats = profileQuery.data?.stats;

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    instituteName: "",
    dateOfBirth: "",
    skills: [] as string[],
  });

  useEffect(() => {
    if (u) {
      setForm({
        fullName: u.fullName ?? "",
        phone: u.phone ?? "",
        address: u.address ?? "",
        city: u.city ?? "",
        instituteName: u.instituteName ?? "",
        dateOfBirth: u.dateOfBirth
          ? new Date(u.dateOfBirth).toISOString().split("T")[0]
          : "",
        skills: u.skills ?? [],
      });
    }
  }, [u]);

  const saveMutation = useMutation({
    mutationFn: () =>
      studentApi.updateProfile({
        fullName: form.fullName,
        phone: form.phone || null,
        address: form.address || null,
        city: form.city || null,
        instituteName: form.instituteName || null,
        dateOfBirth: form.dateOfBirth || null,
        skills: form.skills,
      }),
    onSuccess: () => {
      toast.success("Profile saved successfully");
      setEditing(false);
      void queryClient.invalidateQueries({ queryKey: ["student-profile"] });
    },
    onError: (error) =>
      toast.error(
        error instanceof Error ? error.message : "Failed to save profile",
      ),
  });

  const cancelEdit = () => {
    if (u) {
      setForm({
        fullName: u.fullName ?? "",
        phone: u.phone ?? "",
        address: u.address ?? "",
        city: u.city ?? "",
        instituteName: u.instituteName ?? "",
        dateOfBirth: u.dateOfBirth
          ? new Date(u.dateOfBirth).toISOString().split("T")[0]
          : "",
        skills: u.skills ?? [],
      });
    }
    setEditing(false);
  };

  const initials = (u?.fullName ?? "V")
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-extrabold">My Profile</h1>
          <p className="text-muted-foreground mt-1">
            Manage your personal information and track your impact.
          </p>
        </div>
        {!editing ? (
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Edit3 className="h-4 w-4" /> Edit Profile
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={cancelEdit}
              disabled={saveMutation.isPending}
            >
              <X className="h-4 w-4" /> Cancel
            </Button>
            <Button
              variant="hero"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
            >
              <Save className="h-4 w-4" />{" "}
              {saveMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      {/* Avatar + Summary */}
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
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="h-20 w-20 rounded-2xl gradient-hero border-4 border-background flex items-center justify-center text-primary-foreground text-2xl font-extrabold shadow-elevated shrink-0">
              {initials}
            </div>
            <div className="flex-1 pb-1">
              <h2 className="text-xl font-display font-extrabold">
                {u?.fullName ?? "Loading..."}
              </h2>
              <p className="text-sm text-muted-foreground">{u?.email}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge className="gradient-primary text-primary-foreground border-0">
                  <CheckCircle2 className="h-3 w-3" /> Verified Student
                </Badge>
                {u?.instituteName && (
                  <Badge variant="outline">
                    <GraduationCap className="h-3 w-3" /> {u.instituteName}
                  </Badge>
                )}
                {u?.city && (
                  <Badge variant="outline">
                    <MapPin className="h-3 w-3" /> {u.city}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Clock}
          label="Hours Served"
          value={stats?.totalVolunteerHours ?? 0}
          color="gradient-primary"
        />
        <StatCard
          icon={FileText}
          label="Applications"
          value={stats?.applicationsTotal ?? 0}
          color="gradient-secondary"
        />
        <StatCard
          icon={CheckCircle2}
          label="Accepted"
          value={stats?.applicationsAccepted ?? 0}
          color="bg-green-500"
        />
        <StatCard
          icon={Award}
          label="In Progress"
          value={stats?.applicationsActive ?? 0}
          color="bg-amber-500"
        />
      </div>

      {/* Profile Details */}
      <Card>
        <CardContent className="p-7 space-y-6">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <h3 className="font-display font-bold text-lg">
              Personal Information
            </h3>
          </div>
          <Separator />

          <div className="grid md:grid-cols-2 gap-5">
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <User className="h-3.5 w-3.5" /> Full Name
              </Label>
              {editing ? (
                <Input
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  required
                />
              ) : (
                <p className="text-sm font-medium py-2">
                  {u?.fullName || (
                    <span className="text-muted-foreground italic">
                      Not set
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Email (read-only) */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Mail className="h-3.5 w-3.5" /> Email Address
              </Label>
              {editing ? (
                <Input
                  value={u?.email ?? ""}
                  disabled
                  className="bg-muted/50"
                />
              ) : (
                <p className="text-sm font-medium py-2">{u?.email}</p>
              )}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Phone className="h-3.5 w-3.5" /> Phone Number
              </Label>
              {editing ? (
                <Input
                  placeholder="+92 300 1234567"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              ) : (
                <p className="text-sm font-medium py-2">
                  {u?.phone || (
                    <span className="text-muted-foreground italic">
                      Not set
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Date of Birth */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Calendar className="h-3.5 w-3.5" /> Date of Birth
              </Label>
              {editing ? (
                <Input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, dateOfBirth: e.target.value }))
                  }
                />
              ) : (
                <p className="text-sm font-medium py-2">
                  {u?.dateOfBirth ? (
                    new Date(u.dateOfBirth).toLocaleDateString("en-PK", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  ) : (
                    <span className="text-muted-foreground italic">
                      Not set
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Institute */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <GraduationCap className="h-3.5 w-3.5" /> Institute Name
              </Label>
              {editing ? (
                <Input
                  placeholder="e.g. LUMS, NUST, IBA"
                  value={form.instituteName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, instituteName: e.target.value }))
                  }
                />
              ) : (
                <p className="text-sm font-medium py-2">
                  {u?.instituteName || (
                    <span className="text-muted-foreground italic">
                      Not set
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* City */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <MapPin className="h-3.5 w-3.5" /> City
              </Label>
              {editing ? (
                <Input
                  placeholder="e.g. Lahore, Karachi, Islamabad"
                  value={form.city}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, city: e.target.value }))
                  }
                />
              ) : (
                <p className="text-sm font-medium py-2">
                  {u?.city || (
                    <span className="text-muted-foreground italic">
                      Not set
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Address */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <MapPin className="h-3.5 w-3.5" /> Address
              </Label>
              {editing ? (
                <Input
                  placeholder="Street address"
                  value={form.address}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, address: e.target.value }))
                  }
                />
              ) : (
                <p className="text-sm font-medium py-2">
                  {u?.address || (
                    <span className="text-muted-foreground italic">
                      Not set
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Skills */}
            <div className="space-y-2 md:col-span-2">
              <Label className="flex items-center gap-1.5 text-muted-foreground text-xs uppercase tracking-wide">
                <Sparkles className="h-3.5 w-3.5" /> Skills <span className="normal-case text-[10px] text-primary font-medium ml-1">Used for smart matching</span>
              </Label>
              {editing ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input
                      ref={skillInputRef}
                      placeholder="e.g. Teaching, Graphic Design, Python…"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === ",") && skillInput.trim()) {
                          e.preventDefault();
                          const newSkill = skillInput.trim().replace(/,$/, "");
                          if (newSkill && !form.skills.includes(newSkill) && form.skills.length < 20) {
                            setForm((p) => ({ ...p, skills: [...p.skills, newSkill] }));
                          }
                          setSkillInput("");
                        }
                      }}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newSkill = skillInput.trim();
                        if (newSkill && !form.skills.includes(newSkill) && form.skills.length < 20) {
                          setForm((p) => ({ ...p, skills: [...p.skills, newSkill] }));
                        }
                        setSkillInput("");
                        skillInputRef.current?.focus();
                      }}
                    >
                      <Plus className="h-4 w-4" /> Add
                    </Button>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Press Enter or comma to add. Up to 20 skills.</p>
                  {form.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {form.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="gap-1 pr-1">
                          {skill}
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, skills: p.skills.filter((s) => s !== skill) }))}
                            className="ml-0.5 hover:text-destructive transition-colors"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-2">
                  {(u?.skills ?? []).length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {(u?.skills ?? []).map((skill: string) => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No skills added yet — add some to improve your matches!</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
