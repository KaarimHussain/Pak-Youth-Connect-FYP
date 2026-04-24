import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ngoApi } from "@/lib/api";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const PostOpportunity = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "VOLUNTEER",
    locationType: "CITY",
    city: "",
    duration: "4 weeks",
    commitmentHours: 4,
    requiredSkills: "communication",
    applicationDeadline: "",
    status: "ACTIVE"
  });
  const [deadlineDate, setDeadlineDate] = useState<Date | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applicationDeadline) {
      toast.error("Please select an application deadline.");
      return;
    }
    setSubmitting(true);
    try {
      await ngoApi.createOpportunity({
        ...form,
        requiredSkills: form.requiredSkills.split(",").map((s) => s.trim()).filter(Boolean)
      });
      toast.success("Opportunity posted successfully");
      setForm((p) => ({ ...p, title: "", description: "", city: "", requiredSkills: "communication" }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to post opportunity");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Post New Opportunity</h1>
        <p className="text-muted-foreground mt-1">Create a live opportunity for volunteers.</p>
      </div>

      <Card className="shadow-elevated">
        <CardContent className="p-7">
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-1.5"><Label>Opportunity Title</Label><Input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Description</Label><Textarea rows={5} required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} /></div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label>Duration</Label><Input required value={form.duration} onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Commitment Hours</Label><Input required type="number" min="1" value={form.commitmentHours} onChange={(e) => setForm((p) => ({ ...p, commitmentHours: Number(e.target.value) }))} /></div>
              <div className="space-y-1.5">
                <Label>Deadline</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !deadlineDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {deadlineDate ? format(deadlineDate, "PPP") : "Pick a deadline date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={deadlineDate}
                      onSelect={(date) => {
                        setDeadlineDate(date);
                        if (date) {
                          const normalized = new Date(date);
                          normalized.setHours(23, 59, 0, 0);
                          setForm((p) => ({ ...p, applicationDeadline: normalized.toISOString() }));
                        } else {
                          setForm((p) => ({ ...p, applicationDeadline: "" }));
                        }
                      }}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="space-y-1.5"><Label>Required Skills (comma separated)</Label><Input value={form.requiredSkills} onChange={(e) => setForm((p) => ({ ...p, requiredSkills: e.target.value }))} /></div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Opportunity Type</Label>
                <Select value={form.type} onValueChange={(value) => setForm((p) => ({ ...p, type: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VOLUNTEER">Volunteer</SelectItem>
                    <SelectItem value="INTERNSHIP">Internship</SelectItem>
                    <SelectItem value="MENTORSHIP">Mentorship</SelectItem>
                    <SelectItem value="TRAINING">Training</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Location Type</Label>
                <Select
                  value={form.locationType}
                  onValueChange={(value) =>
                    setForm((p) => ({ ...p, locationType: value, city: value === "REMOTE" ? "" : p.city }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select location type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CITY">City</SelectItem>
                    <SelectItem value="REMOTE">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.locationType === "CITY" && (
                <div className="space-y-1.5">
                  <Label>City</Label>
                  <Input required value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
                </div>
              )}
              <div className="space-y-1.5">
                <Label>Publish Status</Label>
                <Select value={form.status} onValueChange={(value) => setForm((p) => ({ ...p, status: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" variant="hero" size="lg" className="w-full" disabled={submitting}><Sparkles className="h-4 w-4" /> {submitting ? "Publishing..." : "Publish Opportunity"}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PostOpportunity;
