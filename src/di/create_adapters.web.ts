import type { ValidatedAppConfig } from "../core/config/app_config.type"
import type { RequestGovernor } from "../core/network/request_governor"
import { BffSessionService } from "../services/auth/bff_session_service.web"
import { WebRuntimeConfigProvider } from "../services/config/runtime_config_provider.web"
import { WebPreferencesStorage } from "../services/storage/preferences_storage.web"
import { BffApiTransport } from "../services/transport/bff_api_transport.web"
import type { PlatformAdapters } from "./platform_adapters.type"

function readRawPlatformConfig(): ReturnType<WebRuntimeConfigProvider["readRawConfig"]> {
  return new WebRuntimeConfigProvider().readRawConfig()
}

function createPlatformAdapters(_config: ValidatedAppConfig, governor: RequestGovernor): PlatformAdapters {
  const transport = new BffApiTransport(governor)
  const authSession = new BffSessionService(transport)
  const preferencesStorage = new WebPreferencesStorage()
  const runtimeConfig = new WebRuntimeConfigProvider()

  return {
    platform: "web",
    runtimeConfig,
    transport,
    authSession,
    preferencesStorage
  }
}

export { createPlatformAdapters, readRawPlatformConfig }
