
"use client";

import Image from "next/image";
import { useActionState } from "react";

import { login } from "@/app/login/actions";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const initialState = {
  error: "",
};

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [state, formAction, pending] = useActionState(
    login,
    initialState
  );

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form action={formAction} className="p-6 md:p-8">
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">
                  Selamat Datang
                </h1>
                <p className="text-balance text-muted-foreground">
                  Masuk ke akun CatatKas Anda
                </p>
              </div>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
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
                <FieldLabel htmlFor="password">
                  Password
                </FieldLabel>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </Field>

              {state.error && (
                <p
                  role="alert"
                  className="text-sm text-destructive"
                >
                  {state.error}
                </p>
              )}

              <Field>
                <Button type="submit" disabled={pending}>
                  {pending ? "Memeriksa..." : "Masuk"}
                </Button>
              </Field>
            </FieldGroup>
          </form>

          <div className="relative hidden min-h-[400px] bg-muted md:block">
            <Image
              src="/logo.png"
              alt="CatatKas"
              fill
              className="object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
