type EventSocketPhase = "disconnected" | "connecting" | "connected" | "reconnecting" | "paused"

type EventSocketSnapshot = {
  readonly phase: EventSocketPhase
  readonly attempt: number
  readonly nextRetryMs: number | null
  readonly lastPongAtMs: number | null
}

type EventSocketTransition =
  | { readonly type: "connect" }
  | { readonly type: "open"; readonly atMs: number }
  | { readonly type: "pong"; readonly atMs: number }
  | { readonly type: "close"; readonly reconnectable: boolean }
  | { readonly type: "pause" }
  | { readonly type: "resume" }
  | { readonly type: "disconnect" }

const initialSocketSnapshot: EventSocketSnapshot = {
  phase: "disconnected",
  attempt: 0,
  nextRetryMs: null,
  lastPongAtMs: null
}

function backoffDelayMs(attempt: number): number {
  const base = 1000
  const maxDelay = 30_000
  const exponent = Math.min(attempt, 5)

  return Math.min(maxDelay, base * 2 ** exponent)
}

function transitionEventSocket(state: EventSocketSnapshot, event: EventSocketTransition): EventSocketSnapshot {
  switch (event.type) {
    case "connect":
      return {
        ...state,
        phase: "connecting",
        nextRetryMs: null
      }

    case "open":
      return {
        phase: "connected",
        attempt: 0,
        nextRetryMs: null,
        lastPongAtMs: event.atMs
      }

    case "pong":
      return {
        ...state,
        lastPongAtMs: event.atMs
      }

    case "close": {
      if (!event.reconnectable) {
        return {
          phase: "disconnected",
          attempt: 0,
          nextRetryMs: null,
          lastPongAtMs: state.lastPongAtMs
        }
      }

      const nextAttempt = state.attempt + 1

      return {
        phase: "reconnecting",
        attempt: nextAttempt,
        nextRetryMs: backoffDelayMs(nextAttempt),
        lastPongAtMs: state.lastPongAtMs
      }
    }

    case "pause":
      return {
        ...state,
        phase: "paused",
        nextRetryMs: null
      }

    case "resume":
      if (state.phase !== "paused") {
        return state
      }

      return {
        ...state,
        phase: "connecting",
        attempt: 0,
        nextRetryMs: null
      }

    case "disconnect":
      return initialSocketSnapshot
  }
}

export type { EventSocketPhase, EventSocketSnapshot, EventSocketTransition }
export { backoffDelayMs, initialSocketSnapshot, transitionEventSocket }
