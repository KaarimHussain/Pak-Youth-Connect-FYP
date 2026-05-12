import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSession } from "@/lib/api";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/stories", label: "Success Stories" },
  { to: "/contact", label: "Contact" },
  { to: "/help", label: "Help" },
];

export const PublicNav = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const session = getSession();
  const dashboardUrl = session?.user.role === "NGO_ADMIN" ? "/ngo" : session?.user.role === "PLATFORM_ADMIN" ? "/admin" : "/dashboard";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={cn(
                "px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                pathname === l.to
                  ? "text-primary bg-primary-soft"
                  : "text-foreground/70 hover:text-primary hover:bg-primary-soft/50"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:flex items-center gap-2">
          {session ? (
            <Button asChild variant="hero" size="sm">
              <Link to={dashboardUrl}><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Log In</Link>
              </Button>
              <Button asChild variant="hero" size="sm">
                <Link to="/signup">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
        <button className="lg:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border/40 bg-background animate-fade-up">
          <div className="container py-4 flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "px-3 py-2.5 text-sm font-medium rounded-lg",
                  pathname === l.to ? "text-primary bg-primary-soft" : "text-foreground/80"
                )}
              >
                {l.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-3 border-t border-border mt-2">
              {session ? (
                <Button asChild variant="hero" size="sm" className="flex-1">
                  <Link to={dashboardUrl} onClick={() => setOpen(false)}><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" size="sm" className="flex-1">
                    <Link to="/login" onClick={() => setOpen(false)}>Log In</Link>
                  </Button>
                  <Button asChild variant="hero" size="sm" className="flex-1">
                    <Link to="/signup" onClick={() => setOpen(false)}>Sign Up</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
