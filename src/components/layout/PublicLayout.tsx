import { Outlet } from "react-router-dom";
import { PublicNav } from "./PublicNav";
import { PublicFooter } from "./PublicFooter";

export const PublicLayout = () => (
  <div className="min-h-screen flex flex-col">
    <PublicNav />
    <main className="flex-1">
      <Outlet />
    </main>
    <PublicFooter />
  </div>
);
