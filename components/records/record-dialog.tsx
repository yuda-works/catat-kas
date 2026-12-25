"use client"

import { useTranslations } from "next-intl"

import { RecordForm } from "@/components/records/record-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Person } from "@/lib/repositories/people"
import type { Record as FinancialRecord } from "@/lib/repositories/records"

export function RecordDialog({
  people,
  open,
  onOpenChange,
  record,
  paid = 0,
}: {
  people: Person[]
  open: boolean
  onOpenChange: (open: boolean) => void
  record?: FinancialRecord
  paid?: number
}) {
  const t = useTranslations("ui")
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {record ? t("editRecord") : t("tambahCatatan")}
          </DialogTitle>
          <DialogDescription>
            {record
              ? t("editRecordHelp")
              : t("masukkanInformasiUtangAtauPiutangBaru")}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <RecordForm
            people={people}
            record={record}
            paid={paid}
            valueLocked={!!record && paid >= record.total_amount}
            onSuccess={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
