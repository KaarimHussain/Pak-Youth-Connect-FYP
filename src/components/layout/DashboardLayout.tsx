import { Outlet } from "react-router-dom";
import { Link } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar, type NavItem } from "./DashboardSidebar";
import { Bell, Search, CheckCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi, getSession } from "@/lib/api";
import { toast } from "sonner";

interface DashboardLayoutProps {
  items: NavItem[];
  groupLabel: string;
  user: { name: string; role: string };
}

const NotificationsBell = () => {
  const queryClient = useQueryClient();
  const session = getSession();

  const notifsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsApi.list(),
    enabled: Boolean(session),
    refetchInterval: 60 * 1000
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      toast.success("All notifications marked as read");
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });

  const markOneMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markRead(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] })
  });

  const items: any[] = notifsQuery.data?.items ?? [];
  const unread = items.filter((n) => !n.readAt).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px] gradient-secondary border-0">
              {unread > 9 ? "9+" : unread}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h4 className="font-semibold text-sm">Notifications</h4>
          {unread > 0 && (
            <Button variant="ghost" size="sm" className="text-xs h-7 gap-1" onClick={() => markAllMutation.mutate()} disabled={markAllMutation.isPending}>
              <CheckCheck className="h-3 w-3" /> Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-72">
          {notifsQuery.isLoading ? (
            <div className="p-4 text-sm text-muted-foreground text-center">Loading...</div>
          ) : items.length === 0 ? (
            <div className="p-8 text-sm text-muted-foreground text-center">No notifications yet.</div>
          ) : (
            items.map((n: any) => (
              <button
                key={n.id}
                className={`w-full text-left px-4 py-3 border-b border-border/50 hover:bg-muted/50 transition-colors ${!n.readAt ? "bg-primary-soft/30" : ""}`}
                onClick={() => { if (!n.readAt) markOneMutation.mutate(n.id); }}
              >
                <div className="flex items-start gap-2">
                  {!n.readAt && <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />}
                  <div className={!n.readAt ? "" : "pl-4"}>
                    <p className="text-sm font-medium leading-snug">{n.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.body}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">{new Date(n.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </button>
            ))
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export const DashboardLayout = ({ items, groupLabel, user }: DashboardLayoutProps) => {
  const session = getSession();
  const profileUrl =
    session?.user.role === "STUDENT" ? "/dashboard/profile" :
    session?.user.role === "NGO_ADMIN" ? "/ngo/profile" :
    null;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-muted/30">
        <DashboardSidebar items={items} groupLabel={groupLabel} user={user} />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-background border-b border-border flex items-center gap-3 px-4 sticky top-0 z-30">
            <SidebarTrigger />
            <div className="hidden md:flex items-center gap-2 max-w-md flex-1">
              <div className="relative w-full">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search..." className="pl-9 bg-muted/50 border-0 h-9" />
              </div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <NotificationsBell />
              {profileUrl ? (
                <Link
                  to={profileUrl}
                  title="My Profile"
                  className="h-9 w-9 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold text-sm hover:opacity-80 transition-opacity hover:ring-2 hover:ring-primary/40 hover:ring-offset-1"
                >
                  {user.name.charAt(0).toUpperCase()}
                </Link>
              ) : (
                <div className="h-9 w-9 rounded-full gradient-hero flex items-center justify-center text-primary-foreground font-bold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};
