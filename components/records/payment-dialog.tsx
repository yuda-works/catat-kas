
"use client";

import { PaymentForm } from "@/components/records/payment-form";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PaymentDialogProps = {
  recordId: string;
  remainingBalance: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PaymentDialog({
  recordId,
  remainingBalance,
  open,
  onOpenChange,
}: PaymentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Pembayaran</DialogTitle>
          <DialogDescription>
            Catat pembayaran atau cicilan untuk catatan ini.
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
  );
}
