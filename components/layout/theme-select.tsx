"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export function ThemeSelect() {
  const { setTheme, theme } = useTheme()

  return (
    <Select value={theme ?? "system"} onValueChange={setTheme}>
      <SelectTrigger
        className="w-9 px-0 sm:w-[132px] sm:px-3"
        aria-label="Tema tampilan"
      >
        <Monitor className="sm:hidden" />
        <SelectValue className="sr-only sm:not-sr-only" />
      </SelectTrigger>
      <SelectContent align="end">
        <SelectItem value="system">
          <Monitor />
          Sistem
        </SelectItem>
        <SelectItem value="light">
          <Sun />
          Terang
        </SelectItem>
        <SelectItem value="dark">
          <Moon />
          Gelap
        </SelectItem>
      </SelectContent>
    </Select>
  )
}
