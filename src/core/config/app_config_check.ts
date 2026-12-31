import type { ConfigFailure } from "../failure/config_failure.type"
import type { Result } from "../result/result"
import { err, ok } from "../result/result"
import type { AppCheckProvider, RawAppConfig, ValidatedAppConfig } from "./app_config.type"

const validProviders = new Set<AppCheckProvider>(["none", "debug", "play_integrity", "app_attest"])

function parseUrl(raw: string): URL | null {
  try {
    return new URL(raw)
  } catch {
    return null
  }
}

function normalizeUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, "")
}

function parseProvider(raw: string): AppCheckProvider | null {
  const normalized = raw.trim().toLowerCase()
  if (validProviders.has(normalized as AppCheckProvider)) {
    return normalized as AppCheckProvider
  }

  return null
}

function validateAppConfig(raw: RawAppConfig): Result<ValidatedAppConfig, ConfigFailure> {
  const appVersion = raw.appVersion.trim()
  if (appVersion.length === 0) {
    return err({ kind: "config", reason: "missing_app_version" })
  }

  if (raw.mode === "web_bff") {
    return ok({
      mode: "web_bff",
      apiBaseUrl: "/bff/api",
      wsBaseUrl: "/bff/ws/v1/events",
      appCheckProvider: "none",
      environment: raw.environment.trim() || "web",
      appVersion,
      isDebug: raw.isDebug
    })
  }

  const apiBaseUrl = normalizeUrl(raw.apiBaseUrl)
  if (apiBaseUrl.length === 0) {
    return err({ kind: "config", reason: "missing_api_base_url" })
  }

  const parsedApi = parseUrl(apiBaseUrl)
  if (parsedApi === null) {
    return err({ kind: "config", reason: "invalid_api_base_url" })
  }

  if (parsedApi.protocol !== "https:") {
    return err({ kind: "config", reason: "non_https_api_base_url" })
  }

  const wsBaseUrl = normalizeUrl(raw.wsBaseUrl)
  if (wsBaseUrl.length === 0) {
    return err({ kind: "config", reason: "missing_ws_base_url" })
  }

  const parsedWs = parseUrl(wsBaseUrl)
  if (parsedWs === null) {
    return err({ kind: "config", reason: "invalid_ws_base_url" })
  }

  if (parsedWs.protocol !== "wss:") {
    return err({ kind: "config", reason: "non_wss_ws_base_url" })
  }

  const provider = parseProvider(raw.appCheckProvider)
  if (provider === null) {
    return err({ kind: "config", reason: "missing_app_check_provider" })
  }

  if (!raw.isDebug && (provider === "debug" || provider === "none")) {
    return err({ kind: "config", reason: "debug_app_check_in_release" })
  }

  return ok({
    mode: "native_bearer",
    apiBaseUrl,
    wsBaseUrl,
    appCheckProvider: provider,
    environment: raw.environment.trim() || "production",
    appVersion,
    isDebug: raw.isDebug
  })
}

export { validateAppConfig }
