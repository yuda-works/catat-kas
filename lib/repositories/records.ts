
import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";
import type {
  CreateRecordInput,
  UpdateRecordInput,
} from "@/lib/validations/records";
import type { Person } from "@/lib/repositories/people";

export type Record = Tables<"records">;

export type RecordDetail = Record & {
  person: {
    id: string;
    name: string;
    phone: string | null;
  } | null;
};

export type RecordWithPerson = Record & {
  person: Pick<Person, "id" | "name"> | null;
  payments: { amount: number }[];
};

export async function getRecords() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("records")
    .select(`
      *,
      person:people(id, name),
      payments(amount)
    `)
    .order("transaction_date", { ascending: false });

  if (error) {
    throw new Error(`Gagal mengambil catatan: ${error.message}`);
  }

  return data as RecordWithPerson[];
}

export async function getRecordById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("records")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil detail catatan: ${error.message}`);
  }

  return data;
}

export async function getRecordsByPerson(personId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("records")
    .select("*")
    .eq("person_id", personId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Gagal mengambil catatan pihak: ${error.message}`);
  }

  return data;
}

export async function createRecord(input: CreateRecordInput) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("records")
    .insert(input)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal membuat catatan: ${error.message}`);
  }

  return data;
}

export async function updateRecord(
  id: string,
  input: UpdateRecordInput,
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("records")
    .update(input)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memperbarui catatan: ${error.message}`);
  }

  if (!data) {
    throw new Error("Catatan tidak ditemukan atau tidak dapat diakses.");
  }

  return data;
}

export async function deleteRecord(id: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("records")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Gagal menghapus catatan: ${error.message}`);
  }
}

export async function getRecordDetail(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("records")
    .select("*, person:people(id, name, phone)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil detail catatan: ${error.message}`);
  }

  return data;
}
