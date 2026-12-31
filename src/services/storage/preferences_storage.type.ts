import type { AppLocale } from "../../models/common/app_locale.type"
import type { ThemeMode } from "../../models/common/theme_mode.type"

type PreferencesStorage = {
  readTheme(): Promise<ThemeMode>
  writeTheme(mode: ThemeMode): Promise<void>
  readLocale(): Promise<AppLocale>
  writeLocale(locale: AppLocale): Promise<void>
  clearUserScoped(): Promise<void>
}

export type { PreferencesStorage }
