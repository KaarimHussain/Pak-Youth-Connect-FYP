import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

interface LogoProps {
  variant?: "default" | "white";
  size?: "sm" | "md" | "lg";
}

export const Logo = ({ variant = "default", size = "md" }: LogoProps) => {
  const sizes = {
    sm: { icon: "h-7 w-7", text: "text-base", sub: "text-[9px]" },
    md: { icon: "h-9 w-9", text: "text-lg", sub: "text-[10px]" },
    lg: { icon: "h-12 w-12", text: "text-2xl", sub: "text-xs" },
  };
  const s = sizes[size];
  const isWhite = variant === "white";

  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <div className={`${s.icon} rounded-xl gradient-hero flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform`}>
        <Sparkles className="h-1/2 w-1/2 text-primary-foreground" strokeWidth={2.5} />
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-extrabold ${s.text} ${isWhite ? "text-primary-foreground" : "text-foreground"}`}>
          PAK YOUTH
        </span>
        <span className={`font-display font-bold ${s.sub} tracking-[0.2em] ${isWhite ? "text-primary-foreground/80" : "text-primary"}`}>
          C O N N E C T
        </span>
      </div>
    </Link>
  );
};
