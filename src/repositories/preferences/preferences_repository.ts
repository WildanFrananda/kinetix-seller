import type { AppLocale } from "../../models/common/app_locale.type"
import type { ThemeMode } from "../../models/common/theme_mode.type"

type PreferencesRepository = {
  readTheme(): Promise<ThemeMode>
  saveTheme(mode: ThemeMode): Promise<void>
  readLocale(): Promise<AppLocale>
  saveLocale(locale: AppLocale): Promise<void>
  clearUserScoped(): Promise<void>
}

export type { PreferencesRepository }
