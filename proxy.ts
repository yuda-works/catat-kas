import { type NextRequest } from "next/server"
import createMiddleware from "next-intl/middleware"

import { routing } from "@/i18n/routing"
import { updateSession } from "@/lib/supabase/proxy"

const intlMiddleware = createMiddleware(routing)

export async function proxy(request: NextRequest) {
  const sessionResponse = await updateSession(request)
  const response = intlMiddleware(request)

  for (const cookie of sessionResponse.cookies.getAll()) {
    response.cookies.set(cookie)
  }
  for (const [key, value] of sessionResponse.headers) {
    if (key !== "set-cookie" && !key.startsWith("x-middleware-")) {
      response.headers.set(key, value)
    }
  }

  return response
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
