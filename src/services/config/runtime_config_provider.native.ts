import { NativeModules } from "react-native"
import type { RawAppConfig } from "../../core/config/app_config.type"
import type { RuntimeConfigPort } from "./runtime_config_port.type"

type NativeRuntimeConstants = {
  readonly apiBaseUrl?: unknown
  readonly wsBaseUrl?: unknown
  readonly appCheckProvider?: unknown
  readonly environment?: unknown
  readonly appVersion?: unknown
  readonly isDebug?: unknown
}

function readStringField(value: unknown): string {
  return typeof value === "string" ? value : ""
}

class NativeRuntimeConfigProvider implements RuntimeConfigPort {
  readRawConfig(): RawAppConfig {
    const moduleRecord = NativeModules.KinetixRuntimeConfig as NativeRuntimeConstants | undefined
    const isDebug = typeof moduleRecord?.isDebug === "boolean" ? moduleRecord.isDebug : Boolean(__DEV__)

    return {
      mode: "native_bearer",
      apiBaseUrl: readStringField(moduleRecord?.apiBaseUrl),
      wsBaseUrl: readStringField(moduleRecord?.wsBaseUrl),
      appCheckProvider: readStringField(moduleRecord?.appCheckProvider),
      environment: readStringField(moduleRecord?.environment),
      appVersion: readStringField(moduleRecord?.appVersion) || "0.1.0",
      isDebug
    }
  }
}

export { NativeRuntimeConfigProvider }
