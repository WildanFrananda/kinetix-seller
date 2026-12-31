import type { RawAppConfig } from "../../core/config/app_config.type"
import type { RuntimeConfigPort } from "./runtime_config_port.type"

class WebRuntimeConfigProvider implements RuntimeConfigPort {
  readRawConfig(): RawAppConfig {
    const version =
      typeof import.meta.env.VITE_APP_VERSION === "string" && import.meta.env.VITE_APP_VERSION.trim().length > 0
        ? import.meta.env.VITE_APP_VERSION.trim()
        : "0.1.0"

    return {
      mode: "web_bff",
      apiBaseUrl: "/bff/api",
      wsBaseUrl: "/bff/ws/v1/events",
      appCheckProvider: "none",
      environment: import.meta.env.MODE ?? "web",
      appVersion: version,
      isDebug: Boolean(import.meta.env.DEV)
    }
  }
}

export { WebRuntimeConfigProvider }
