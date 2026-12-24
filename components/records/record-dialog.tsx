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

type RecordDialogProps = {
  people: Person[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RecordDialog({
  people,
  open,
  onOpenChange,
}: RecordDialogProps) {
  const t = useTranslations("ui")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("tambahCatatan")}</DialogTitle>
          <DialogDescription>
            {t("masukkanInformasiUtangAtauPiutangBaru")}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <RecordForm people={people} onSuccess={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}
