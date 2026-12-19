
"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import {
  createPaymentAction,
  type PaymentActionState,
} from "@/app/records/payment-actions";
import { formatRupiah } from "@/lib/formatters";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type PaymentFormProps = {
  recordId: string;
  remainingBalance: number;
  onSuccess: () => void;
};

const initialState: PaymentActionState = {};

export function PaymentForm({
  recordId,
  remainingBalance,
  onSuccess,
}: PaymentFormProps) {
  const [state, formAction, isPending] = useActionState(
    createPaymentAction,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      toast.success(state.message);
      onSuccess();
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="record_id" value={recordId} />

      <div className="rounded-md border bg-muted/50 p-3">
        <p className="text-sm text-muted-foreground">Sisa tagihan</p>
        <p className="text-lg font-semibold tabular-nums">
          {formatRupiah(remainingBalance)}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Nominal pembayaran (Rp)</Label>
        <Input
          id="amount"
          name="amount"
          type="number"
          min="1"
          max={remainingBalance}
          step="1"
          placeholder="Contoh: 1000000"
          required
        />
        {state.errors?.amount && (
          <p className="text-sm text-destructive">
            {state.errors.amount[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="payment_date">Tanggal pembayaran</Label>
        <Input
          id="payment_date"
          name="payment_date"
          type="date"
          defaultValue={new Date().toLocaleDateString("en-CA")}
          required
        />
        {state.errors?.payment_date && (
          <p className="text-sm text-destructive">
            {state.errors.payment_date[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="payment_notes">Catatan pembayaran</Label>
        <Textarea
          id="payment_notes"
          name="notes"
          placeholder="Contoh: Cicilan pertama"
          rows={3}
        />
        {state.errors?.notes && (
          <p className="text-sm text-destructive">
            {state.errors.notes[0]}
          </p>
        )}
      </div>

      {state.message && !state.success && (
        <p className="text-sm text-destructive">{state.message}</p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onSuccess}
          disabled={isPending}
        >
          Batal
        </Button>

        <Button type="submit" disabled={isPending}>
          {isPending ? "Menyimpan..." : "Simpan Pembayaran"}
        </Button>
      </div>
    </form>
  );
}
