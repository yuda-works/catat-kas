"use server"

import { revalidatePath } from "next/cache"
import { getLocale, getTranslations } from "next-intl/server"
import { z } from "zod"

import { localizeActionState } from "@/i18n/action-state"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import { createPayment, deletePayment } from "@/lib/repositories/payments"
import {
  createRecord,
  deleteRecord,
  updateRecord,
} from "@/lib/repositories/records"
import { createPaymentSchema } from "@/lib/validations/payments"
import { createRecordSchema } from "@/lib/validations/records"

export type BatchState = {
  results?: {
    key: string
    success: boolean
    message?: string
    errors?: Record<string, string[]>
  }[]
  message?: string
}

async function requireUser() {
  if (!(await isAuthenticated()))
    redirect({ href: "/login", locale: await getLocale() })
}

function refresh() {
  revalidatePath("/[locale]", "page")
  revalidatePath("/[locale]/records", "page")
  revalidatePath("/[locale]/records/[id]", "page")
}

const envelope = z
  .array(
    z.object({
      key: z.string().max(100),
      id: z.string().uuid().optional(),
      data: z.unknown(),
    })
  )
  .min(1)
  .max(100)

export async function saveRecordsAction(
  _state: BatchState,
  form: FormData
): Promise<BatchState> {
  await requireUser()
  const t = await getTranslations("ui")
  let entries
  try {
    entries = envelope.parse(JSON.parse(String(form.get("entries"))))
  } catch {
    return { message: t("batchInvalid") }
  }
  const results: NonNullable<BatchState["results"]> = []
  for (const entry of entries) {
    const parsed = createRecordSchema.safeParse(entry.data)
    if (!parsed.success) {
      const state = await localizeActionState({
        errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      })
      results.push({
        key: entry.key,
        success: false,
        errors: state.errors,
        message: t("checkEntry"),
      })
      continue
    }
    try {
      if (entry.id) await updateRecord(entry.id, parsed.data)
      else await createRecord(parsed.data)
      results.push({ key: entry.key, success: true })
    } catch (error) {
      const message =
        error instanceof Error &&
        error.message === "Nominal tidak boleh kurang dari total pembayaran."
          ? t("belowPaid")
          : error instanceof Error &&
              error.message === "Nominal catatan lunas tidak dapat diubah."
            ? t("paidLocked")
            : t("saveFailed")
      results.push({ key: entry.key, success: false, message })
    }
  }
  refresh()
  return { results }
}

export async function savePaymentsAction(
  _state: BatchState,
  form: FormData
): Promise<BatchState> {
  await requireUser()
  const t = await getTranslations("ui")
  let entries
  try {
    entries = envelope.parse(JSON.parse(String(form.get("entries"))))
  } catch {
    return { message: t("batchInvalid") }
  }
  const results: NonNullable<BatchState["results"]> = []
  for (const entry of entries) {
    const parsed = createPaymentSchema.safeParse(entry.data)
    if (!parsed.success) {
      const state = await localizeActionState({
        errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      })
      results.push({
        key: entry.key,
        success: false,
        errors: state.errors,
        message: t("checkEntry"),
      })
      continue
    }
    try {
      await createPayment(parsed.data)
      results.push({ key: entry.key, success: true })
    } catch (error) {
      results.push({
        key: entry.key,
        success: false,
        message:
          error instanceof Error &&
          error.message === "Nominal pembayaran melebihi sisa saldo."
            ? t("exceedsBalance")
            : t("saveFailed"),
      })
    }
  }
  refresh()
  return { results }
}

export async function deleteItemAction(
  _state: { success?: boolean; message?: string },
  form: FormData
) {
  await requireUser()
  const t = await getTranslations("ui")
  const id = z.string().uuid().safeParse(form.get("id"))
  if (!id.success) return { success: false, message: t("deleteFailed") }
  try {
    if (form.get("kind") === "record") await deleteRecord(id.data)
    else if (form.get("kind") === "payment") await deletePayment(id.data)
    else return { success: false, message: t("deleteFailed") }
    refresh()
    return { success: true, message: t("deleted") }
  } catch {
    return { success: false, message: t("deleteFailed") }
  }
}
