"use client"

import { Moon, Sun } from "lucide-react"
import { useTranslations } from "next-intl"

import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"

export function ThemeSelect() {
  const t = useTranslations("ui")

  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"
  const nextTheme = isDark ? "light" : "dark"

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={isDark ? t("gantiKeTemaTerang") : t("gantiKeTemaGelap")}
      title={isDark ? t("gantiKeTemaTerang") : t("gantiKeTemaGelap")}
      onClick={() => setTheme(nextTheme)}
    >
      {isDark ? <Sun /> : <Moon />}
    </Button>
  )
}
