import { describe, expect, test } from "vitest"
import type { Failure } from "../../src/core/failure/failure.type"
import type { MessageKey } from "../../src/l10n/en/messages"
import { enMessages } from "../../src/l10n/en/messages"
import { mapFailureMessage } from "../../src/l10n/failure_message_mapper"
import { idMessages } from "../../src/l10n/id/messages"

function placeholdersOf(text: string): string[] {
  return [...text.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((match) => match[1] ?? "").sort()
}

describe("l10n EN/ID parity and exhaustive failure mapping", () => {
  test("EN and ID catalogues have identical keys, non-empty strings, and matching placeholders", () => {
    const enKeys = Object.keys(enMessages).sort() as MessageKey[]
    const idKeys = Object.keys(idMessages).sort() as MessageKey[]
    expect(idKeys).toEqual(enKeys)

    for (const key of enKeys) {
      const enText = enMessages[key]
      const idText = idMessages[key]
      expect(enText.trim().length).toBeGreaterThan(0)
      expect(idText.trim().length).toBeGreaterThan(0)
      expect(placeholdersOf(idText)).toEqual(placeholdersOf(enText))
    }
  })

  test("maps every Failure subtype to localized non-empty copy in EN and ID", () => {
    const failures: readonly Failure[] = [
      { kind: "network", transmitted: false },
      { kind: "timeout", transmitted: false },
      { kind: "unauthorized", code: "SESSION_ENDED" },
      { kind: "forbidden", code: "ROLE_REFUSED" },
      { kind: "validation", code: "INVALID_INPUT", fieldErrors: { email: "invalid" } },
      { kind: "rate_limited", retryAfterSeconds: 45 },
      { kind: "bot_challenge", code: "BOT_CHALLENGE_REQUIRED", challengeUrl: "/bff/turnstile/challenge" },
      { kind: "upgrade_required", minimumVersion: "1.2.0", storeUrl: "https://play.google.com/store" },
      { kind: "service_unavailable", code: "SESSION_STORE_UNAVAILABLE" },
      { kind: "conflict", code: "IDEMPOTENCY_IN_PROGRESS" },
      { kind: "not_found", code: "NOT_FOUND" },
      { kind: "config", reason: "missing_api_base_url" },
      { kind: "unexpected", code: "HTTP_500", statusCode: 500 }
    ]

    for (const failure of failures) {
      for (const locale of ["en", "id"] as const) {
        const rendered = mapFailureMessage(locale, failure)
        expect(rendered.trim().length).toBeGreaterThan(0)
        expect(rendered).not.toMatch(/\{[a-zA-Z0-9_]+\}/)
      }
    }
  })
})
