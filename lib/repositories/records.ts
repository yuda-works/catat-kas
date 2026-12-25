import "server-only"

import type { Tables } from "@/lib/database.types"
import type { Person } from "@/lib/repositories/people"
import { createClient } from "@/lib/supabase/server"
import type {
  CreateRecordInput,
  UpdateRecordInput,
} from "@/lib/validations/records"

export type Record = Tables<"records">

export type RecordDetail = Record & {
  person: {
    id: string
    name: string
    phone: string | null
  } | null
}

export type RecordWithPerson = Record & {
  person: Pick<Person, "id" | "name"> | null
  payments: Tables<"payments">[]
}

export async function getRecords() {
  const supabase = await createClient()
  const records: Omit<RecordWithPerson, "payments">[] = []
  const paymentsByRecord = new Map<string, Tables<"payments">[]>()
  const pageSize = 1000

  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase
      .from("records")
      .select("*, person:people(id, name)")
      .is("deleted_at", null)
      .order("transaction_date", { ascending: false })
      .order("id")
      .range(start, start + pageSize - 1)
    if (error) throw new Error("Gagal mengambil catatan.")
    records.push(...(data as Omit<RecordWithPerson, "payments">[]))
    if (data.length < pageSize) break
  }

  for (let start = 0; ; start += pageSize) {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .is("deleted_at", null)
      .order("id")
      .range(start, start + pageSize - 1)
    if (error) throw new Error("Gagal mengambil pembayaran.")
    for (const payment of data) {
      const items = paymentsByRecord.get(payment.record_id) ?? []
      items.push(payment)
      paymentsByRecord.set(payment.record_id, items)
    }
    if (data.length < pageSize) break
  }

  return records.map((record) => ({
    ...record,
    payments: paymentsByRecord.get(record.id) ?? [],
  }))
}

export async function getRecordById(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("records")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle()

  if (error) {
    throw new Error(`Gagal mengambil detail catatan: ${error.message}`)
  }

  return data
}

export async function getRecordsByPerson(personId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("records")
    .select("*")
    .eq("person_id", personId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })

  if (error) {
    throw new Error(`Gagal mengambil catatan pihak: ${error.message}`)
  }

  return data
}

export async function createRecord(input: CreateRecordInput) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("records")
    .insert(input)
    .select()
    .single()

  if (error) {
    throw new Error(`Gagal membuat catatan: ${error.message}`)
  }

  return data
}

export async function updateRecord(id: string, input: UpdateRecordInput) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("records")
    .update(input)
    .eq("id", id)
    .is("deleted_at", null)
    .select()
    .maybeSingle()

  if (error) {
    if (error.message.includes("Paid record amount is locked"))
      throw new Error("Nominal catatan lunas tidak dapat diubah.")
    if (error.message.includes("Amount is below paid amount"))
      throw new Error("Nominal tidak boleh kurang dari total pembayaran.")
    throw new Error("Gagal memperbarui catatan.")
  }

  if (!data) {
    throw new Error("Catatan tidak ditemukan atau tidak dapat diakses.")
  }

  return data
}

export async function deleteRecord(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("records")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle()

  if (error) {
    throw new Error("Gagal menghapus catatan.")
  }
  if (!data)
    throw new Error("Catatan tidak ditemukan atau tidak dapat diakses.")
}

export async function getRecordDetail(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("records")
    .select("*, person:people(id, name, phone)")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle()

  if (error) {
    throw new Error(`Gagal mengambil detail catatan: ${error.message}`)
  }

  return data
}
