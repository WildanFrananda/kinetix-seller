import type { RawAppConfig } from "../core/config/app_config.type"
import { validateAppConfig } from "../core/config/app_config_check"
import type { ConfigFailure } from "../core/failure/config_failure.type"
import { AppLogger } from "../core/logging/app_logger"
import { configureMobx } from "../core/mvvm/mobx_config"
import { RequestGovernor } from "../core/network/request_governor"
import type { Result } from "../core/result/result"
import { err, ok } from "../core/result/result"
import { SessionRepositoryImpl } from "../repositories/auth/session_repository_impl"
import { PreferencesRepositoryImpl } from "../repositories/preferences/preferences_repository_impl"
import { RootStore } from "../viewmodels/root/root_store"
import { createPlatformAdapters, readRawPlatformConfig } from "./create_adapters"

function createRootStore(overrideRawConfig?: RawAppConfig): Result<RootStore, ConfigFailure> {
  configureMobx()

  const rawConfig = overrideRawConfig ?? readRawPlatformConfig()
  const validated = validateAppConfig(rawConfig)
  if (!validated.ok) {
    return err(validated.failure)
  }

  const logger = new AppLogger("kinetix.seller")
  const governor = new RequestGovernor({ capacity: 30, refillPerSecond: 10 })
  const adapters = createPlatformAdapters(validated.value, governor)
  const sessionRepository = new SessionRepositoryImpl(adapters.authSession)
  const preferencesRepository = new PreferencesRepositoryImpl(adapters.preferencesStorage)

  return ok(
    new RootStore({
      config: validated.value,
      logger,
      governor,
      sessionRepository,
      preferencesRepository
    })
  )
}

export { createRootStore }
