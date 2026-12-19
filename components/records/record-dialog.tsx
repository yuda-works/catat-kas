
"use client";

import type { Person } from "@/lib/repositories/people";
import { RecordForm } from "@/components/records/record-form";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type RecordDialogProps = {
  people: Person[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function RecordDialog({
  people,
  open,
  onOpenChange,
}: RecordDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tambah Catatan</DialogTitle>
          <DialogDescription>
            Masukkan informasi utang atau piutang baru.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <RecordForm
            people={people}
            onSuccess={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
