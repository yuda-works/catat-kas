"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { useActionState } from "react"

import { login } from "@/app/login/actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const initialState = {
  error: "",
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const t = useTranslations("ui")

  const [state, formAction, pending] = useActionState(login, initialState)

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form action={formAction} className="p-6 md:p-8">
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">{t("selamatDatang")}</h1>
                <p className="text-muted-foreground text-balance">
                  {t("masukKeAkunCatatkasAnda")}
                </p>
              </div>

              <Field>
                <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="admin@catatkas.com"
                  autoComplete="username"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="password">{t("password")}</FieldLabel>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </Field>

              {state.error && (
                <p role="alert" className="text-destructive text-sm">
                  {state.error}
                </p>
              )}

              <Field>
                <Button type="submit" disabled={pending}>
                  {pending ? t("memeriksa") : t("masuk")}
                </Button>
              </Field>
            </FieldGroup>
          </form>

          <div className="bg-muted relative hidden min-h-[400px] md:block">
            <Image
              src="/logo.png"
              alt="CatatKas"
              fill
              className="object-cover"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
