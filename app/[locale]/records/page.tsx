import { connection } from "next/server"
import { getLocale } from "next-intl/server"
import { Suspense } from "react"

import { AppHeader } from "@/components/layout/app-header"
import { RecordsTable } from "@/components/records/records-table"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import { getPeople } from "@/lib/repositories/people"
import { getRecords } from "@/lib/repositories/records"

async function RecordsContent() {
  await connection()

  if (!(await isAuthenticated())) {
    redirect({ href: "/login", locale: await getLocale() })
  }

  const [records, people] = await Promise.all([getRecords(), getPeople()])

  return (
    <>
      <AppHeader people={people} />
      <RecordsTable records={records} people={people} />
    </>
  )
}

export default function RecordsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6">
          <div className="bg-muted h-8 w-40 animate-pulse rounded-md" />
          <div className="bg-muted h-10 w-full animate-pulse rounded-md" />
          <div className="bg-muted h-48 animate-pulse rounded-md" />
        </main>
      }
    >
      <RecordsContent />
    </Suspense>
  )
}
