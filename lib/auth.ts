import "server-only";

import { cookies } from "next/headers";
import { createSessionToken } from "@/lib/auth-session";

export async function isAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get("catat-kas-session");

  if (!session) return false;

  return session.value === createSessionToken();
}