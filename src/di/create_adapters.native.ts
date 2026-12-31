import type { ValidatedAppConfig } from "../core/config/app_config.type"
import type { RequestGovernor } from "../core/network/request_governor"
import { BearerSessionService } from "../services/auth/bearer_session_service.native"
import { NativeRuntimeConfigProvider } from "../services/config/runtime_config_provider.native"
import { NativePreferencesStorage } from "../services/storage/preferences_storage.native"
import { BearerApiTransport } from "../services/transport/bearer_api_transport.native"
import type { PlatformAdapters } from "./platform_adapters.type"

function readRawPlatformConfig(): ReturnType<NativeRuntimeConfigProvider["readRawConfig"]> {
  return new NativeRuntimeConfigProvider().readRawConfig()
}

function createPlatformAdapters(config: ValidatedAppConfig, governor: RequestGovernor): PlatformAdapters {
  const transport = new BearerApiTransport(config, governor)
  const authSession = new BearerSessionService()
  const preferencesStorage = new NativePreferencesStorage()
  const runtimeConfig = new NativeRuntimeConfigProvider()

  return {
    platform: "native",
    runtimeConfig,
    transport,
    authSession,
    preferencesStorage
  }
}

export { createPlatformAdapters, readRawPlatformConfig }
