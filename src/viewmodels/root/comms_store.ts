import { makeAutoObservable } from "mobx"
import type { CallEvent, CallSnapshot } from "../../core/realtime/call_state_machine"
import { initialCallSnapshot, transitionCallState } from "../../core/realtime/call_state_machine"

class CommsStore {
  call: CallSnapshot = initialCallSnapshot
  unreadCount = 0

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  dispatchCall(event: CallEvent): void {
    this.call = transitionCallState(this.call, event)
  }

  setUnreadCount(count: number): void {
    this.unreadCount = Math.max(0, Math.trunc(count))
  }

  reset(): void {
    this.call = initialCallSnapshot
    this.unreadCount = 0
  }
}

export { CommsStore }
