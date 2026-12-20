import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { AppHeader } from "@/components/layout/app-header"
import { RecordsTable } from "@/components/records/records-table"
import { isAuthenticated } from "@/lib/auth"
import { getPeople } from "@/lib/repositories/people"
import { getRecords } from "@/lib/repositories/records"

async function RecordsContent() {
  await connection()

  if (!(await isAuthenticated())) {
    redirect("/login")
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
        <main className="space-y-6 p-6">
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
