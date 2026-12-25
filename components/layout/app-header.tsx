"use client"

import {
  LayoutDashboard,
  List,
  LogOut,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { HeaderAddRecord } from "@/components/layout/header-add-record"
import { LanguageSelect } from "@/components/layout/language-select"
import { ThemeSelect } from "@/components/layout/theme-select"
import { Button } from "@/components/ui/button"
import { Link, usePathname } from "@/i18n/navigation"
import type { Person } from "@/lib/repositories/people"

export function AppHeader({ people }: { people: Person[] }) {
  const t = useTranslations("ui")

  const locale = useLocale()
  const pathname = usePathname()

  const isDashboard = pathname === "/"
  const isPeople = pathname.startsWith("/people")

  return (
    <header className="bg-background text-foreground sticky top-0 z-50 border-b">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
            <WalletCards className="size-5" />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-bold">CatatKas</p>
            <p className="text-muted-foreground text-[10px]">
              {t("pencatatanUtangPiutang")}
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-lg p-1">
          <Button asChild size="sm" variant={isDashboard ? "default" : "ghost"}>
            <Link href="/" aria-current={isDashboard ? "page" : undefined}>
              <LayoutDashboard className="size-4" />
              <span className="hidden sm:inline">{t("dasbor")}</span>
            </Link>
          </Button>

          <Button
            asChild
            size="sm"
            variant={pathname.startsWith("/records") ? "default" : "ghost"}
          >
            <Link
              href="/records"
              aria-current={
                pathname.startsWith("/records") ? "page" : undefined
              }
            >
              <List className="size-4" />
              <span className="hidden sm:inline">{t("catatan")}</span>
            </Link>
          </Button>

          <Button asChild size="sm" variant={isPeople ? "default" : "ghost"}>
            <Link href="/people" aria-current={isPeople ? "page" : undefined}>
              <Users className="size-4" />
              <span className="hidden sm:inline">{t("pihak")}</span>
            </Link>
          </Button>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <HeaderAddRecord people={people} />
          <LanguageSelect />
          <ThemeSelect />

          <Button asChild size="icon" variant="ghost">
            <Link
              href="/profile"
              title={t("profile")}
              aria-label={t("profile")}
            >
              <UserRound className="size-4" />
            </Link>
          </Button>
          <form action={`/${locale}/logout`} method="POST">
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              title={t("keluar")}
            >
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
