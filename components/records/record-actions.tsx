"use client"

import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { useState } from "react"

import { DeleteDialog } from "@/components/records/delete-dialog"
import { RecordDialog } from "@/components/records/record-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Link } from "@/i18n/navigation"
import type { Person } from "@/lib/repositories/people"
import type { Record as FinancialRecord } from "@/lib/repositories/records"

export function RecordActions({
  record,
  people,
  paid,
  detail = false,
  onDeleted,
}: {
  record: FinancialRecord
  people: Person[]
  paid: number
  detail?: boolean
  onDeleted?: () => void
}) {
  const t = useTranslations("ui")
  const [edit, setEdit] = useState(false)
  const [remove, setRemove] = useState(false)
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={t("actionsLabel")}>
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {!detail && (
            <DropdownMenuItem asChild>
              <Link
                href={{ pathname: "/records/[id]", params: { id: record.id } }}
              >
                <Eye className="size-4" />
                {t("viewRecord")}
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onSelect={() => setEdit(true)}>
            <Pencil className="size-4" />
            {t("editRecord")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => setRemove(true)}
            className="text-destructive"
          >
            <Trash2 className="size-4" />
            {t("deleteRecord")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <RecordDialog
        people={people}
        record={record}
        paid={paid}
        open={edit}
        onOpenChange={setEdit}
      />
      <DeleteDialog
        id={record.id}
        kind="record"
        open={remove}
        onOpenChange={setRemove}
        onDeleted={onDeleted}
      />
    </>
  )
}
