import { makeAutoObservable, runInAction } from "mobx"
import type { AppLocale } from "../../models/common/app_locale.type"
import type { ThemeMode } from "../../models/common/theme_mode.type"
import type { PreferencesRepository } from "../../repositories/preferences/preferences_repository"

class PreferencesStore {
  theme: ThemeMode = "dark"
  locale: AppLocale = "en"
  hydrated = false

  private readonly repository: PreferencesRepository

  constructor(repository: PreferencesRepository) {
    this.repository = repository
    makeAutoObservable<PreferencesStore, "repository">(this, { repository: false }, { autoBind: true })
  }

  async hydrate(): Promise<void> {
    const [theme, locale] = await Promise.all([this.repository.readTheme(), this.repository.readLocale()])

    runInAction(() => {
      this.theme = theme
      this.locale = locale
      this.hydrated = true
    })
  }

  async setTheme(mode: ThemeMode): Promise<void> {
    runInAction(() => {
      this.theme = mode
    })

    await this.repository.saveTheme(mode)
  }

  async toggleTheme(): Promise<void> {
    await this.setTheme(this.theme === "dark" ? "light" : "dark")
  }

  async setLocale(locale: AppLocale): Promise<void> {
    runInAction(() => {
      this.locale = locale
    })

    await this.repository.saveLocale(locale)
  }

  async toggleLocale(): Promise<void> {
    await this.setLocale(this.locale === "en" ? "id" : "en")
  }

  async clearUserScoped(): Promise<void> {
    await this.repository.clearUserScoped()
  }
}

export { PreferencesStore }
