"use client"

import { ChevronDown, Plus, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import {
  type BatchState,
  saveRecordsAction,
} from "@/app/records/lifecycle-actions"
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
import type { Record as FinancialRecord } from "@/lib/repositories/records"

type Entry = {
  key: string
  person_id: string
  type: string
  title: string
  total_amount: string
  transaction_date: string
  due_date: string
  notes: string
}

function today() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date())
  return ["year", "month", "day"]
    .map((part) => parts.find((item) => item.type === part)?.value)
    .join("-")
}

function makeEntry(record?: FinancialRecord, key = "entry-0"): Entry {
  return {
    key: record?.id ?? key,
    person_id: record?.person_id ?? "",
    type: record?.type ?? "debt",
    title: record?.title ?? "",
    total_amount: record ? String(record.total_amount) : "",
    transaction_date: record?.transaction_date ?? today(),
    due_date: record?.due_date ?? "",
    notes: record?.notes ?? "",
  }
}

export function RecordForm({
  people,
  record,
  valueLocked = false,
  paid = 0,
  onSuccess,
}: {
  people: Person[]
  record?: FinancialRecord
  valueLocked?: boolean
  paid?: number
  onSuccess: () => void
}) {
  const t = useTranslations("ui")
  const [entries, setEntries] = useState<Entry[]>(() => [makeEntry(record)])
  const [results, setResults] = useState<BatchState>({})
  const [saved, setSaved] = useState(0)
  const [pending, startTransition] = useTransition()

  function change(key: string, field: keyof Entry, value: string) {
    setEntries((items) =>
      items.map((item) =>
        item.key === key ? { ...item, [field]: value } : item
      )
    )
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData()
    form.set(
      "entries",
      JSON.stringify(
        entries.map(({ key, ...entry }) => ({
          key,
          id: record?.id,
          data: {
            ...entry,
            total_amount: Number(entry.total_amount),
            due_date: entry.due_date || null,
            notes: entry.notes || null,
          },
        }))
      )
    )
    startTransition(async () => {
      let result: BatchState
      try {
        result = await saveRecordsAction({}, form)
      } catch {
        setResults({ message: t("saveFailed") })
        return
      }
      setResults(result)
      const successful = new Set(
        result.results?.filter((item) => item.success).map((item) => item.key)
      )
      if (successful.size) {
        setSaved((count) => count + successful.size)
        const remaining = entries.filter((item) => !successful.has(item.key))
        setEntries(remaining)
        if (!remaining.length) {
          toast.success(t("entriesSaved", { count: successful.size }))
          onSuccess()
        }
      }
    })
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      {saved > 0 && (
        <p role="status" className="text-muted-foreground text-sm">
          {t("entriesSaved", { count: saved })}
        </p>
      )}
      {entries.map((entry, index) => {
        const result = results.results?.find((item) => item.key === entry.key)
        const field = (name: keyof Entry) => ({
          id: entry.key + name,
          value: entry[name],
          onChange: (
            event: React.ChangeEvent<
              HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
            >
          ) => change(entry.key, name, event.target.value),
        })
        const error = (name: string) =>
          result?.errors?.[name]?.[0] && (
            <p className="text-destructive text-sm">{result.errors[name][0]}</p>
          )
        return (
          <fieldset
            key={entry.key}
            disabled={pending}
            className={record ? "space-y-3" : "space-y-3 rounded-md border p-3"}
          >
            {!record && (
              <legend className="px-1 font-medium">
                {t("recordEntry", { count: index + 1 })}
              </legend>
            )}
            <div className="space-y-1">
              <Label
                id={entry.key + "person-label"}
                htmlFor={entry.key + "person_id"}
              >
                {t("pihak")}
              </Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    id={entry.key + "person_id"}
                    type="button"
                    variant="outline"
                    aria-labelledby={
                      entry.key + "person-label " + entry.key + "person-value"
                    }
                    className="w-full justify-between font-normal"
                  >
                    <span id={entry.key + "person-value"}>
                      {people.find((person) => person.id === entry.person_id)
                        ?.name ?? t("pilihPihak")}
                    </span>
                    <ChevronDown className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
                  <DropdownMenuRadioGroup
                    value={entry.person_id}
                    onValueChange={(value) =>
                      change(entry.key, "person_id", value)
                    }
                  >
                    {people.map((person) => (
                      <DropdownMenuRadioItem key={person.id} value={person.id}>
                        {person.name}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              {error("person_id")}
            </div>
            <div className="space-y-1">
              <Label id={entry.key + "type-label"}>{t("jenisCatatan")}</Label>
              <div
                role="radiogroup"
                aria-labelledby={entry.key + "type-label"}
                className="flex flex-wrap gap-4 py-1"
              >
                {(["debt", "receivable"] as const).map((type) => (
                  <label key={type} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={entry.key + "type"}
                      value={type}
                      checked={entry.type === type}
                      onChange={() => change(entry.key, "type", type)}
                      className="accent-primary size-4"
                    />
                    {type === "debt" ? t("utang") : t("piutang")}
                  </label>
                ))}
              </div>
              {error("type")}
            </div>
            <div className="space-y-1">
              <Label htmlFor={entry.key + "title"}>{t("judulCatatan")}</Label>
              <Input
                {...field("title")}
                required
                maxLength={150}
                placeholder={t("contohPinjamanModal")}
              />
              {error("title")}
            </div>
            <div className="space-y-1">
              <Label htmlFor={entry.key + "total_amount"}>
                {t("nominalRp")}
              </Label>
              <Input
                {...field("total_amount")}
                type="number"
                min={Math.max(1, paid)}
                step="1"
                required
                readOnly={valueLocked}
                placeholder="5000000"
              />
              {valueLocked && (
                <p className="text-muted-foreground text-sm">
                  {t("paidLocked")}
                </p>
              )}
              {error("total_amount")}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor={entry.key + "transaction_date"}>
                  {t("tanggalTransaksi2")}
                </Label>
                <Input {...field("transaction_date")} type="date" required />
                {error("transaction_date")}
              </div>
              <div className="space-y-1">
                <Label htmlFor={entry.key + "due_date"}>
                  {t("jatuhTempoOpsional")}
                </Label>
                <Input {...field("due_date")} type="date" />
                {error("due_date")}
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor={entry.key + "notes"}>
                {t("catatanTambahan2")}
              </Label>
              <Textarea
                {...field("notes")}
                maxLength={1000}
                rows={2}
                placeholder={t("tambahkanKeteranganJikaDiperlukan")}
              />
              {error("notes")}
            </div>
            {result && !result.success && (
              <p role="alert" className="text-destructive text-sm">
                {result.message}
              </p>
            )}
            {!record && entries.length > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setEntries((items) =>
                    items.filter((item) => item.key !== entry.key)
                  )
                }
              >
                <Trash2 className="size-4" />
                {t("removeEntry")}
              </Button>
            )}
          </fieldset>
        )
      })}
      {results.message && (
        <p role="alert" className="text-destructive">
          {results.message}
        </p>
      )}
      {!record && (
        <Button
          type="button"
          variant="outline"
          disabled={pending || entries.length >= 100}
          onClick={() =>
            setEntries((items) => [
              ...items,
              makeEntry(undefined, crypto.randomUUID()),
            ])
          }
        >
          <Plus className="size-4" />
          {t("addEntry")}
        </Button>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onSuccess}
        >
          {t("batal")}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending
            ? t("menyimpan")
            : record
              ? t("saveChanges")
              : t("simpanCatatan")}
        </Button>
      </div>
    </form>
  )
}
