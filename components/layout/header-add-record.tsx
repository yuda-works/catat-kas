"use client"

import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { RecordDialog } from "@/components/records/record-dialog"
import { Button } from "@/components/ui/button"
import type { Person } from "@/lib/repositories/people"

type HeaderAddRecordProps = {
  people: Person[]
}

export function HeaderAddRecord({ people }: HeaderAddRecordProps) {
  const t = useTranslations("ui")

  const [open, setOpen] = useState(false)

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        <span className="hidden sm:inline">{t("tambahCatatan")}</span>
      </Button>

      <RecordDialog people={people} open={open} onOpenChange={setOpen} />
    </>
  )
}
