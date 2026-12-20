import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { Suspense } from "react"

import { PeopleTable } from "@/components/people/people-table"
import { Button } from "@/components/ui/button"
import { isAuthenticated } from "@/lib/auth"
import { getPeople } from "@/lib/repositories/people"

async function PeopleContent() {
  await connection()

  if (!(await isAuthenticated())) {
    redirect("/login")
  }

  const people = await getPeople()

  return (
    <main className="space-y-6 p-6">
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/">
            <ArrowLeft className="size-4" />
            Kembali ke Dashboard
          </Link>
        </Button>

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
