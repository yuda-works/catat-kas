
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { isAuthenticated } from "@/lib/auth";
import { getPeople } from "@/lib/repositories/people";
import { AppHeader } from "@/components/layout/app-header";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

type PageProps = {
  searchParams: Promise<{
    period?: string;
  }>;
};

async function ProtectedHome({ searchParams }: PageProps) {
  await connection();

  if (!(await isAuthenticated())) {
    redirect("/login");
  }

  const params = await searchParams;

  const people = await getPeople();

  const allowedPeriods = ["all", "7d", "month", "year"] as const;
  type Period = (typeof allowedPeriods)[number];

  const period: Period = allowedPeriods.includes(
    params.period as Period,
  )
    ? (params.period as Period)
    : "all";

  return (
    <>
      <AppHeader people={people} />
      <DashboardContent period={period} />
    </>
  );
}

export default function Home({ searchParams }: PageProps) {
  return (
    <Suspense fallback={null}>
      <ProtectedHome searchParams={searchParams} />
    </Suspense>
  );
}
