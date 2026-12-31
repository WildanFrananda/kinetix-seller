import type { EventSocketSnapshot } from "../../core/realtime/event_socket_machine"

type RealtimeState = {
  readonly socket: EventSocketSnapshot
  readonly lastEventAtMs: number | null
}

export type { RealtimeState }
