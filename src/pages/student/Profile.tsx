import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Camera } from "lucide-react";

const Profile = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-3xl font-display font-extrabold">My Profile</h1>
      <p className="text-muted-foreground mt-1">Keep your info up to date so NGOs find you.</p>
    </div>

    <Card>
      <CardContent className="p-7">
        <div className="flex flex-col md:flex-row gap-6 items-start mb-7">
          <div className="relative">
            <div className="h-24 w-24 rounded-2xl gradient-hero flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-soft">A</div>
            <button className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-background border-2 border-primary flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-colors">
              <Camera className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-display font-extrabold">Ayesha Khan</h2>
            <p className="text-muted-foreground text-sm">ayesha.khan@example.com</p>
            <div className="flex gap-2 mt-2 flex-wrap">
              <Badge className="gradient-primary text-primary-foreground border-0">Verified Student</Badge>
              <Badge variant="outline">47 hours served</Badge>
              <Badge variant="outline">Bronze Tier</Badge>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-1.5"><Label>First Name</Label><Input defaultValue="Ayesha" /></div>
          <div className="space-y-1.5"><Label>Last Name</Label><Input defaultValue="Khan" /></div>
          <div className="space-y-1.5"><Label>Email</Label><Input defaultValue="ayesha.khan@example.com" /></div>
          <div className="space-y-1.5"><Label>Phone</Label><Input defaultValue="+92 300 1234567" /></div>
          <div className="space-y-1.5"><Label>Education</Label><Input defaultValue="Bachelors — LUMS" /></div>
          <div className="space-y-1.5"><Label>Age Group</Label><Input defaultValue="20–24" /></div>
          <div className="md:col-span-2 space-y-1.5"><Label>Address</Label><Input defaultValue="DHA Phase 5, Lahore" /></div>
          <div className="md:col-span-2 space-y-1.5">
            <Label>Bio</Label>
            <Textarea rows={3} defaultValue="Passionate about education and youth empowerment. Currently studying Computer Science." />
          </div>
        </div>

        <div className="flex gap-3 mt-7">
          <Button variant="hero">Save Changes</Button>
          <Button variant="outline">Cancel</Button>
        </div>
      </CardContent>
    </Card>
  </div>
);

export default Profile;
