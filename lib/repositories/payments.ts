import "server-only"

import type { Tables } from "@/lib/database.types"
import { createClient } from "@/lib/supabase/server"
import type { CreatePaymentInput } from "@/lib/validations/payments"

export type Payment = Tables<"payments">

export async function getPaymentsByRecord(recordId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("record_id", recordId)
    .is("deleted_at", null)
    .order("payment_date", { ascending: false })

  if (error) {
    throw new Error(`Gagal mengambil pembayaran: ${error.message}`)
  }

  return data
}

export async function createPayment(input: CreatePaymentInput) {
  const supabase = await createClient()

  const { data, error } = await supabase.rpc("create_payment", {
    p_record_id: input.record_id,
    p_amount: input.amount,
    p_payment_date: input.payment_date,
    p_notes: input.notes ?? null,
  })

  if (error) {
    if (error.message.includes("Payment exceeds remaining balance")) {
      throw new Error("Nominal pembayaran melebihi sisa saldo.")
    }

    if (error.message.includes("Record not found")) {
      throw new Error("Catatan tidak ditemukan atau tidak dapat diakses.")
    }

    if (error.message.includes("Authentication required")) {
      throw new Error("Sesi login tidak valid. Silakan login kembali.")
    }

    if (error.message.includes("Payment amount must be greater than zero")) {
      throw new Error("Nominal pembayaran harus lebih besar dari nol.")
    }

    throw new Error(`Gagal menyimpan pembayaran: ${error.message}`)
  }

  return data
}

export async function getPaymentSummary(recordId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("payments")
    .select("amount")
    .eq("record_id", recordId)
    .is("deleted_at", null)

  if (error) {
    throw new Error(`Gagal mengambil ringkasan pembayaran: ${error.message}`)
  }

  const totalPaid = data.reduce(
    (total, payment) => total + Number(payment.amount),
    0
  )

  return totalPaid
}

export async function deletePayment(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("delete_payment", {
    p_payment_id: id,
  })
  if (error || !data) throw new Error("Gagal menghapus pembayaran.")
}
