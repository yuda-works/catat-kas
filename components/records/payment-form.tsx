"use client"

import { Plus, Trash2 } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import {
  type BatchState,
  savePaymentsAction,
} from "@/app/records/lifecycle-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatRupiah } from "@/lib/formatters"

type Entry = {
  key: string
  amount: string
  payment_date: string
  notes: string
}

function makeEntry(key: string, date: string): Entry {
  return { key, amount: "", payment_date: date, notes: "" }
}

export function PaymentForm({
  recordId,
  remainingBalance,
  onSuccess,
}: {
  recordId: string
  remainingBalance: number
  onSuccess: () => void
}) {
  const locale = useLocale()
  const t = useTranslations("ui")
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
  const parts = date.formatToParts(new Date())
  const today = ["year", "month", "day"]
    .map((part) => parts.find((p) => p.type === part)?.value)
    .join("-")
  const [entries, setEntries] = useState<Entry[]>([makeEntry("entry-0", today)])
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
          data: {
            ...entry,
            record_id: recordId,
            amount: Number(entry.amount),
            notes: entry.notes || null,
          },
        }))
      )
    )
    startTransition(async () => {
      let result: BatchState
      try {
        result = await savePaymentsAction({}, form)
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
      <div className="bg-muted/50 rounded-md border p-3">
        <p className="text-muted-foreground text-sm">{t("sisaTagihan")}</p>
        <p className="text-lg font-semibold">
          {formatRupiah(remainingBalance, locale)}
        </p>
      </div>
      {saved > 0 && <p role="status">{t("entriesSaved", { count: saved })}</p>}
      {entries.map((entry, index) => {
        const result = results.results?.find((item) => item.key === entry.key)
        const field = (name: "amount" | "payment_date" | "notes") => ({
          id: entry.key + name,
          value: entry[name],
          onChange: (
            event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
          ) => change(entry.key, name, event.target.value),
        })
        return (
          <fieldset
            key={entry.key}
            disabled={pending}
            className="space-y-3 rounded-md border p-3"
          >
            <legend className="px-1 font-medium">
              {t("paymentEntry", { count: index + 1 })}
            </legend>
            <div className="space-y-1">
              <Label htmlFor={entry.key + "amount"}>
                {t("nominalPembayaranRp")}
              </Label>
              <Input
                {...field("amount")}
                type="number"
                min="1"
                step="1"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={entry.key + "payment_date"}>
                {t("tanggalPembayaran")}
              </Label>
              <Input {...field("payment_date")} type="date" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor={entry.key + "notes"}>
                {t("catatanPembayaran")}
              </Label>
              <Textarea {...field("notes")} maxLength={1000} rows={2} />
            </div>
            {result && !result.success && (
              <p role="alert" className="text-destructive text-sm">
                {result.message}{" "}
                {Object.values(result.errors ?? {})
                  .flat()
                  .join(" ")}
              </p>
            )}
            {entries.length > 1 && (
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
      <Button
        type="button"
        variant="outline"
        disabled={pending || entries.length >= 100}
        onClick={() =>
          setEntries((items) => [
            ...items,
            makeEntry(crypto.randomUUID(), today),
          ])
        }
      >
        <Plus className="size-4" />
        {t("addEntry")}
      </Button>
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
          {pending ? t("menyimpan") : t("simpanPembayaran")}
        </Button>
      </div>
    </form>
  )
}
