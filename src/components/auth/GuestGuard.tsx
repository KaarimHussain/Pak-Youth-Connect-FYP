import { Navigate } from "react-router-dom";
import { getSession } from "@/lib/api";

const dashboardByRole: Record<string, string> = {
  STUDENT: "/dashboard",
  NGO_ADMIN: "/ngo",
  PLATFORM_ADMIN: "/admin"
};

export const GuestGuard = ({ children }: { children: JSX.Element }) => {
  const session = getSession();

  if (session) {
    const dest = dashboardByRole[session.user.role] ?? "/dashboard";
    return <Navigate to={dest} replace />;
  }

  return children;
};
