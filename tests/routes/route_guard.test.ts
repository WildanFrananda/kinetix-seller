import { describe, expect, test } from "vitest"
import { resolveAllowedRoute } from "../../src/routes/route_guard"

describe("resolveAllowedRoute", () => {
  test("enforces public, MFA, customer onboarding, and seller workspace guards", () => {
    expect(resolveAllowedRoute({ name: "overview" }, null, false)).toEqual({ name: "sign_in" })
    expect(resolveAllowedRoute({ name: "sign_up" }, null, false)).toEqual({ name: "sign_up" })
    expect(resolveAllowedRoute({ name: "overview" }, "seller", true)).toEqual({ name: "two_factor" })
    expect(resolveAllowedRoute({ name: "packing" }, "customer", false)).toEqual({ name: "onboarding" })
    expect(resolveAllowedRoute({ name: "security" }, "customer", false)).toEqual({ name: "security" })
    expect(resolveAllowedRoute({ name: "onboarding" }, "seller", false)).toEqual({ name: "overview" })
    expect(resolveAllowedRoute({ name: "packing" }, "seller", false)).toEqual({ name: "packing" })
    expect(resolveAllowedRoute({ name: "update_required" }, "seller", true)).toEqual({ name: "update_required" })
  })
})
