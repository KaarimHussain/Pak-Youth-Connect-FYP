import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bookmark, BookmarkX, MapPin, Calendar, Users, ArrowRight } from "lucide-react";
import { opportunitiesApi } from "@/lib/api";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const Saved = () => {
  const queryClient = useQueryClient();

  const savedQuery = useQuery({
    queryKey: ["saved-opportunities"],
    queryFn: () => opportunitiesApi.listSaved()
  });

  const unsaveMutation = useMutation({
    mutationFn: (opportunityId: string) => opportunitiesApi.unsave(opportunityId),
    onSuccess: () => {
      toast.success("Removed from saved");
      void queryClient.invalidateQueries({ queryKey: ["saved-opportunities"] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to remove")
  });

  const items = savedQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-extrabold">Saved Opportunities</h1>
        <p className="text-muted-foreground mt-1">Opportunities you've bookmarked for later.</p>
      </div>

      {savedQuery.isLoading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="overflow-hidden">
              <div className="h-1.5 gradient-hero" />
              <CardContent className="p-5 space-y-3">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-9 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center space-y-4">
            <Bookmark className="h-12 w-12 mx-auto text-muted-foreground/50" />
            <h3 className="font-display font-bold text-lg">No saved opportunities yet</h3>
            <p className="text-muted-foreground text-sm">Browse opportunities and click the bookmark icon to save them here.</p>
            <Button asChild variant="hero">
              <Link to="/dashboard/browse">Browse Opportunities <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item: any) => {
            const o = item.opportunity ?? item;
            return (
              <Card key={item.id ?? o.id} className="overflow-hidden hover:shadow-elevated transition-all group">
                <div className="h-1.5 gradient-hero" />
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className="gradient-secondary text-secondary-foreground border-0">{o.type}</Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive h-8 w-8 p-0"
                      onClick={() => unsaveMutation.mutate(o.id)}
                      disabled={unsaveMutation.isPending}
                      title="Remove from saved"
                    >
                      <BookmarkX className="h-4 w-4" />
                    </Button>
                  </div>
                  <h3 className="font-display font-bold leading-snug group-hover:text-primary transition-colors">
                    {o.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{o.ngo?.name ?? "Partner NGO"}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground pt-2 border-t border-border">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.city ?? o.locationType}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(o.applicationDeadline).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {o._count?.applications ?? 0} applicants</span>
                  </div>
                  <Button asChild variant="hero" size="sm" className="w-full">
                    <Link to="/dashboard/browse">Apply Now <ArrowRight className="h-3 w-3" /></Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Saved;
