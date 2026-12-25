"use client"

import {
  Languages,
  LayoutDashboard,
  List,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserRound,
  Users,
  WalletCards,
} from "lucide-react"
import { useParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"

import { HeaderAddRecord } from "@/components/layout/header-add-record"
import { LanguageSelect } from "@/components/layout/language-select"
import { ThemeSelect } from "@/components/layout/theme-select"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type Locale, locales } from "@/i18n/constants"
import { Link, usePathname, useRouter } from "@/i18n/navigation"
import type { Person } from "@/lib/repositories/people"

const languageNames: Record<Locale, string> = {
  id: "Bahasa Indonesia",
  en: "English",
}

export function AppHeader({ people }: { people: Person[] }) {
  const t = useTranslations("ui")

  const locale = useLocale()
  const pathname = usePathname()
  const params = useParams<{ id?: string }>()
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  const isDashboard = pathname === "/"
  const isRecords = pathname.startsWith("/records")
  const isPeople = pathname.startsWith("/people")

  function handleLocaleChange(value: string) {
    if (!locales.some((item) => item === value)) return
    const query = Object.fromEntries(
      new URLSearchParams(window.location.search)
    )
    const options = { locale: value as Locale }

    if (pathname === "/records/[id]" && params.id) {
      router.replace({ pathname, params: { id: params.id }, query }, options)
    } else if (
      pathname === "/" ||
      pathname === "/login" ||
      pathname === "/records" ||
      pathname === "/people" ||
      pathname === "/profile"
    ) {
      router.replace({ pathname, query }, options)
    }
  }

  const navItems = [
    {
      href: "/" as const,
      label: t("dasbor"),
      icon: LayoutDashboard,
      active: isDashboard,
    },
    {
      href: "/records" as const,
      label: t("catatan"),
      icon: List,
      active: isRecords,
    },
    {
      href: "/people" as const,
      label: t("pihak"),
      icon: Users,
      active: isPeople,
    },
  ]

  return (
    <header className="bg-background text-foreground sticky top-0 z-50 border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
            <WalletCards className="size-5" />
          </div>

          <div>
            <p className="text-sm font-bold">CatatKas</p>
            <p className="text-muted-foreground hidden text-[10px] sm:block">
              {t("pencatatanUtangPiutang")}
            </p>
          </div>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-lg p-1 sm:flex"
        >
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Button
                key={item.href}
                asChild
                size="sm"
                variant={item.active ? "default" : "ghost"}
              >
                <Link
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              </Button>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <div className="sm:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Menu"
                >
                  <Menu className="size-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  {navItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <DropdownMenuItem
                        key={item.href}
                        asChild
                        className={
                          item.active
                            ? "bg-accent text-accent-foreground font-medium"
                            : undefined
                        }
                      >
                        <Link
                          href={item.href}
                          aria-current={item.active ? "page" : undefined}
                        >
                          <Icon className="size-4" />
                          <span>{item.label}</span>
                        </Link>
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <UserRound className="size-4" />
                      <span>{t("profile")}</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onSelect={() => setTheme(isDark ? "light" : "dark")}
                  >
                    {isDark ? (
                      <Sun className="size-4" />
                    ) : (
                      <Moon className="size-4" />
                    )}
                    <span>
                      {isDark ? t("gantiKeTemaTerang") : t("gantiKeTemaGelap")}
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuLabel className="flex items-center gap-2">
                  <Languages className="size-3.5" />
                  <span>{t("language")}</span>
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={locale}
                  onValueChange={handleLocaleChange}
                >
                  {locales.map((item) => (
                    <DropdownMenuRadioItem key={item} value={item}>
                      {languageNames[item]}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <HeaderAddRecord people={people} />

          <div className="hidden sm:flex sm:items-center sm:gap-2">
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
          </div>

          <form action={`/${locale}/logout`} method="POST">
            <Button
              type="submit"
              size="icon"
              variant="ghost"
              title={t("keluar")}
              aria-label={t("keluar")}
            >
              <LogOut className="size-4" />
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}
