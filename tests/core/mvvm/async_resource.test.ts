import { describe, expect, test } from "vitest"
import { AsyncResource } from "../../../src/core/mvvm/async_resource"
import { err, ok } from "../../../src/core/result/result"

describe("AsyncResource", () => {
  test("loads data, deduplicates concurrent calls, respects stale window, and preserves data while refreshing", async () => {
    let clock = 1000
    let calls = 0
    const resource = new AsyncResource<string>({
      staleTimeMs: 5000,
      now: () => clock
    })

    const first = resource.load(async () => {
      calls += 1
      return ok("v1")
    })

    const duplicate = resource.load(async () => {
      calls += 1
      return ok("v2")
    })

    await Promise.all([first, duplicate])
    expect(calls).toBe(1)
    expect(resource.status).toBe("ready")
    expect(resource.data).toBe("v1")

    clock = 2000
    await resource.load(async () => {
      calls += 1
      return ok("v2")
    })

    expect(calls).toBe(1)

    clock = 7000
    let observedStatusDuringRefresh = ""
    await resource.load(async () => {
      calls += 1
      observedStatusDuringRefresh = resource.status

      return err({ kind: "network", transmitted: false })
    })

    expect(calls).toBe(2)
    expect(observedStatusDuringRefresh).toBe("refreshing")
    expect(resource.data).toBe("v1")
    expect(resource.status).toBe("ready")
    expect(resource.failure).toEqual({ kind: "network", transmitted: false })

    resource.dispose()
  })
})
