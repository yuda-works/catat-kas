"use client"

import { useTranslations } from "next-intl"
import { useActionState } from "react"

import { updateProfileAction } from "@/app/profile/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const t = useTranslations("ui")
  const [state, action, pending] = useActionState(
    updateProfileAction,
    {} as { success?: boolean; message?: string }
  )
  return (
    <form action={action} className="max-w-md space-y-4">
      <div className="space-y-2">
        <Label htmlFor="display_name">{t("displayName")}</Label>
        <Input
          id="display_name"
          name="display_name"
          defaultValue={name}
          required
          maxLength={100}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">{t("profileEmail")}</Label>
        <Input id="email" value={email} readOnly />
      </div>
      {state.message && (
        <p
          role="status"
          className={state.success ? "text-green-600" : "text-destructive"}
        >
          {state.message}
        </p>
      )}
      <Button disabled={pending}>
        {pending ? t("menyimpan") : t("saveChanges")}
      </Button>
    </form>
  )
}
