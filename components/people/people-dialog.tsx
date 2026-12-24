"use client"

import { useTranslations } from "next-intl"

import { PeopleForm } from "@/components/people/people-form"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Person } from "@/lib/repositories/people"

type PeopleDialogProps = {
  person: Person | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PeopleDialog({
  person,
  open,
  onOpenChange,
}: PeopleDialogProps) {
  const t = useTranslations("ui")

  const isEditing = Boolean(person)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t("editPihak") : t("tambahPihak")}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? t("perbaruiInformasiPihakBerikut")
              : t("masukkanInformasiPihakYangInginDitambahkan")}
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
  )
}
