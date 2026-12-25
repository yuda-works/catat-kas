"use client"

import { WalletCards } from "lucide-react"
import { useTranslations } from "next-intl"

import { LanguageSelect } from "@/components/layout/language-select"
import { ThemeSelect } from "@/components/layout/theme-select"

export function PublicHeader() {
  const t = useTranslations("ui")

  return (
    <header className="bg-background text-foreground sticky top-0 z-50 border-b">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:gap-4 sm:px-6">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg">
            <WalletCards aria-hidden="true" className="size-5" />
          </div>
          <div>
            <p className="text-sm font-bold">CatatKas</p>
            <p className="text-muted-foreground text-[10px]">
              {t("pencatatanUtangPiutang")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSelect />
          <ThemeSelect />
        </div>
      </div>
    </header>
  )
}
