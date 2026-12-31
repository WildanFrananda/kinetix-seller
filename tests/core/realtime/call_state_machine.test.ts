import { describe, expect, test } from "vitest"
import {
  initialCallSnapshot,
  maxCallDurationSeconds,
  ringTimeoutSeconds,
  transitionCallState
} from "../../../src/core/realtime/call_state_machine"

describe("CallStateMachine", () => {
  test("enforces 40s ring timeout and 30m active duration cap", () => {
    const ringing = transitionCallState(initialCallSnapshot, {
      type: "start_outgoing",
      callId: "call-1",
      atMs: 1000
    })

    const timedOut = transitionCallState(ringing, {
      type: "tick",
      atMs: 1000 + ringTimeoutSeconds * 1000
    })

    expect(timedOut.phase).toBe("ended")
    expect(timedOut.endReason).toBe("ring_timeout")

    const incoming = transitionCallState(initialCallSnapshot, {
      type: "receive_incoming",
      callId: "call-2",
      atMs: 2000
    })

    const connecting = transitionCallState(incoming, { type: "accept", atMs: 3000 })
    const active = transitionCallState(connecting, { type: "media_connected", atMs: 4000 })
    expect(active.phase).toBe("active")

    const capped = transitionCallState(active, {
      type: "tick",
      atMs: 4000 + maxCallDurationSeconds * 1000
    })

    expect(capped.phase).toBe("ended")
    expect(capped.endReason).toBe("duration_cap")
  })
})
