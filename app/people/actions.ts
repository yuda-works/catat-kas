"use server"

import { revalidatePath } from "next/cache"
import { getLocale } from "next-intl/server"
import { z } from "zod"

import { localizeActionState } from "@/i18n/action-state"
import { redirect } from "@/i18n/navigation"
import { isAuthenticated } from "@/lib/auth"
import {
  createPerson,
  deletePerson,
  updatePerson,
} from "@/lib/repositories/people"
import { personSchema } from "@/lib/validations/people"

export type PersonActionState = {
  success?: boolean
  message?: string
  errors?: Record<string, string[]>
}

async function requireAuth() {
  if (!(await isAuthenticated())) {
    redirect({ href: "/login", locale: await getLocale() })
  }
}

function getPersonFormData(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  }
}

export async function createPersonAction(
  _prevState: PersonActionState,
  formData: FormData
): Promise<PersonActionState> {
  await requireAuth()

  const parsed = personSchema.safeParse(getPersonFormData(formData))

  if (!parsed.success) {
    return await localizeActionState({
      success: false,
      message: "Periksa kembali data yang dimasukkan.",
      errors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[]
      >,
    })
  }

  try {
    await createPerson(parsed.data)
    revalidatePath("/[locale]/people", "page")

    return await localizeActionState({
      success: true,
      message: "Pihak berhasil ditambahkan.",
    })
  } catch (error) {
    return await localizeActionState({
      success: false,
      message:
        error instanceof Error ? error.message : "Gagal menambahkan pihak.",
    })
  }
}

export async function updatePersonAction(
  _prevState: PersonActionState,
  formData: FormData
): Promise<PersonActionState> {
  await requireAuth()

  const id = String(formData.get("id") ?? "")
  const idResult = z.string().uuid().safeParse(id)

  if (!idResult.success) {
    return await localizeActionState({
      success: false,
      message: "ID pihak tidak valid.",
    })
  }

  const parsed = personSchema.safeParse(getPersonFormData(formData))

  if (!parsed.success) {
    return await localizeActionState({
      success: false,
      message: "Periksa kembali data yang dimasukkan.",
      errors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[]
      >,
    })
  }

  try {
    await updatePerson(id, parsed.data)
    revalidatePath("/[locale]/people", "page")

    return await localizeActionState({
      success: true,
      message: "Data pihak berhasil diperbarui.",
    })
  } catch (error) {
    return await localizeActionState({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Gagal memperbarui data pihak.",
    })
  }
}

export async function deletePersonAction(
  formData: FormData
): Promise<PersonActionState> {
  await requireAuth()

  const idResult = z.string().uuid().safeParse(formData.get("id"))

  if (!idResult.success) {
    return await localizeActionState({
      success: false,
      message: "ID pihak tidak valid.",
    })
  }

  try {
    await deletePerson(idResult.data)
    revalidatePath("/[locale]/people", "page")

    return await localizeActionState({
      success: true,
      message: "Pihak berhasil dihapus.",
    })
  } catch {
    return await localizeActionState({
      success: false,
      message:
        "Gagal menghapus pihak. Pastikan pihak tersebut tidak memiliki catatan transaksi.",
    })
  }
}
