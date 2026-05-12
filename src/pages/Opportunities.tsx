import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Calendar, Users, CheckCircle2, Filter } from "lucide-react";
import { opportunitiesApi, getSession } from "@/lib/api";

const TYPES = ["All", "VOLUNTEER", "INTERNSHIP", "MENTORSHIP", "TRAINING"] as const;
type OppType = (typeof TYPES)[number];

const TYPE_LABELS: Record<string, string> = {
  All: "All",
  VOLUNTEER: "Volunteer",
  INTERNSHIP: "Internship",
  MENTORSHIP: "Mentorship",
  TRAINING: "Training"
};

const CardSkeleton = () => (
  <Card className="overflow-hidden">
    <div className="h-1.5 gradient-hero" />
    <CardContent className="p-6 space-y-4">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-6 w-full" />
      <Skeleton className="h-4 w-40" />
      <div className="flex gap-3 pt-2 border-t border-border">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-16" />
      </div>
      <Skeleton className="h-9 w-full" />
    </CardContent>
  </Card>
);

const Opportunities = () => {
  const session = getSession();
  const [type, setType] = useState<OppType>("All");
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [page, setPage] = useState(1);

  const applyUrl = session?.user.role === "STUDENT" ? "/dashboard/browse" : "/signup";

  const params = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("pageSize", "9");
    p.set("status", "ACTIVE");
    if (type !== "All") p.set("type", type);
    if (debouncedQ.trim()) p.set("search", debouncedQ.trim());
    p.set("sortBy", "newest");
    return p;
  }, [type, debouncedQ, page]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["public-opportunities", params.toString()],
    queryFn: () => opportunitiesApi.list(params)
  });

  const total = data?.meta?.total ?? 0;
  const pageSize = data?.meta?.pageSize ?? 9;
  const totalPages = Math.ceil(total / pageSize);

  const handleSearch = (value: string) => {
    setQ(value);
    setPage(1);
    clearTimeout((handleSearch as any)._t);
    (handleSearch as any)._t = setTimeout(() => setDebouncedQ(value), 400);
  };

  const handleType = (t: OppType) => {
    setType(t);
    setPage(1);
  };

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-b from-primary-soft/40 to-background py-12 md:py-16">
        <div className="container text-center max-w-3xl mx-auto">
          <Badge variant="outline" className="mb-3 border-primary/30 text-primary">OPPORTUNITIES</Badge>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold mb-4">
            Find your <span className="gradient-text">perfect cause</span>
          </h1>
          <p className="text-muted-foreground mb-6">
            Browse {total > 0 ? `${total}+` : "verified"} opportunities across Pakistan.
          </p>
          <div className="relative max-w-xl mx-auto">
            <Search className="h-4 w-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search opportunities, NGOs..."
              className="pl-11 h-12 bg-background border-2 shadow-soft"
            />
          </div>
        </div>
      </div>

      <div className="container py-10">
        {/* Filters */}
        <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-muted-foreground">
          <Filter className="h-4 w-4" /> Filter by type
        </div>
        <div className="flex flex-wrap gap-2 mb-8">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => handleType(t)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                type === t
                  ? "gradient-primary text-primary-foreground shadow-soft"
                  : "bg-muted text-foreground/70 hover:bg-primary-soft hover:text-primary"
              }`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        {/* Count */}
        {!isLoading && !isError && (
          <p className="text-sm text-muted-foreground mb-5">
            Showing <span className="font-bold text-foreground">{data?.items?.length ?? 0}</span>
            {total > 0 && <> of <span className="font-bold text-foreground">{total}</span></>} opportunities
          </p>
        )}

        {/* Error */}
        {isError && (
          <div className="text-center py-16 text-sm text-destructive">
            Failed to load opportunities.{" "}
            <button className="underline" onClick={() => void refetch()}>Retry</button>
          </div>
        )}

        {/* Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading
            ? Array.from({ length: 9 }).map((_, i) => <CardSkeleton key={i} />)
            : (data?.items ?? []).map((o: any) => (
                <Card key={o.id} className="overflow-hidden hover:shadow-elevated hover:-translate-y-1 transition-all group">
                  <div className="h-1.5 gradient-hero" />
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge className="gradient-secondary text-secondary-foreground border-0">
                        {TYPE_LABELS[o.type] ?? o.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-secondary" /> Verified
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-lg leading-snug group-hover:text-primary transition-colors">
                      {o.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{o.ngo?.name}</p>
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {o.city ?? o.locationType ?? "—"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />{" "}
                        {o.applicationDeadline
                          ? new Date(o.applicationDeadline).toLocaleDateString()
                          : "—"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {o._count?.applications ?? 0} applied
                      </span>
                    </div>
                    <Button asChild className="w-full" variant="hero">
                      <Link to={applyUrl}>Apply Now</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
        </div>

        {/* Empty state */}
        {!isLoading && !isError && (data?.items?.length ?? 0) === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No opportunities match your filters. Try adjusting them.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <span className="text-sm text-muted-foreground px-2">
              Page {page} of {totalPages}
            </span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Opportunities;
