"use server"

import { revalidatePath } from "next/cache"
import { getLocale, getTranslations } from "next-intl/server"
import { z } from "zod"

import { redirect } from "@/i18n/navigation"
import { createClient } from "@/lib/supabase/server"

export async function updateProfileAction(
  _state: { success?: boolean; message?: string },
  form: FormData
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect({ href: "/login", locale: await getLocale() })
  const t = await getTranslations("ui")
  const name = z
    .string()
    .trim()
    .min(1)
    .max(100)
    .safeParse(form.get("display_name"))
  if (!name.success) return { success: false, message: t("profileNameError") }
  const { error } = await supabase.auth.updateUser({
    data: { display_name: name.data },
  })
  if (error) return { success: false, message: t("saveFailed") }
  revalidatePath("/[locale]/profile", "page")
  return { success: true, message: t("profileSaved") }
}
