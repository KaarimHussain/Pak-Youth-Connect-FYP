import { Navigate, useLocation } from "react-router-dom";
import { getSession } from "@/lib/api";

type Role = "STUDENT" | "NGO_ADMIN" | "PLATFORM_ADMIN";

type RoleGuardProps = {
  allowedRoles: Role[];
  children: JSX.Element;
};

export const RoleGuard = ({ allowedRoles, children }: RoleGuardProps) => {
  const location = useLocation();
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowedRoles.includes(session.user.role)) {
    if (session.user.role === "STUDENT") return <Navigate to="/dashboard" replace />;
    if (session.user.role === "NGO_ADMIN") return <Navigate to="/ngo" replace />;
    return <Navigate to="/admin" replace />;
  }

  return children;
};
