import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ScrollToTop } from "@/components/ScrollToTop";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Search, FileText, Award, User, LayoutDashboard, Briefcase, Users as UsersIcon, BarChart3, Building2, FileBarChart, Bookmark } from "lucide-react";

import Index from "./pages/Index";
import About from "./pages/About";
import Opportunities from "./pages/Opportunities";
import Stories from "./pages/Stories";
import Contact from "./pages/Contact";
import Help from "./pages/Help";
import NotFound from "./pages/NotFound";

import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import SignupChoice from "./pages/auth/SignupChoice";
import SignupStudent from "./pages/auth/SignupStudent";
import SignupNGO from "./pages/auth/SignupNGO";

import StudentHome from "./pages/student/StudentHome";
import Browse from "./pages/student/Browse";
import Applications from "./pages/student/Applications";
import Certificates from "./pages/student/Certificates";
import Profile from "./pages/student/Profile";
import Saved from "./pages/student/Saved";

import NGOHome from "./pages/ngo/NGOHome";
import NGOProfile from "./pages/ngo/NGOProfile";
import PostOpportunity from "./pages/ngo/PostOpportunity";
import Applicants from "./pages/ngo/Applicants";
import NGOOpportunities from "./pages/ngo/NGOOpportunities";
import Analytics from "./pages/ngo/Analytics";

import AdminHome from "./pages/admin/AdminHome";
import Users from "./pages/admin/Users";
import NGOs from "./pages/admin/NGOs";
import AdminOpportunities from "./pages/admin/AdminOpportunities";
import Reports from "./pages/admin/Reports";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { GuestGuard } from "@/components/auth/GuestGuard";
import { getSession } from "@/lib/api";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});

const studentNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Browse", url: "/dashboard/browse", icon: Search },
  { title: "Saved", url: "/dashboard/saved", icon: Bookmark },
  { title: "My Applications", url: "/dashboard/applications", icon: FileText },
  { title: "Certificates", url: "/dashboard/certificates", icon: Award },
  { title: "Profile", url: "/dashboard/profile", icon: User }
];

const ngoNav = [
  { title: "Dashboard", url: "/ngo", icon: LayoutDashboard },
  { title: "Opportunities", url: "/ngo/opportunities", icon: Briefcase },
  { title: "Post New", url: "/ngo/post", icon: FileText },
  { title: "Applicants", url: "/ngo/applicants", icon: UsersIcon },
  { title: "Analytics", url: "/ngo/analytics", icon: BarChart3 },
  { title: "Profile", url: "/ngo/profile", icon: User }
];

const adminNav = [
  { title: "Overview", url: "/admin", icon: LayoutDashboard },
  { title: "Users", url: "/admin/users", icon: UsersIcon },
  { title: "NGOs", url: "/admin/ngos", icon: Building2 },
  { title: "Opportunities", url: "/admin/opportunities", icon: Briefcase },
  { title: "Reports", url: "/admin/reports", icon: FileBarChart }
];

const App = () => {
  const session = getSession();

  return <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-right" richColors />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<About />} />
              <Route path="/opportunities" element={<Opportunities />} />
              <Route path="/stories" element={<Stories />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/help" element={<Help />} />
            </Route>

            <Route path="/login" element={<GuestGuard><Login /></GuestGuard>} />
            <Route path="/forgot-password" element={<GuestGuard><ForgotPassword /></GuestGuard>} />
            <Route path="/reset-password" element={<GuestGuard><ResetPassword /></GuestGuard>} />
            <Route path="/signup" element={<GuestGuard><SignupStudent /></GuestGuard>} />
            <Route path="/signup-choice" element={<GuestGuard><SignupChoice /></GuestGuard>} />
            <Route path="/signup-ngo" element={<GuestGuard><SignupNGO /></GuestGuard>} />

            <Route
              element={
                <RoleGuard allowedRoles={["STUDENT"]}>
                  <DashboardLayout
                    items={studentNav}
                    groupLabel="Volunteer"
                    user={{ name: session?.user.fullName ?? "Student", role: "Student" }}
                  />
                </RoleGuard>
              }
            >
              <Route path="/dashboard" element={<StudentHome />} />
              <Route path="/dashboard/browse" element={<Browse />} />
              <Route path="/dashboard/saved" element={<Saved />} />
              <Route path="/dashboard/applications" element={<Applications />} />
              <Route path="/dashboard/certificates" element={<Certificates />} />
              <Route path="/dashboard/profile" element={<Profile />} />
            </Route>

            <Route
              element={
                <RoleGuard allowedRoles={["NGO_ADMIN"]}>
                  <DashboardLayout
                    items={ngoNav}
                    groupLabel="Organization"
                    user={{ name: session?.user.fullName ?? "NGO Admin", role: "NGO Admin" }}
                  />
                </RoleGuard>
              }
            >
              <Route path="/ngo" element={<NGOHome />} />
              <Route path="/ngo/opportunities" element={<NGOOpportunities />} />
              <Route path="/ngo/post" element={<PostOpportunity />} />
              <Route path="/ngo/applicants" element={<Applicants />} />
              <Route path="/ngo/analytics" element={<Analytics />} />
              <Route path="/ngo/profile" element={<NGOProfile />} />
            </Route>

            <Route
              element={
                <RoleGuard allowedRoles={["PLATFORM_ADMIN"]}>
                  <DashboardLayout
                    items={adminNav}
                    groupLabel="Administration"
                    user={{ name: session?.user.fullName ?? "Admin", role: "Super Admin" }}
                  />
                </RoleGuard>
              }
            >
              <Route path="/admin" element={<AdminHome />} />
              <Route path="/admin/users" element={<Users />} />
              <Route path="/admin/ngos" element={<NGOs />} />
              <Route path="/admin/opportunities" element={<AdminOpportunities />} />
              <Route path="/admin/reports" element={<Reports />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>;
};

export default App;
