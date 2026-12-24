"use server"

import { revalidatePath } from "next/cache"
import { getLocale } from "next-intl/server"

import { localizeActionState } from "@/i18n/action-state"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import { createRecord } from "@/lib/repositories/records"
import { createRecordSchema } from "@/lib/validations/records"

export type RecordActionState = {
  success?: boolean
  message?: string
  errors?: Record<string, string[]>
}

export async function createRecordAction(
  _prevState: RecordActionState,
  formData: FormData
): Promise<RecordActionState> {
  if (!(await isAuthenticated())) {
    redirect({ href: "/login", locale: await getLocale() })
  }

  const amount = Number(formData.get("total_amount"))

  const parsed = createRecordSchema.safeParse({
    person_id: String(formData.get("person_id") ?? ""),
    type: String(formData.get("type") ?? ""),
    title: String(formData.get("title") ?? ""),
    total_amount: amount,
    transaction_date: String(formData.get("transaction_date") ?? ""),
    due_date: String(formData.get("due_date") ?? "") || null,
    notes: String(formData.get("notes") ?? "") || null,
  })

  if (!parsed.success) {
    return await localizeActionState({
      success: false,
      message: "Periksa kembali data yang dimasukkan.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    })
  }

  try {
    await createRecord(parsed.data)

    revalidatePath("/[locale]", "page")
    revalidatePath("/[locale]/records", "page")

    return await localizeActionState({
      success: true,
      message: "Catatan berhasil ditambahkan.",
    })
  } catch {
    return await localizeActionState({
      success: false,
      message: "Gagal menambahkan catatan. Silakan coba kembali.",
    })
  }
}
