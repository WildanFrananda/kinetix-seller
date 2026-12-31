import { describe, expect, test } from "vitest"
import { decodeSessionViewDto } from "../../src/dto/auth/session_view.dto"
import { decodeApiErrorResponse } from "../../src/dto/common/api_error_response.dto"

describe("DTO wire contract decoding", () => {
  test("decodes authenticated and unauthenticated Edge SessionView payloads", () => {
    const signedIn = decodeSessionViewDto({
      authenticated: true,
      role: "seller",
      principalId: "0195a000-0000-7000-8000-000000000001",
      expiresAt: "2026-12-31T23:59:59Z"
    })

    expect(signedIn).toEqual({
      authenticated: true,
      role: "seller",
      principalId: "0195a000-0000-7000-8000-000000000001",
      expiresAt: "2026-12-31T23:59:59Z"
    })

    const signedOut = decodeSessionViewDto({ authenticated: false })
    expect(signedOut).toEqual({ authenticated: false })

    expect(decodeSessionViewDto({ authenticated: true, role: "seller" })).toBeNull()
    expect(decodeSessionViewDto(null)).toBeNull()
  })

  test("decodes Edge error envelopes with optional and absent fields", () => {
    const challenge = decodeApiErrorResponse({
      error: "BOT_CHALLENGE_REQUIRED",
      challengeUrl: "/bff/turnstile/challenge",
      requestId: "req-123"
    })

    expect(challenge?.error).toBe("BOT_CHALLENGE_REQUIRED")
    expect(challenge?.challengeUrl).toBe("/bff/turnstile/challenge")

    const upgrade = decodeApiErrorResponse({
      code: "UPGRADE_REQUIRED",
      minimumVersion: "1.0.0",
      storeUrl: "https://play.google.com/store/apps/details?id=com.kinetix.seller"
    })

    expect(upgrade?.minimumVersion).toBe("1.0.0")

    const emptyObject = decodeApiErrorResponse({})
    expect(emptyObject).toEqual({})

    expect(decodeApiErrorResponse("plain-text")).toBeNull()
  })
})
