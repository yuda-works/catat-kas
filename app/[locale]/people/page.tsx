import { connection } from "next/server"
import { getTranslations } from "next-intl/server"
import { getLocale } from "next-intl/server"
import { Suspense } from "react"

import { AppHeader } from "@/components/layout/app-header"
import { PeopleTable } from "@/components/people/people-table"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import { getPeople } from "@/lib/repositories/people"

async function PeopleContent() {
  await connection()

  const t = await getTranslations("ui")

  if (!(await isAuthenticated())) {
    redirect({ href: "/login", locale: await getLocale() })
  }

  const people = await getPeople()

  return (
    <>
      <AppHeader people={people} />
      <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6">
        <div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {t("daftarPihak")}
            </h1>
            <p className="text-muted-foreground text-sm">
              {t("kelolaDataOrangAtauPihakYangTerlibatDalamCatatanKeuangan")}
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
        <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6">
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
