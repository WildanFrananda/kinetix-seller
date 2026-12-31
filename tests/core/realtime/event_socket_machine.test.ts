import { describe, expect, test } from "vitest"
import {
  backoffDelayMs,
  initialSocketSnapshot,
  transitionEventSocket
} from "../../../src/core/realtime/event_socket_machine"

describe("EventSocketMachine", () => {
  test("transitions across connect, open, reconnect backoff, pause, resume, and disconnect", () => {
    let state = transitionEventSocket(initialSocketSnapshot, { type: "connect" })
    expect(state.phase).toBe("connecting")

    state = transitionEventSocket(state, { type: "open", atMs: 1000 })
    expect(state.phase).toBe("connected")
    expect(state.attempt).toBe(0)

    state = transitionEventSocket(state, { type: "close", reconnectable: true })
    expect(state.phase).toBe("reconnecting")
    expect(state.attempt).toBe(1)
    expect(state.nextRetryMs).toBe(backoffDelayMs(1))

    state = transitionEventSocket(state, { type: "pause" })
    expect(state.phase).toBe("paused")

    state = transitionEventSocket(state, { type: "resume" })
    expect(state.phase).toBe("connecting")

    state = transitionEventSocket(state, { type: "disconnect" })
    expect(state).toEqual(initialSocketSnapshot)
  })
})
