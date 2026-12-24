"use client"

import { useTranslations } from "next-intl"
import { useActionState, useEffect } from "react"
import { toast } from "sonner"

import {
  createPersonAction,
  type PersonActionState,
  updatePersonAction,
} from "@/app/people/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Person } from "@/lib/repositories/people"

const initialState: PersonActionState = {}

export function PeopleForm({
  person,
  onSuccess,
}: {
  person: Person | null
  onSuccess: () => void
}) {
  const t = useTranslations("ui")

  const action = person ? updatePersonAction : createPersonAction

  const [state, formAction, isPending] = useActionState(action, initialState)

  useEffect(() => {
    if (state.success) {
      toast.success(state.message)
      onSuccess()
    }
  }, [state, onSuccess])

  return (
    <form action={formAction} className="space-y-4">
      {person && <input type="hidden" name="id" value={person.id} />}

      <div className="space-y-2">
        <Label htmlFor="name">{t("namaPihak")}</Label>
        <Input
          id="name"
          name="name"
          placeholder={t("masukkanNamaPihak")}
          defaultValue={person?.name ?? ""}
          required
        />
        {state.errors?.name && (
          <p className="text-destructive text-sm">{state.errors.name[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">{t("nomorTelepon")}</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder={t("masukkanNomorTelepon")}
          defaultValue={person?.phone ?? ""}
        />
        {state.errors?.phone && (
          <p className="text-destructive text-sm">{state.errors.phone[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">{t("catatan")}</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder={t("catatanTambahanOpsional")}
          defaultValue={person?.notes ?? ""}
          rows={3}
        />
        {state.errors?.notes && (
          <p className="text-destructive text-sm">{state.errors.notes[0]}</p>
        )}
      </div>

      {state.message && !state.success && (
        <p className="text-destructive text-sm">{state.message}</p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onSuccess}
          disabled={isPending}
        >
          {t("batal")}
        </Button>

        <Button type="submit" disabled={isPending}>
          {isPending
            ? t("menyimpan")
            : person
              ? t("simpanPerubahan")
              : t("tambahPihak")}
        </Button>
      </div>
    </form>
  )
}
