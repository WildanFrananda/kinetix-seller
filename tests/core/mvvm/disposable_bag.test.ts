import { describe, expect, test } from "vitest"
import { DisposableBag } from "../../../src/core/mvvm/disposable_bag"

describe("DisposableBag", () => {
  test("aborts controllers, clears intervals, and runs disposers in LIFO order", () => {
    const bag = new DisposableBag()
    const order: string[] = []
    const controller = bag.trackAbortController()
    bag.trackInterval(() => {
      order.push("tick")
    }, 60_000)

    bag.add(() => order.push("first"))
    bag.add(() => order.push("second"))

    bag.dispose()
    bag.dispose()

    expect(bag.isDisposed).toBe(true)
    expect(controller.signal.aborted).toBe(true)
    expect(order).toEqual(["second", "first"])

    let immediateRan = false
    bag.add(() => {
      immediateRan = true
    })

    expect(immediateRan).toBe(true)
  })
})
