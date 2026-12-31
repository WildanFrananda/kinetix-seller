type AppLocale = "en" | "id"

function parseAppLocale(raw: string | null | undefined): AppLocale {
  if (raw?.toLowerCase().startsWith("id")) {
    return "id"
  }

  return "en"
}

export type { AppLocale }
export { parseAppLocale }
