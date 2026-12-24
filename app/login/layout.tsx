import { PublicHeader } from "@/components/layout/public-header"

export default function LoginLayout({ children }: LayoutProps<"/login">) {
  return (
    <>
      <PublicHeader />
      <main className="bg-muted flex flex-1 flex-col">{children}</main>
    </>
  )
}
