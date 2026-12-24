try {
  const stored = localStorage.getItem("theme")
  const theme =
    stored === "light" || stored === "dark"
      ? stored
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
  document.documentElement.classList.add(theme)
  document.documentElement.style.colorScheme = theme
} catch {
  // The theme provider applies the system theme after hydration.
}
