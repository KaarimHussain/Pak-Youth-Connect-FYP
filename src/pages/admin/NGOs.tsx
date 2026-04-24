import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { adminApi } from "@/lib/api";

const NGOs = () => {
  const [search, setSearch] = useState("");
  const params = useMemo(() => {
    const p = new URLSearchParams({ page: "1", pageSize: "100" });
    return p;
  }, []);

  const ngosQuery = useQuery({
    queryKey: ["admin-ngos", params.toString()],
    queryFn: () => adminApi.listNgos(params)
  });

  const filtered = (ngosQuery.data?.items ?? []).filter((n: any) =>
    n.name.toLowerCase().includes(search.toLowerCase()) || n.contactEmail.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Registered NGOs</h1>
        <p className="text-muted-foreground mt-1">Live NGO registry and verification statuses.</p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search NGOs..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((n: any) => (
          <Card key={n.id} className="hover:shadow-elevated transition-all">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">{n.name.charAt(0)}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold truncate">{n.name}</p>
                  <p className="text-xs text-muted-foreground">{n.contactEmail}</p>
                </div>
                <Badge variant="outline" className={n.status === "APPROVED" ? "border-secondary text-secondary" : "border-warning text-warning"}>{n.status}</Badge>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="text-xs text-muted-foreground">{n._count?.opportunities ?? 0} opportunities</span>
                <span className="text-xs text-muted-foreground">Reg#: {n.registrationNumber}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {(filtered.length === 0) && <p className="text-sm text-muted-foreground">No NGOs found.</p>}
      </div>
    </div>
  );
};

export default NGOs;
