"use client"

import { Download } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  filterRecords,
  type RecordFilter,
  type RecordStatusFilter,
} from "@/lib/record-filters"
import type { RecordWithPerson } from "@/lib/repositories/records"
import { createWorkbook } from "@/lib/spreadsheet"

export function ExportDialog({
  records,
  initialSearch,
  initialType,
  initialStatus,
  open,
  onOpenChange,
}: {
  records: RecordWithPerson[]
  initialSearch: string
  initialType: RecordFilter
  initialStatus: RecordStatusFilter
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <ExportContent
          key={String(open)}
          records={records}
          initialSearch={initialSearch}
          initialType={initialType}
          initialStatus={initialStatus}
          onClose={() => onOpenChange(false)}
        />
      )}
    </Dialog>
  )
}

function ExportContent({
  records,
  initialSearch,
  initialType,
  initialStatus,
  onClose,
}: {
  records: RecordWithPerson[]
  initialSearch: string
  initialType: RecordFilter
  initialStatus: RecordStatusFilter
  onClose: () => void
}) {
  const t = useTranslations("ui")
  const locale = useLocale()
  const [search, setSearch] = useState(initialSearch)
  const [type, setType] = useState(initialType)
  const [status, setStatus] = useState(initialStatus)
  const selected = filterRecords(records, search, type, status)
  const paymentCount = selected.reduce(
    (n, record) => n + record.payments.length,
    0
  )
  function date(value: string | null) {
    return value
      ? new Intl.DateTimeFormat(locale, {
          day: "numeric",
          month: "short",
          year: "numeric",
        }).format(new Date(value + "T00:00:00"))
      : ""
  }
  function download() {
    const recordsSheet = [
      [
        t("judul"),
        t("pihak"),
        t("jenis"),
        t("tanggalTransaksi"),
        t("jatuhTempo2"),
        t("nominal"),
        t("totalDibayar"),
        t("status2"),
        t("catatanTambahan"),
      ],
      ...selected.map((record) => {
        const paid = record.payments.reduce(
          (sum, payment) => sum + Number(payment.amount),
          0
        )
        return [
          record.title,
          record.person?.name ?? "",
          record.type === "debt" ? t("utang") : t("piutang"),
          date(record.transaction_date),
          date(record.due_date),
          Number(record.total_amount),
          paid,
          paid >= Number(record.total_amount) ? t("lunas") : t("belumLunas"),
          record.notes ?? "",
        ]
      }),
    ]
    const paymentsSheet = [
      [
        t("judul"),
        t("pihak"),
        t("tanggal"),
        t("nominal"),
        t("catatanTambahan"),
      ],
      ...selected.flatMap((record) =>
        record.payments.map((payment) => [
          record.title,
          record.person?.name ?? "",
          date(payment.payment_date),
          Number(payment.amount),
          payment.notes ?? "",
        ])
      ),
    ]
    const buffer = createWorkbook([
      { name: t("catatan"), rows: recordsSheet },
      { name: t("pembayaranExport"), rows: paymentsSheet },
    ])
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date())
    const stamp = ["year", "month", "day"]
      .map((part) => today.find((item) => item.type === part)?.value)
      .join("-")
    link.href = url
    link.download =
      (locale === "id" ? "CatatKas-Catatan" : "CatatKas-Records") +
      "-" +
      stamp +
      ".xlsx"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    onClose()
  }
  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{t("exportSpreadsheet")}</DialogTitle>
        <DialogDescription>{t("exportHelp")}</DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-1">
          <Label htmlFor="export-search">{t("search")}</Label>
          <Input
            id="export-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="export-type">{t("jenis")}</Label>
          <select
            id="export-type"
            className="border-input bg-background h-9 w-full rounded-md border px-2"
            value={type}
            onChange={(event) => setType(event.target.value as RecordFilter)}
          >
            <option value="all">{t("semua")}</option>
            <option value="debt">{t("utang")}</option>
            <option value="receivable">{t("piutang")}</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="export-status">{t("status2")}</Label>
          <select
            id="export-status"
            className="border-input bg-background h-9 w-full rounded-md border px-2"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as RecordStatusFilter)
            }
          >
            <option value="all">{t("semuaStatus")}</option>
            <option value="unpaid">{t("belumLunas")}</option>
            <option value="paid">{t("lunas")}</option>
          </select>
        </div>
        <p role="status" className="bg-muted rounded-md p-3">
          {t("exportPreview", {
            records: selected.length,
            payments: paymentCount,
          })}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            {t("batal")}
          </Button>
          <Button disabled={!selected.length} onClick={download}>
            <Download className="size-4" />
            {t("exportSpreadsheet")}
          </Button>
        </div>
      </div>
    </DialogContent>
  )
}
