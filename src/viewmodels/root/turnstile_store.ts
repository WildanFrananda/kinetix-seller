import { makeAutoObservable } from "mobx"
import type { TurnstileState } from "../../state/root/turnstile_state.type"

class TurnstileStore {
  state: TurnstileState = { status: "idle" }

  constructor() {
    makeAutoObservable(this, {}, { autoBind: true })
  }

  openChallenge(challengeUrl: string): void {
    this.state = { status: "challenging", challengeUrl }
  }

  markFailed(code: string): void {
    this.state = { status: "failed", code }
  }

  reset(): void {
    this.state = { status: "idle" }
  }
}

export { TurnstileStore }
