import type { ValidatedAppConfig } from "../../core/config/app_config.type"
import type { AppLogger } from "../../core/logging/app_logger"
import type { RequestGovernor } from "../../core/network/request_governor"
import type { SessionRepository } from "../../repositories/auth/session_repository"
import type { PreferencesRepository } from "../../repositories/preferences/preferences_repository"
import { CommsStore } from "./comms_store"
import { PreferencesStore } from "./preferences_store"
import { RealtimeStore } from "./realtime_store"
import { SessionStore } from "./session_store"
import { TurnstileStore } from "./turnstile_store"
import type { UserStateResetter } from "./user_state_resetter.type"

type RootStoreDeps = {
  readonly config: ValidatedAppConfig
  readonly logger: AppLogger
  readonly governor: RequestGovernor
  readonly sessionRepository: SessionRepository
  readonly preferencesRepository: PreferencesRepository
}

class RootStore implements UserStateResetter {
  readonly config: ValidatedAppConfig
  readonly logger: AppLogger
  readonly governor: RequestGovernor
  readonly sessionStore: SessionStore
  readonly turnstileStore: TurnstileStore
  readonly realtimeStore: RealtimeStore
  readonly commsStore: CommsStore
  readonly preferencesStore: PreferencesStore

  constructor(deps: RootStoreDeps) {
    this.config = deps.config
    this.logger = deps.logger
    this.governor = deps.governor
    this.turnstileStore = new TurnstileStore()
    this.realtimeStore = new RealtimeStore()
    this.commsStore = new CommsStore()
    this.preferencesStore = new PreferencesStore(deps.preferencesRepository)
    this.sessionStore = new SessionStore(deps.sessionRepository, deps.logger, this)
  }

  async bootstrap(): Promise<void> {
    await Promise.all([this.preferencesStore.hydrate(), this.sessionStore.restore()])
  }

  resetUserState(): void {
    this.turnstileStore.reset()
    this.realtimeStore.reset()
    this.commsStore.reset()
    this.governor.reset()
    void this.preferencesStore.clearUserScoped()
  }

  dispose(): void {
    this.sessionStore.dispose()
    this.resetUserState()
  }
}

export type { RootStoreDeps }
export { RootStore }
