import { NextResponse } from "next/server"

import { getPathname } from "@/i18n/navigation"
import { createClient } from "@/lib/supabase/server"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params
  const supabase = await createClient()
  await supabase.auth.signOut()

  return NextResponse.redirect(
    new URL(getPathname({ locale, href: "/login" }), request.url),
    { status: 303 }
  )
}
