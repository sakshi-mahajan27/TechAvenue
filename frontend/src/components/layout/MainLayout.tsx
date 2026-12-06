import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { ToastContainer } from "../common/ToastContainer";

export interface MainLayoutProps {
  children?: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-primary">
      <Navbar />
      <main className="flex-1">{children ?? <Outlet />}</main>
      <Footer />
      <ToastContainer />
    </div>
  );
}
