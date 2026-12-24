"use client"

import { useTranslations } from "next-intl"
import { useActionState, useEffect, useState } from "react"
import { toast } from "sonner"

import {
  createRecordAction,
  type RecordActionState,
} from "@/app/records/actions"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { Person } from "@/lib/repositories/people"

type RecordFormProps = {
  people: Person[]
  onSuccess: () => void
}

const initialState: RecordActionState = {}

export function RecordForm({ people, onSuccess }: RecordFormProps) {
  const t = useTranslations("ui")

  const [personId, setPersonId] = useState("")
  const [recordType, setRecordType] = useState("debt")
  const [state, formAction, isPending] = useActionState(
    createRecordAction,
    initialState
  )

  useEffect(() => {
    if (state.success) {
      toast.success(state.message)
      onSuccess()
    }
  }, [state, onSuccess])

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="person_id">{t("pihak")}</Label>
        <input type="hidden" name="person_id" value={personId} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              id="person_id"
              type="button"
              variant="outline"
              className="h-9 w-full justify-between font-normal"
              aria-required="true"
            >
              {people.find((person) => person.id === personId)?.name ??
                t("pilihPihak")}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-(--radix-dropdown-menu-trigger-width)"
          >
            <DropdownMenuRadioGroup
              value={personId}
              onValueChange={setPersonId}
            >
              {people.map((person) => (
                <DropdownMenuRadioItem key={person.id} value={person.id}>
                  {person.name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {state.errors?.person_id && (
          <p className="text-destructive text-sm">
            {state.errors.person_id[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">{t("jenisCatatan")}</Label>
        <input type="hidden" name="type" value={recordType} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              id="type"
              type="button"
              variant="outline"
              className="h-9 w-full justify-between font-normal"
            >
              {recordType === "debt" ? t("utang") : t("piutang")}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-(--radix-dropdown-menu-trigger-width)"
          >
            <DropdownMenuRadioGroup
              value={recordType}
              onValueChange={setRecordType}
            >
              <DropdownMenuRadioItem value="debt">
                {t("utang")}
              </DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="receivable">
                {t("piutang")}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {state.errors?.type && (
          <p className="text-destructive text-sm">{state.errors.type[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">{t("judulCatatan")}</Label>
        <Input
          id="title"
          name="title"
          placeholder={t("contohPinjamanModal")}
          required
        />
        {state.errors?.title && (
          <p className="text-destructive text-sm">{state.errors.title[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="total_amount">{t("nominalRp")}</Label>
        <Input
          id="total_amount"
          name="total_amount"
          type="number"
          min="1"
          step="1"
          placeholder="5000000"
          required
        />
        {state.errors?.total_amount && (
          <p className="text-destructive text-sm">
            {state.errors.total_amount[0]}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="transaction_date">{t("tanggalTransaksi2")}</Label>
          <Input
            id="transaction_date"
            name="transaction_date"
            type="date"
            defaultValue={new Date().toLocaleDateString("en-CA")}
            required
          />
          {state.errors?.transaction_date && (
            <p className="text-destructive text-sm">
              {state.errors.transaction_date[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="due_date">{t("jatuhTempoOpsional")}</Label>
          <Input id="due_date" name="due_date" type="date" />
          {state.errors?.due_date && (
            <p className="text-destructive text-sm">
              {state.errors.due_date[0]}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">{t("catatanTambahan2")}</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder={t("tambahkanKeteranganJikaDiperlukan")}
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
          {isPending ? t("menyimpan") : t("simpanCatatan")}
        </Button>
      </div>
    </form>
  )
}
