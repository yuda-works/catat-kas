"use client"

import { useLocale, useTranslations } from "next-intl"
import { useActionState, useEffect } from "react"
import { toast } from "sonner"

import {
  createPaymentAction,
  type PaymentActionState,
} from "@/app/records/payment-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { formatRupiah } from "@/lib/formatters"

type PaymentFormProps = {
  recordId: string
  remainingBalance: number
  onSuccess: () => void
}

const initialState: PaymentActionState = {}

export function PaymentForm({
  recordId,
  remainingBalance,
  onSuccess,
}: PaymentFormProps) {
  const locale = useLocale()

  const t = useTranslations("ui")

  const [state, formAction, isPending] = useActionState(
    createPaymentAction,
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
      <input type="hidden" name="record_id" value={recordId} />

      <div className="bg-muted/50 rounded-md border p-3">
        <p className="text-muted-foreground text-sm">{t("sisaTagihan")}</p>
        <p className="text-lg font-semibold tabular-nums">
          {formatRupiah(remainingBalance, locale)}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">{t("nominalPembayaranRp")}</Label>
        <Input
          id="amount"
          name="amount"
          type="number"
          min="1"
          max={remainingBalance}
          step="1"
          placeholder={t("contoh1000000")}
          required
        />
        {state.errors?.amount && (
          <p className="text-destructive text-sm">{state.errors.amount[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="payment_date">{t("tanggalPembayaran")}</Label>
        <Input
          id="payment_date"
          name="payment_date"
          type="date"
          defaultValue={new Date().toLocaleDateString("en-CA")}
          required
        />
        {state.errors?.payment_date && (
          <p className="text-destructive text-sm">
            {state.errors.payment_date[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="payment_notes">{t("catatanPembayaran")}</Label>
        <Textarea
          id="payment_notes"
          name="notes"
          placeholder={t("contohCicilanPertama")}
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
          {isPending ? t("menyimpan") : t("simpanPembayaran")}
        </Button>
      </div>
    </form>
  )
}
