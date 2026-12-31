import { makeAutoObservable, observable } from "mobx"
import type { EventSocketSnapshot, EventSocketTransition } from "../../core/realtime/event_socket_machine"
import { initialSocketSnapshot, transitionEventSocket } from "../../core/realtime/event_socket_machine"

class RealtimeStore {
  socket: EventSocketSnapshot = initialSocketSnapshot
  lastEventAtMs: number | null = null
  readonly jobsByOrderNumber = observable.map<string, string>()

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  dispatch(event: EventSocketTransition): void {
    this.socket = transitionEventSocket(this.socket, event)
  }

  upsertJobStatus(orderNumber: string, status: string, atMs: number): void {
    this.jobsByOrderNumber.set(orderNumber, status)
    this.lastEventAtMs = atMs
  }

  reset(): void {
    this.socket = initialSocketSnapshot
    this.lastEventAtMs = null
    this.jobsByOrderNumber.clear()
  }
}

export { RealtimeStore }
