"use server"

import { redirect } from "next/navigation"
import { getLocale } from "next-intl/server"

import { localizeActionState } from "@/i18n/action-state"
import { getPathname } from "@/i18n/navigation"
import { createClient } from "@/lib/supabase/server"

type LoginState = {
  error?: string
}

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase()

  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    return await localizeActionState({
      error: "Email dan password wajib diisi.",
    })
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return await localizeActionState({ error: "Email atau password salah." })
  }

  redirect(getPathname({ href: "/", locale: await getLocale() }))
}
