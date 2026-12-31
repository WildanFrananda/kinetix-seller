import type { AppLocale } from "../../models/common/app_locale.type"
import { parseAppLocale } from "../../models/common/app_locale.type"
import type { ThemeMode } from "../../models/common/theme_mode.type"
import { parseThemeMode } from "../../models/common/theme_mode.type"
import type { PreferencesStorage } from "./preferences_storage.type"

const themeKey = "kx-theme"
const localeKey = "kx-locale"

class WebPreferencesStorage implements PreferencesStorage {
  async readTheme(): Promise<ThemeMode> {
    try {
      const stored = window.localStorage.getItem(themeKey)
      if (stored === "light" || stored === "dark") {
        return stored
      }

      const attr = document.documentElement.dataset.theme

      return parseThemeMode(attr)
    } catch {
      return "dark"
    }
  }

  async writeTheme(mode: ThemeMode): Promise<void> {
    document.documentElement.dataset.theme = mode

    try {
      window.localStorage.setItem(themeKey, mode)
    } catch {
      return
    }
  }

  async readLocale(): Promise<AppLocale> {
    try {
      const stored = window.localStorage.getItem(localeKey)
      if (stored !== null) {
        return parseAppLocale(stored)
      }

      return parseAppLocale(window.navigator.language)
    } catch {
      return "en"
    }
  }

  async writeLocale(locale: AppLocale): Promise<void> {
    document.documentElement.lang = locale

    try {
      window.localStorage.setItem(localeKey, locale)
    } catch {
      return
    }
  }

  async clearUserScoped(): Promise<void> {
    return
  }
}

export { WebPreferencesStorage }
