import { connection } from "next/server"
import { getLocale } from "next-intl/server"
import { Suspense } from "react"

import { DashboardContent } from "@/components/dashboard/dashboard-content"
import { AppHeader } from "@/components/layout/app-header"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import { getPeople } from "@/lib/repositories/people"

type PageProps = {
  searchParams: Promise<{
    period?: string
  }>
}

async function ProtectedHome({ searchParams }: PageProps) {
  await connection()

  if (!(await isAuthenticated())) {
    redirect({ href: "/login", locale: await getLocale() })
  }

  const params = await searchParams

  const people = await getPeople()

  const allowedPeriods = ["all", "7d", "month", "year"] as const
  type Period = (typeof allowedPeriods)[number]

  const period: Period = allowedPeriods.includes(params.period as Period)
    ? (params.period as Period)
    : "all"

  return (
    <>
      <AppHeader people={people} />
      <DashboardContent period={period} />
    </>
  )
}

export default function Home({ searchParams }: PageProps) {
  return (
    <Suspense fallback={null}>
      <ProtectedHome searchParams={searchParams} />
    </Suspense>
  )
}
