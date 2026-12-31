import type { AppLocale } from "../../models/common/app_locale.type"
import type { ThemeMode } from "../../models/common/theme_mode.type"
import type { PreferencesStorage } from "../../services/storage/preferences_storage.type"
import type { PreferencesRepository } from "./preferences_repository"

class PreferencesRepositoryImpl implements PreferencesRepository {
  private readonly storage: PreferencesStorage

  constructor(storage: PreferencesStorage) {
    this.storage = storage
  }

  readTheme(): Promise<ThemeMode> {
    return this.storage.readTheme()
  }

  saveTheme(mode: ThemeMode): Promise<void> {
    return this.storage.writeTheme(mode)
  }

  readLocale(): Promise<AppLocale> {
    return this.storage.readLocale()
  }

  saveLocale(locale: AppLocale): Promise<void> {
    return this.storage.writeLocale(locale)
  }

  clearUserScoped(): Promise<void> {
    return this.storage.clearUserScoped()
  }
}

export { PreferencesRepositoryImpl }
