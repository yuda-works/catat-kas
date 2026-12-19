
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AppHeader } from "@/components/layout/app-header";
import { DashboardContent } from "@/components/dashboard/dashboard-content";
import { isAuthenticated } from "@/lib/auth";

async function ProtectedHome() {
  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  return (
    <div className="min-h-svh bg-slate-50 dark:bg-slate-950">
      <AppHeader />
      <DashboardContent />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <ProtectedHome />
    </Suspense>
  );
}
