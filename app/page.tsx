
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { isAuthenticated } from "@/lib/auth";
import { AppHeader } from "@/components/layout/app-header";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

async function ProtectedHome() {
  await connection();

  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  return (
    <>
      <AppHeader />
      <DashboardContent />
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <ProtectedHome />
    </Suspense>
  );
}
