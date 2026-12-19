
"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken } from "@/lib/auth-session";

type LoginState = {
  error?: string;
};

function safeCompare(a: string, b: string) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  return (
    first.length === second.length &&
    timingSafeEqual(first, second)
  );
}

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");

  const expectedEmail = process.env.AUTH_EMAIL?.trim().toLowerCase();
  const expectedPassword = process.env.AUTH_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    throw new Error("Credential login belum dikonfigurasi.");
  }

  if (
    !safeCompare(email, expectedEmail) ||
    !safeCompare(password, expectedPassword)
  ) {
    return { error: "Email atau password salah." };
  }

  const cookieStore = await cookies();

  cookieStore.set("catat-kas-session", createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect("/");
}
