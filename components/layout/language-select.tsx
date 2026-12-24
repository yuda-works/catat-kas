"use client"

import { Languages } from "lucide-react"
import { useParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { type Locale, locales } from "@/i18n/constants"
import { usePathname, useRouter } from "@/i18n/navigation"

const names: Record<Locale, string> = { id: "Bahasa Indonesia", en: "English" }

export function LanguageSelect() {
  const locale = useLocale()
  const t = useTranslations("ui")
  const pathname = usePathname()
  const params = useParams<{ id?: string }>()
  const router = useRouter()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("language")}
        >
          <Languages className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            if (locales.some((item) => item === value)) {
              const query = Object.fromEntries(
                new URLSearchParams(window.location.search)
              )
              const options = { locale: value as Locale }

              if (pathname === "/records/[id]" && params.id) {
                router.replace(
                  { pathname, params: { id: params.id }, query },
                  options
                )
              } else if (
                pathname === "/" ||
                pathname === "/login" ||
                pathname === "/records" ||
                pathname === "/people"
              ) {
                router.replace({ pathname, query }, options)
              }
            }
          }}
        >
          {locales.map((item) => (
            <DropdownMenuRadioItem key={item} value={item}>
              {names[item]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
