"use server"

import { revalidatePath } from "next/cache"
import { getLocale } from "next-intl/server"

import { localizeActionState } from "@/i18n/action-state"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import { createPayment } from "@/lib/repositories/payments"
import { createPaymentSchema } from "@/lib/validations/payments"

export type PaymentActionState = {
  success?: boolean
  message?: string
  errors?: Record<string, string[]>
}

export async function createPaymentAction(
  _prevState: PaymentActionState,
  formData: FormData
): Promise<PaymentActionState> {
  if (!(await isAuthenticated())) {
    redirect({ href: "/login", locale: await getLocale() })
  }

  const parsed = createPaymentSchema.safeParse({
    record_id: String(formData.get("record_id") ?? ""),
    amount: Number(formData.get("amount")),
    payment_date: String(formData.get("payment_date") ?? ""),
    notes: String(formData.get("notes") ?? "") || null,
  })

  if (!parsed.success) {
    return await localizeActionState({
      success: false,
      message: "Periksa kembali data pembayaran.",
      errors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    })
  }

  try {
    await createPayment(parsed.data)

    revalidatePath("/[locale]", "page")
    revalidatePath("/[locale]/records", "page")
    revalidatePath("/[locale]/records/[id]", "page")

    return await localizeActionState({
      success: true,
      message: "Pembayaran berhasil dicatat.",
    })
  } catch (error) {
    return await localizeActionState({
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menyimpan pembayaran.",
    })
  }
}
