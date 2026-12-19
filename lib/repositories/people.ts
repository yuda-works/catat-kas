
import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";
import type { PersonData } from "@/lib/validations/people";

export type Person = Tables<"people">;

export async function getPeople() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("people")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Gagal mengambil data pihak: ${error.message}`);
  }

  return data;
}

export async function getPersonById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("people")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil detail pihak: ${error.message}`);
  }

  return data;
}

export async function createPerson(input: PersonData) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("people")
    .insert(input)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
        throw new Error("Nomor telepon sudah digunakan oleh pihak lain.");
    }

    throw new Error(`Gagal menambahkan pihak: ${error.message}`);
    }

  return data;
}

export async function updatePerson(id: string, input: PersonData) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("people")
    .update(input)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
        throw new Error("Nomor telepon sudah digunakan oleh pihak lain.");
    }

    throw new Error(`Gagal memperbarui data pihak: ${error.message}`);
    }

  if (!data) {
    throw new Error("Pihak tidak ditemukan atau tidak dapat diakses.");
  }

  return data;
}

export async function deletePerson(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("people")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal menghapus data pihak: ${error.message}`);
  }

  if (!data) {
    throw new Error("Pihak tidak ditemukan atau tidak dapat diakses.");
  }
}
