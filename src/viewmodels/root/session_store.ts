import { makeAutoObservable, runInAction } from "mobx"
import type { AppLogger } from "../../core/logging/app_logger"
import { DisposableBag } from "../../core/mvvm/disposable_bag"
import type { SellerAppRole } from "../../models/auth/user_role.type"
import type { SessionRepository } from "../../repositories/auth/session_repository"
import type { SessionState } from "../../state/root/session_state.type"
import type { UserStateResetter } from "./user_state_resetter.type"

class SessionStore {
  state: SessionState = { status: "restoring" }
  flags: Readonly<Record<string, boolean>> = {}

  private readonly repository: SessionRepository
  private readonly logger: AppLogger
  private readonly bag = new DisposableBag()
  private readonly resetter: UserStateResetter

  constructor(repository: SessionRepository, logger: AppLogger, resetter: UserStateResetter) {
    this.repository = repository
    this.logger = logger
    this.resetter = resetter
    makeAutoObservable<SessionStore, "repository" | "logger" | "bag" | "resetter">(
      this,
      {
        repository: false,
        logger: false,
        bag: false,
        resetter: false
      },
      { autoBind: true }
    )
  }

  get role(): SellerAppRole | null {
    return this.state.status === "signed_in" ? this.state.identity.role : null
  }

  get isAuthenticated(): boolean {
    return this.state.status === "signed_in"
  }

  async restore(): Promise<void> {
    if (this.bag.isDisposed) {
      return
    }

    runInAction(() => {
      this.state = { status: "restoring" }
    })

    const controller = this.bag.trackAbortController()
    const result = await this.repository.restoreSession(controller.signal)
    this.bag.releaseAbortController(controller)

    if (this.bag.isDisposed || controller.signal.aborted) {
      return
    }

    runInAction(() => {
      if (!result.ok) {
        this.logger.warn("session_restore_failed", { failureKind: result.failure.kind })
        this.state = { status: "unreadable", failure: result.failure }

        return
      }

      if (result.value === null) {
        this.state = { status: "signed_out" }
        return
      }

      this.state = { status: "signed_in", identity: result.value }
    })
  }

  async refresh(): Promise<void> {
    if (this.bag.isDisposed) {
      return
    }

    const controller = this.bag.trackAbortController()
    const result = await this.repository.refreshSession(controller.signal)
    this.bag.releaseAbortController(controller)

    if (this.bag.isDisposed || controller.signal.aborted) {
      return
    }

    runInAction(() => {
      if (!result.ok) {
        if (result.failure.kind === "unauthorized" || result.failure.kind === "forbidden") {
          this.state = { status: "signed_out" }
          this.resetter.resetUserState()

          return
        }

        this.state = { status: "unreadable", failure: result.failure }

        return
      }

      if (result.value === null) {
        this.state = { status: "signed_out" }
        this.resetter.resetUserState()

        return
      }

      this.state = { status: "signed_in", identity: result.value }
    })
  }

  async logout(): Promise<void> {
    const controller = this.bag.trackAbortController()
    await this.repository.signOut(controller.signal)
    this.bag.releaseAbortController(controller)

    if (this.bag.isDisposed) {
      return
    }

    runInAction(() => {
      this.state = { status: "signed_out" }
      this.flags = {}
    })

    this.resetter.resetUserState()
  }

  reset(): void {
    this.state = { status: "signed_out" }
    this.flags = {}
  }

  dispose(): void {
    this.bag.dispose()
  }
}

export { SessionStore }
