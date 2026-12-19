"use client";

import type { Person } from "@/lib/repositories/people";
import { PeopleForm } from "@/components/people/people-form";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type PeopleDialogProps = {
  person: Person | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PeopleDialog({
  person,
  open,
  onOpenChange,
}: PeopleDialogProps) {
  const isEditing = Boolean(person);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Pihak" : "Tambah Pihak"}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? "Perbarui informasi pihak berikut."
              : "Masukkan informasi pihak yang ingin ditambahkan."}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <PeopleForm
            key={person?.id ?? "new-person"}
            person={person}
            onSuccess={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}