import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Camera } from "lucide-react";
import { studentApi } from "@/lib/api";
import { toast } from "sonner";

const Profile = () => {
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ["student-profile"],
    queryFn: () => studentApi.getProfile()
  });

  const [fullName, setFullName] = useState("");
  useEffect(() => {
    setFullName(profileQuery.data?.user?.fullName ?? "");
  }, [profileQuery.data?.user?.fullName]);

  const saveMutation = useMutation({
    mutationFn: () => studentApi.updateProfile(fullName),
    onSuccess: () => {
      toast.success("Profile updated");
      void queryClient.invalidateQueries({ queryKey: ["student-profile"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to save profile")
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">My Profile</h1>
        <p className="text-muted-foreground mt-1">Keep your info up to date so NGOs find you.</p>
      </div>

      <Card>
        <CardContent className="p-7">
          <div className="flex flex-col md:flex-row gap-6 items-start mb-7">
            <div className="relative">
              <div className="h-24 w-24 rounded-2xl gradient-hero flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-soft">{(profileQuery.data?.user?.fullName ?? "U").charAt(0)}</div>
              <button className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-background border-2 border-primary flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-colors">
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-display font-extrabold">{profileQuery.data?.user?.fullName ?? "Volunteer"}</h2>
              <p className="text-muted-foreground text-sm">{profileQuery.data?.user?.email}</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge className="gradient-primary text-primary-foreground border-0">Verified Student</Badge>
                <Badge variant="outline">{profileQuery.data?.stats?.totalVolunteerHours ?? 0} hours served</Badge>
                <Badge variant="outline">{profileQuery.data?.stats?.applicationsAccepted ?? 0} accepted</Badge>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-1.5"><Label>Full Name</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input value={profileQuery.data?.user?.email ?? ""} disabled /></div>
          </div>

          <div className="flex gap-3 mt-7">
            <Button variant="hero" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>{saveMutation.isPending ? "Saving..." : "Save Changes"}</Button>
            <Button variant="outline" onClick={() => setFullName(profileQuery.data?.user?.fullName ?? "")}>Cancel</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
