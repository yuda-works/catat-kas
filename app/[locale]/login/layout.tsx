import { Suspense } from "react"

import { PublicHeader } from "@/components/layout/public-header"

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={null}>
      <PublicHeader />
      <main className="bg-muted flex flex-1 flex-col">{children}</main>
    </Suspense>
  )
}
