import { connection } from "next/server"
import { getLocale, getTranslations } from "next-intl/server"
import { Suspense } from "react"

import { AppHeader } from "@/components/layout/app-header"
import { ProfileForm } from "@/components/layout/profile-form"
import { redirect } from "@/i18n/navigation"
import { getPeople } from "@/lib/repositories/people"
import { createClient } from "@/lib/supabase/server"

async function ProfileContent() {
  await connection()
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect({ href: "/login", locale: await getLocale() })
    return null
  }
  const [people, t] = await Promise.all([getPeople(), getTranslations("ui")])
  return (
    <>
      <AppHeader people={people} />
      <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-5 sm:space-y-6 sm:px-6 sm:py-6">
        <h1 className="text-2xl font-semibold">{t("profile")}</h1>
        <ProfileForm
          name={
            typeof user.user_metadata.display_name === "string"
              ? user.user_metadata.display_name
              : ""
          }
          email={user.email ?? ""}
        />
      </main>
    </>
  )
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6" />
      }
    >
      <ProfileContent />
    </Suspense>
  )
}
