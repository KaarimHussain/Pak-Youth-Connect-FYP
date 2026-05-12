import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import logo from "@/assets/logo.png"

interface LogoProps {
  variant?: "default" | "white";
  size?: "sm" | "md" | "lg";
}

export const Logo = ({ }: LogoProps) => {
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <img src={logo} alt="Pak Youth Connect" className="h-auto w-[150px]" />
    </Link>
  );
};
