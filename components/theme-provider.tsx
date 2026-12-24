"use client"

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react"

type Theme = "light" | "dark" | "system"
type ResolvedTheme = Exclude<Theme, "system">

type ThemeContextValue = {
  theme: Theme
  resolvedTheme: ResolvedTheme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
let fallbackTheme: Theme = "system"

const subscribeToNothing = () => () => {}
const isClient = () => false
const isServer = () => true

export function ThemeInit({ children }: { children: React.ReactNode }) {
  const renderScript = useSyncExternalStore(
    subscribeToNothing,
    isClient,
    isServer
  )
  return renderScript ? children : null
}

function readTheme(): Theme {
  try {
    const value = localStorage.getItem("theme")
    return value === "light" || value === "dark" ? value : "system"
  } catch {
    return fallbackTheme
  }
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme !== "system") return theme
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

function subscribe(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)")
  window.addEventListener("storage", callback)
  window.addEventListener("catatkas-theme", callback)
  media.addEventListener("change", callback)
  return () => {
    window.removeEventListener("storage", callback)
    window.removeEventListener("catatkas-theme", callback)
    media.removeEventListener("change", callback)
  }
}

function getResolvedTheme() {
  return resolveTheme(readTheme())
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(
    subscribe,
    readTheme,
    () => "system" as const
  )
  const resolvedTheme = useSyncExternalStore(
    subscribe,
    getResolvedTheme,
    () => "light" as const
  )

  useEffect(() => {
    function applyTheme() {
      const resolved = getResolvedTheme()
      document.documentElement.classList.remove("light", "dark")
      document.documentElement.classList.add(resolved)
      document.documentElement.style.colorScheme = resolved
    }
    applyTheme()
  }, [resolvedTheme])

  function setTheme(value: Theme) {
    fallbackTheme = value
    try {
      localStorage.setItem("theme", value)
    } catch {
      // The current page can still use the selected theme.
    }
    window.dispatchEvent(new Event("catatkas-theme"))
  }

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error("useTheme must be used within ThemeProvider")
  return context
}
