type AppCheckProvider = "none" | "debug" | "play_integrity" | "app_attest"

type AppRuntimeMode = "web_bff" | "native_bearer"

type RawAppConfig = {
  readonly mode: AppRuntimeMode
  readonly apiBaseUrl: string
  readonly wsBaseUrl: string
  readonly appCheckProvider: string
  readonly environment: string
  readonly appVersion: string
  readonly isDebug: boolean
}

type ValidatedAppConfig = {
  readonly mode: AppRuntimeMode
  readonly apiBaseUrl: string
  readonly wsBaseUrl: string
  readonly appCheckProvider: AppCheckProvider
  readonly environment: string
  readonly appVersion: string
  readonly isDebug: boolean
}

export type { AppCheckProvider, AppRuntimeMode, RawAppConfig, ValidatedAppConfig }
