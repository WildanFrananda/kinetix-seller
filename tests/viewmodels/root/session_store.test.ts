import { describe, expect, test } from "vitest"
import type { ValidatedAppConfig } from "../../../src/core/config/app_config.type"
import type { Failure } from "../../../src/core/failure/failure.type"
import { AppLogger } from "../../../src/core/logging/app_logger"
import { RequestGovernor } from "../../../src/core/network/request_governor"
import type { Result, Unit } from "../../../src/core/result/result"
import { err, ok, unit } from "../../../src/core/result/result"
import { asPrincipalId } from "../../../src/models/auth/principal_id.type"
import type { SessionIdentity } from "../../../src/models/auth/session_identity.type"
import type { AppLocale } from "../../../src/models/common/app_locale.type"
import type { ThemeMode } from "../../../src/models/common/theme_mode.type"
import type { SessionRepository } from "../../../src/repositories/auth/session_repository"
import type { PreferencesRepository } from "../../../src/repositories/preferences/preferences_repository"
import { RootStore } from "../../../src/viewmodels/root/root_store"

const testConfig: ValidatedAppConfig = {
  mode: "web_bff",
  apiBaseUrl: "/bff/api",
  wsBaseUrl: "/bff/ws/v1/events",
  appCheckProvider: "none",
  environment: "test",
  appVersion: "0.1.0",
  isDebug: true
}

class FakePreferencesRepository implements PreferencesRepository {
  cleared = 0

  async readTheme(): Promise<ThemeMode> {
    return "dark"
  }

  async saveTheme(): Promise<void> {
    return
  }

  async readLocale(): Promise<AppLocale> {
    return "en"
  }

  async saveLocale(): Promise<void> {
    return
  }

  async clearUserScoped(): Promise<void> {
    this.cleared += 1
  }
}

class FakeSessionRepository implements SessionRepository {
  restoreResult: Result<SessionIdentity | null, Failure> = ok(null)
  refreshResult: Result<SessionIdentity | null, Failure> = ok(null)

  async restoreSession(): Promise<Result<SessionIdentity | null, Failure>> {
    return this.restoreResult
  }

  async refreshSession(): Promise<Result<SessionIdentity | null, Failure>> {
    return this.refreshResult
  }

  async signOut(): Promise<Result<Unit, Failure>> {
    return ok(unit)
  }
}

describe("RootStore and SessionStore lifecycle", () => {
  test("restores customer session, upgrades role on refresh, and wipes user-scoped stores on logout", async () => {
    const sessionRepo = new FakeSessionRepository()
    const prefsRepo = new FakePreferencesRepository()
    sessionRepo.restoreResult = ok({
      principalId: asPrincipalId("p-1"),
      role: "customer",
      expiresAt: "2026-12-31T23:59:59Z"
    })

    sessionRepo.refreshResult = ok({
      principalId: asPrincipalId("p-1"),
      role: "seller",
      expiresAt: "2026-12-31T23:59:59Z"
    })

    const root = new RootStore({
      config: testConfig,
      logger: new AppLogger("test", () => undefined),
      governor: new RequestGovernor({ capacity: 10, refillPerSecond: 5 }),
      sessionRepository: sessionRepo,
      preferencesRepository: prefsRepo
    })

    await root.bootstrap()
    expect(root.sessionStore.state.status).toBe("signed_in")

    if (root.sessionStore.state.status === "signed_in") {
      expect(root.sessionStore.state.identity.role).toBe("customer")
    }

    root.realtimeStore.upsertJobStatus("ORD-1", "packed", 1000)
    root.commsStore.setUnreadCount(3)
    root.turnstileStore.openChallenge("/bff/turnstile/challenge")

    await root.sessionStore.refresh()
    expect(root.sessionStore.state.status).toBe("signed_in")

    if (root.sessionStore.state.status === "signed_in") {
      expect(root.sessionStore.state.identity.role).toBe("seller")
    }

    await root.sessionStore.logout()
    expect(root.sessionStore.state.status).toBe("signed_out")
    expect(root.realtimeStore.jobsByOrderNumber.size).toBe(0)
    expect(root.commsStore.unreadCount).toBe(0)
    expect(root.turnstileStore.state.status).toBe("idle")
    expect(prefsRepo.cleared).toBe(1)

    sessionRepo.refreshResult = err({ kind: "unauthorized", code: "SESSION_ENDED" })
    await root.sessionStore.refresh()
    expect(root.sessionStore.state.status).toBe("signed_out")

    root.dispose()
  })
})
