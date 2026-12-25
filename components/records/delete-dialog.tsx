"use client"

import { useTranslations } from "next-intl"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteItemAction } from "@/app/records/lifecycle-actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function DeleteDialog({
  id,
  kind,
  open,
  onOpenChange,
  onDeleted,
}: {
  id: string
  kind: "record" | "payment"
  open: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}) {
  const t = useTranslations("ui")
  const [message, setMessage] = useState("")
  const [pending, startTransition] = useTransition()
  function confirm() {
    const form = new FormData()
    form.set("id", id)
    form.set("kind", kind)
    startTransition(async () => {
      try {
        const result = await deleteItemAction({}, form)
        if (result.success) {
          setMessage("")
          toast.success(result.message)
          onOpenChange(false)
          onDeleted?.()
        } else {
          setMessage(result.message ?? "")
        }
      } catch {
        setMessage(t("deleteFailed"))
      }
    })
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setMessage("")
        onOpenChange(value)
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {kind === "record" ? t("deleteRecord") : t("deletePayment")}
          </DialogTitle>
          <DialogDescription>
            {kind === "record" ? t("deleteRecordHelp") : t("deletePaymentHelp")}
          </DialogDescription>
        </DialogHeader>
        {message && (
          <p role="alert" className="text-destructive">
            {message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {t("batal")}
          </Button>
          <Button variant="destructive" disabled={pending} onClick={confirm}>
            {pending ? t("menyimpan") : t("hapus")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
