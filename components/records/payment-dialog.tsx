"use client"

import { useTranslations } from "next-intl"

import { PaymentForm } from "@/components/records/payment-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type PaymentDialogProps = {
  recordId: string
  remainingBalance: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PaymentDialog({
  recordId,
  remainingBalance,
  open,
  onOpenChange,
}: PaymentDialogProps) {
  const t = useTranslations("ui")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("tambahPembayaran")}</DialogTitle>
          <DialogDescription>
            {t("catatPembayaranAtauCicilanUntukCatatanIni")}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <PaymentForm
            key={recordId}
            recordId={recordId}
            remainingBalance={remainingBalance}
            onSuccess={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
