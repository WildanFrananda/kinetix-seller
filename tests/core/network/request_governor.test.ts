import { describe, expect, test } from "vitest"
import { RequestGovernor } from "../../../src/core/network/request_governor"

describe("RequestGovernor", () => {
  test("enforces token capacity and Retry-After bucket cooldowns", () => {
    let clock = 10_000
    const governor = new RequestGovernor({ capacity: 2, refillPerSecond: 1, now: () => clock })

    expect(governor.acquire("products").ok).toBe(true)
    expect(governor.acquire("products").ok).toBe(true)
    const empty = governor.acquire("products")
    expect(empty.ok).toBe(false)

    clock = 12_000
    expect(governor.acquire("products").ok).toBe(true)

    governor.recordRetryAfter("session_refresh", 15)
    const blocked = governor.acquire("session_refresh")
    expect(blocked).toEqual({ ok: false, failure: { kind: "rate_limited", retryAfterSeconds: 15 } })

    clock = 28_000
    expect(governor.remainingCooldownSeconds("session_refresh")).toBe(0)
    expect(governor.acquire("session_refresh").ok).toBe(true)
  })
})
