import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { AppHeader } from "@/components/layout/app-header"
import { PeopleTable } from "@/components/people/people-table"
import { isAuthenticated } from "@/lib/auth"
import { getPeople } from "@/lib/repositories/people"

async function PeopleContent() {
  await connection()

  if (!(await isAuthenticated())) {
    redirect("/login")
  }

  const people = await getPeople()

  return (
    <>
      <AppHeader people={people} />
      <main className="space-y-6 p-6">
        <div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Daftar Pihak
            </h1>
            <p className="text-muted-foreground text-sm">
              Kelola data orang atau pihak yang terlibat dalam catatan keuangan.
            </p>
          </div>
        </div>

        <PeopleTable people={people} />
      </main>
    </>
  )
}

export default function PeoplePage() {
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
      <PeopleContent />
    </Suspense>
  )
}
