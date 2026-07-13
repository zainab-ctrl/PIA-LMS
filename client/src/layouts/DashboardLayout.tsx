import { Outlet } from "react-router-dom";

import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";

import { AppHeader } from "@/components/layout/AppHeader";
import { AppSidebar } from "@/components/layout/AppSidebar";

export default function DashboardLayout() {
  return (
    <SidebarProvider defaultOpen>

      <AppSidebar />

      <SidebarInset>

        <AppHeader />

        <main className="flex-1 overflow-auto bg-muted/20">
          <div className="container mx-auto p-6">
            <Outlet />
          </div>
        </main>

      </SidebarInset>

    </SidebarProvider>
  );
}