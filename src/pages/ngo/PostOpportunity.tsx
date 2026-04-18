import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";

const PostOpportunity = () => {
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Opportunity posted! It's now live for volunteers.");
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Post New Opportunity</h1>
        <p className="text-muted-foreground mt-1">Share details and reach 12,500+ active volunteers.</p>
      </div>

      <Card className="shadow-elevated">
        <CardContent className="p-7">
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-1.5">
              <Label>Opportunity Title</Label>
              <Input required maxLength={120} placeholder="e.g. Teach English to Underprivileged Kids" />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select required>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {["Education","Healthcare","Environment","Community","Literacy","Disaster Relief"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>City</Label>
                <Select required>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {["Karachi","Lahore","Islamabad","Multan","Faisalabad"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Start Date</Label><Input required type="date" /></div>
              <div className="space-y-1.5"><Label>End Date</Label><Input required type="date" /></div>
              <div className="space-y-1.5"><Label>Volunteer Spots</Label><Input required type="number" min="1" max="500" /></div>
              <div className="space-y-1.5">
                <Label>Commitment</Label>
                <Select required>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="oneoff">One-off Event</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea rows={5} required maxLength={1500} placeholder="Describe the opportunity, what volunteers will do, and the impact..." />
            </div>

            <div className="space-y-1.5">
              <Label>Requirements & Skills</Label>
              <Textarea rows={3} maxLength={500} placeholder="e.g. Fluent in Urdu and English, comfortable with children..." />
            </div>

            <div className="flex flex-col md:flex-row gap-3 pt-2">
              <Button type="submit" variant="hero" size="lg" className="flex-1"><Sparkles className="h-4 w-4" /> Publish Opportunity</Button>
              <Button type="button" variant="outline" size="lg">Save as Draft</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PostOpportunity;
