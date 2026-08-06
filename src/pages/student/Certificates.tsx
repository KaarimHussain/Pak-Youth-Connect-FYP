import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
    const issuedAt = new Date().toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" });
    const volunteerName = certQuery.data?.volunteerName ?? "Volunteer";
    const totalHours = certQuery.data?.totalVolunteerHours ?? 0;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<title>${tier.title} Certificate — PAK YOUTH CONNECT</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Inter:wght@400;600&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Inter', sans-serif; background: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
  .cert { background: white; width: 900px; padding: 60px; border: 8px solid #16a34a; border-radius: 16px; text-align: center; position: relative; box-shadow: 0 20px 60px rgba(0,0,0,0.15); }
  .cert::before { content: ''; position: absolute; inset: 12px; border: 2px solid #bbf7d0; border-radius: 10px; pointer-events: none; }
  .logo { font-family: 'Playfair Display', serif; font-size: 22px; color: #16a34a; letter-spacing: 2px; margin-bottom: 6px; }
  .subtitle { font-size: 12px; color: #6b7280; letter-spacing: 4px; text-transform: uppercase; margin-bottom: 40px; }
  .award-title { font-size: 13px; color: #6b7280; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 16px; }
  .cert-type { font-family: 'Playfair Display', serif; font-size: 42px; color: #111827; margin-bottom: 32px; }
  .presented { font-size: 14px; color: #6b7280; margin-bottom: 12px; }
  .name { font-family: 'Playfair Display', serif; font-size: 36px; color: #16a34a; border-bottom: 2px solid #d1fae5; padding-bottom: 10px; margin-bottom: 28px; display: inline-block; padding: 0 40px 10px; }
  .description { font-size: 15px; color: #374151; line-height: 1.8; max-width: 600px; margin: 0 auto 36px; }
  .hours-badge { display: inline-block; background: #f0fdf4; border: 2px solid #16a34a; color: #15803d; padding: 10px 28px; border-radius: 50px; font-weight: 600; font-size: 15px; margin-bottom: 40px; }
  .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; padding-top: 24px; border-top: 1px solid #e5e7eb; }
  .sig-line { width: 180px; border-top: 1px solid #374151; padding-top: 8px; font-size: 12px; color: #6b7280; }
  .issued { font-size: 12px; color: #9ca3af; }
  @media print { body { background: white; } .cert { box-shadow: none; } }
</style>
</head>
<body>
<div class="cert">
  <div class="logo">PAK YOUTH CONNECT</div>
  <div class="subtitle">Pakistan's Youth Volunteer Platform</div>
  <div class="award-title">Certificate of Achievement</div>
  <div class="cert-type">${tier.title}</div>
  <div class="presented">This certificate is proudly presented to</div>
  <div class="name">${volunteerName}</div>
  <div class="description">
    In recognition of outstanding dedication to community service and volunteer work,
    having completed <strong>${totalHours} volunteer hours</strong> with verified NGOs
    through PAK YOUTH CONNECT.
  </div>
  <div class="hours-badge">✓ ${totalHours} Hours of Service Completed</div>
  <div class="footer">
    <div class="sig-line">PAK YOUTH CONNECT<br/>Platform Director</div>
    <div class="issued">Issued on ${issuedAt}</div>
    <div class="sig-line">Volunteer Programmes<br/>Certification Board</div>
  </div>
</div>
<script>window.onload = () => { window.print(); }<\/script>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (!win) {
      const link = document.createElement("a");
      link.href = url;
      link.download = `${tier.title.toLowerCase().replace(/\s+/g, "-")}-certificate.html`;
      link.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast.success(`${tier.title} certificate opened — use Print → Save as PDF`);
  };

  if (certQuery.isError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-extrabold">Certificates & Awards</h1>
          <p className="text-muted-foreground mt-1">Earn recognition as you serve.</p>
        </div>
        <div className="text-sm text-destructive">
          Failed to load certificates.{" "}
          <button className="underline" onClick={() => void certQuery.refetch()}>Retry</button>
        </div>
      </div>
    );
  }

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
        {certQuery.isLoading ? (
          [0, 1, 2, 3].map((i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-32 w-full" />
              <CardContent className="p-5 text-center space-y-2">
                <Skeleton className="h-4 w-32 mx-auto" />
                <Skeleton className="h-3 w-24 mx-auto" />
                <Skeleton className="h-5 w-16 mx-auto" />
              </CardContent>
            </Card>
          ))
        ) : tiers.map((c: any) => (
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
