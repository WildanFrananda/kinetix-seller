import { Appearance } from "react-native"
import type { AppLocale } from "../../models/common/app_locale.type"
import type { ThemeMode } from "../../models/common/theme_mode.type"
import { parseThemeMode } from "../../models/common/theme_mode.type"
import type { PreferencesStorage } from "./preferences_storage.type"

class NativePreferencesStorage implements PreferencesStorage {
  private theme: ThemeMode | null = null
  private locale: AppLocale = "en"

  async readTheme(): Promise<ThemeMode> {
    if (this.theme !== null) {
      return this.theme
    }

    return parseThemeMode(Appearance.getColorScheme())
  }

  async writeTheme(mode: ThemeMode): Promise<void> {
    this.theme = mode
  }

  async readLocale(): Promise<AppLocale> {
    return this.locale
  }

  async writeLocale(locale: AppLocale): Promise<void> {
    this.locale = locale
  }

  async clearUserScoped(): Promise<void> {
    return
  }
}

export { NativePreferencesStorage }
