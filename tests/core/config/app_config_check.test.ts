import { describe, expect, test } from "vitest"
import { validateAppConfig } from "../../../src/core/config/app_config_check"

describe("validateAppConfig", () => {
  test("accepts valid web_bff configuration", () => {
    const result = validateAppConfig({
      mode: "web_bff",
      apiBaseUrl: "",
      wsBaseUrl: "",
      appCheckProvider: "none",
      environment: "production",
      appVersion: "0.1.0",
      isDebug: false
    })

    expect(result.ok).toBe(true)

    if (result.ok) {
      expect(result.value.apiBaseUrl).toBe("/bff/api")
      expect(result.value.wsBaseUrl).toBe("/bff/ws/v1/events")
    }
  })

  test("rejects missing, non-HTTPS, non-WSS, and release debug App Check native configs", () => {
    expect(
      validateAppConfig({
        mode: "native_bearer",
        apiBaseUrl: "",
        wsBaseUrl: "wss://api.example.invalid/ws/v1/events",
        appCheckProvider: "debug",
        environment: "lab",
        appVersion: "0.1.0",
        isDebug: true
      })
    ).toEqual({ ok: false, failure: { kind: "config", reason: "missing_api_base_url" } })

    expect(
      validateAppConfig({
        mode: "native_bearer",
        apiBaseUrl: "http://api.example.invalid",
        wsBaseUrl: "wss://api.example.invalid/ws/v1/events",
        appCheckProvider: "debug",
        environment: "lab",
        appVersion: "0.1.0",
        isDebug: true
      })
    ).toEqual({ ok: false, failure: { kind: "config", reason: "non_https_api_base_url" } })

    expect(
      validateAppConfig({
        mode: "native_bearer",
        apiBaseUrl: "https://api.example.invalid",
        wsBaseUrl: "ws://api.example.invalid/ws/v1/events",
        appCheckProvider: "debug",
        environment: "lab",
        appVersion: "0.1.0",
        isDebug: true
      })
    ).toEqual({ ok: false, failure: { kind: "config", reason: "non_wss_ws_base_url" } })

    expect(
      validateAppConfig({
        mode: "native_bearer",
        apiBaseUrl: "https://api.example.invalid",
        wsBaseUrl: "wss://api.example.invalid/ws/v1/events",
        appCheckProvider: "debug",
        environment: "production",
        appVersion: "0.1.0",
        isDebug: false
      })
    ).toEqual({ ok: false, failure: { kind: "config", reason: "debug_app_check_in_release" } })
  })

  test("accepts valid release native config with play_integrity", () => {
    const result = validateAppConfig({
      mode: "native_bearer",
      apiBaseUrl: "https://api.example.invalid/",
      wsBaseUrl: "wss://api.example.invalid/ws/v1/events/",
      appCheckProvider: "play_integrity",
      environment: "production",
      appVersion: "1.0.0",
      isDebug: false
    })

    expect(result.ok).toBe(true)

    if (result.ok) {
      expect(result.value.apiBaseUrl).toBe("https://api.example.invalid")
      expect(result.value.wsBaseUrl).toBe("wss://api.example.invalid/ws/v1/events")
      expect(result.value.appCheckProvider).toBe("play_integrity")
    }
  })
})
