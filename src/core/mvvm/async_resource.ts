import { makeAutoObservable, runInAction } from "mobx"
import type { Failure } from "../failure/failure.type"
import type { Result } from "../result/result"

type AsyncResourceStatus = "idle" | "loading" | "ready" | "refreshing" | "error"

type AsyncLoader<T> = (signal: AbortSignal) => Promise<Result<T, Failure>>

type AsyncResourceOptions = {
  readonly staleTimeMs?: number
  readonly now?: () => number
}

class AsyncResource<T> {
  status: AsyncResourceStatus = "idle"
  data: T | null = null
  failure: Failure | null = null
  fetchedAt: number | null = null

  private readonly staleTimeMs: number
  private readonly now: () => number
  private activeController: AbortController | null = null
  private inFlightPromise: Promise<Result<T, Failure> | null> | null = null
  private disposed = false

  constructor(options: AsyncResourceOptions = {}) {
    this.staleTimeMs = options.staleTimeMs ?? 30_000
    this.now = options.now ?? Date.now
    makeAutoObservable<AsyncResource<T>, "staleTimeMs" | "now" | "activeController" | "inFlightPromise" | "disposed">(
      this,
      {
        staleTimeMs: false,
        now: false,
        activeController: false,
        inFlightPromise: false,
        disposed: false
      },
      { autoBind: true }
    )
  }

  get isStale(): boolean {
    if (this.fetchedAt === null) {
      return true
    }

    return this.now() - this.fetchedAt >= this.staleTimeMs
  }

  load(loader: AsyncLoader<T>, force = false): Promise<Result<T, Failure> | null> {
    if (this.disposed) {
      return Promise.resolve(null)
    }

    if (!force && this.inFlightPromise !== null) {
      return this.inFlightPromise
    }

    if (!force && this.data !== null && !this.isStale) {
      return Promise.resolve({ ok: true, value: this.data })
    }

    if (this.activeController !== null) {
      this.activeController.abort()
    }

    const controller = new AbortController()
    this.activeController = controller

    runInAction(() => {
      this.status = this.data !== null ? "refreshing" : "loading"

      if (this.data === null) {
        this.failure = null
      }
    })

    const request = loader(controller.signal).then((result) => {
      if (this.disposed || controller.signal.aborted || this.activeController !== controller) {
        return null
      }

      runInAction(() => {
        if (result.ok) {
          this.data = result.value
          this.failure = null
          this.fetchedAt = this.now()
          this.status = "ready"
        } else {
          this.failure = result.failure
          this.status = this.data !== null ? "ready" : "error"
        }
      })

      return result
    })

    const tracked = request.finally(() => {
      if (this.activeController === controller) {
        this.activeController = null
        this.inFlightPromise = null
      }
    })

    this.inFlightPromise = tracked

    return tracked
  }

  reset(): void {
    if (this.activeController !== null) {
      this.activeController.abort()
      this.activeController = null
    }

    this.inFlightPromise = null

    runInAction(() => {
      this.status = "idle"
      this.data = null
      this.failure = null
      this.fetchedAt = null
    })
  }

  dispose(): void {
    this.disposed = true

    if (this.activeController !== null) {
      this.activeController.abort()
      this.activeController = null
    }

    this.inFlightPromise = null
  }
}

export type { AsyncLoader, AsyncResourceOptions, AsyncResourceStatus }
export { AsyncResource }
