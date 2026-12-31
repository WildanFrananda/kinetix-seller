import { NativeModules } from "react-native"
import { validateAppConfig } from "../../src/core/config/app_config_check"
import { NativeRuntimeConfigProvider } from "../../src/services/config/runtime_config_provider.native"

describe("NativeRuntimeConfigProvider", () => {
  afterEach(() => {
    delete NativeModules.KinetixRuntimeConfig
  })

  test("reads native build config constants and validates fail-fast rules", () => {
    NativeModules.KinetixRuntimeConfig = {
      apiBaseUrl: "https://api.example.invalid",
      wsBaseUrl: "wss://api.example.invalid/ws/v1/events",
      appCheckProvider: "play_integrity",
      environment: "production",
      appVersion: "0.1.0",
      isDebug: false
    }

    const raw = new NativeRuntimeConfigProvider().readRawConfig()
    const validated = validateAppConfig(raw)

    expect(validated.ok).toBe(true)

    if (validated.ok) {
      expect(validated.value.mode).toBe("native_bearer")
      expect(validated.value.apiBaseUrl).toBe("https://api.example.invalid")
    }
  })

  test("fails fast when native build config omits required URLs", () => {
    NativeModules.KinetixRuntimeConfig = {
      apiBaseUrl: "",
      wsBaseUrl: "",
      appCheckProvider: "debug",
      environment: "lab",
      appVersion: "0.1.0",
      isDebug: true
    }

    const raw = new NativeRuntimeConfigProvider().readRawConfig()
    const validated = validateAppConfig(raw)

    expect(validated).toEqual({
      ok: false,
      failure: { kind: "config", reason: "missing_api_base_url" }
    })
  })
})
