import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, Lock, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { studentApi } from "@/lib/api";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const palette = {
  BRONZE: "from-amber-700 to-amber-500",
  SILVER: "from-slate-400 to-slate-300",
  GOLD: "from-yellow-500 to-yellow-300",
  PLATINUM: "from-cyan-400 to-blue-400"
} as const;

const Certificates = () => {
  const certQuery = useQuery({
    queryKey: ["student-certificates"],
    queryFn: () => studentApi.getCertificates()
  });

  const tiers = certQuery.data?.tiers ?? [];
  const nextTier = certQuery.data?.nextTier;

  const downloadCertificate = (tier: { title: string; hours: number }) => {
    const issuedAt = new Date().toLocaleDateString();
    const content = [
      "CONNECT PAK YOUTH",
      "Volunteer Achievement Certificate",
      "",
      `Certificate: ${tier.title}`,
      `Required Hours: ${tier.hours}`,
      `Volunteer Hours Completed: ${certQuery.data?.totalVolunteerHours ?? 0}`,
      `Issued: ${issuedAt}`
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${tier.title.toLowerCase().replace(/\s+/g, "-")}-certificate.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`${tier.title} certificate downloaded`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Certificates & Awards</h1>
        <p className="text-muted-foreground mt-1">Earn recognition as you serve.</p>
      </div>

      <Card className="gradient-hero border-0 overflow-hidden">
        <CardContent className="p-7 text-primary-foreground flex flex-col md:flex-row items-center gap-5">
          <Star className="h-12 w-12" />
          <div className="flex-1 text-center md:text-left">
            <h2 className="font-display font-extrabold text-2xl">
              {nextTier ? `${Math.max(0, nextTier.hours - (certQuery.data?.totalVolunteerHours ?? 0))} hours to ${nextTier.title}` : "All tiers unlocked"}
            </h2>
            <p className="text-primary-foreground/90">Keep volunteering to unlock the next milestone certificate.</p>
          </div>
          <Button asChild size="lg" className="bg-background text-primary hover:bg-background/90"><Link to="/dashboard/browse">Find Opportunity</Link></Button>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
        {tiers.map((c: any) => (
          <Card key={c.key} className={`relative overflow-hidden ${!c.earned ? "opacity-75" : "hover:shadow-elevated"} transition-all`}>
            <div className={`h-32 bg-gradient-to-br ${palette[c.key as keyof typeof palette] ?? palette.BRONZE} flex items-center justify-center`}>
              <Award className="h-16 w-16 text-primary-foreground drop-shadow-lg" />
              {!c.earned && <Lock className="absolute top-3 right-3 h-4 w-4 text-primary-foreground" />}
            </div>
            <CardContent className="p-5 text-center space-y-2">
              <h3 className="font-display font-bold">{c.title}</h3>
              <p className="text-xs text-muted-foreground">{c.hours} hours required</p>
              {c.earned ? (
                <>
                  <Badge className="gradient-secondary text-secondary-foreground border-0">Earned</Badge>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => downloadCertificate(c)}>
                    <Download className="h-3 w-3" /> Download
                  </Button>
                </>
              ) : (
                <p className="text-xs font-semibold text-primary">{c.progress}% complete</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Certificates;
