const ringTimeoutSeconds = 40
const maxCallDurationSeconds = 1800

type CallPhase = "idle" | "ringing_outgoing" | "ringing_incoming" | "connecting" | "active" | "ended"

type CallEndReason = "hangup" | "declined" | "ring_timeout" | "duration_cap" | "media_error"

type CallSnapshot = {
  readonly phase: CallPhase
  readonly callId: string | null
  readonly startedAtMs: number | null
  readonly connectedAtMs: number | null
  readonly endReason: CallEndReason | null
}

type CallEvent =
  | { readonly type: "start_outgoing"; readonly callId: string; readonly atMs: number }
  | { readonly type: "receive_incoming"; readonly callId: string; readonly atMs: number }
  | { readonly type: "accept"; readonly atMs: number }
  | { readonly type: "media_connected"; readonly atMs: number }
  | { readonly type: "tick"; readonly atMs: number }
  | { readonly type: "hangup" }
  | { readonly type: "decline" }
  | { readonly type: "media_error" }
  | { readonly type: "reset" }

const initialCallSnapshot: CallSnapshot = {
  phase: "idle",
  callId: null,
  startedAtMs: null,
  connectedAtMs: null,
  endReason: null
}

function transitionCallState(state: CallSnapshot, event: CallEvent): CallSnapshot {
  switch (event.type) {
    case "start_outgoing":
      if (state.phase !== "idle" && state.phase !== "ended") {
        return state
      }

      return {
        phase: "ringing_outgoing",
        callId: event.callId,
        startedAtMs: event.atMs,
        connectedAtMs: null,
        endReason: null
      }

    case "receive_incoming":
      if (state.phase !== "idle" && state.phase !== "ended") {
        return state
      }

      return {
        phase: "ringing_incoming",
        callId: event.callId,
        startedAtMs: event.atMs,
        connectedAtMs: null,
        endReason: null
      }

    case "accept":
      if (state.phase !== "ringing_incoming" && state.phase !== "ringing_outgoing") {
        return state
      }

      return {
        ...state,
        phase: "connecting"
      }

    case "media_connected":
      if (state.phase !== "connecting") {
        return state
      }

      return {
        ...state,
        phase: "active",
        connectedAtMs: event.atMs
      }

    case "tick": {
      if (
        (state.phase === "ringing_outgoing" || state.phase === "ringing_incoming") &&
        state.startedAtMs !== null &&
        event.atMs - state.startedAtMs >= ringTimeoutSeconds * 1000
      ) {
        return { ...state, phase: "ended", endReason: "ring_timeout" }
      }

      if (
        state.phase === "active" &&
        state.connectedAtMs !== null &&
        event.atMs - state.connectedAtMs >= maxCallDurationSeconds * 1000
      ) {
        return { ...state, phase: "ended", endReason: "duration_cap" }
      }

      return state
    }

    case "hangup":
      return { ...state, phase: "ended", endReason: "hangup" }

    case "decline":
      return { ...state, phase: "ended", endReason: "declined" }

    case "media_error":
      return { ...state, phase: "ended", endReason: "media_error" }

    case "reset":
      return initialCallSnapshot
  }
}

export type { CallEndReason, CallEvent, CallPhase, CallSnapshot }
export { initialCallSnapshot, maxCallDurationSeconds, ringTimeoutSeconds, transitionCallState }
