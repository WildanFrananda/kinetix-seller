type ThemeMode = "dark" | "light"

function parseThemeMode(raw: string | null | undefined): ThemeMode {
  return raw === "light" ? "light" : "dark"
}

export type { ThemeMode }
export { parseThemeMode }
