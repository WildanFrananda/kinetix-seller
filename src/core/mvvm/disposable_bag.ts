type Disposer = () => void

class DisposableBag {
  private readonly disposers: Disposer[] = []
  private readonly controllers = new Set<AbortController>()
  private readonly timers = new Set<ReturnType<typeof setInterval>>()
  private disposed = false

  get isDisposed(): boolean {
    return this.disposed
  }

  add(disposer: Disposer): void {
    if (this.disposed) {
      disposer()
      return
    }

    this.disposers.push(disposer)
  }

  trackAbortController(): AbortController {
    const controller = new AbortController()

    if (this.disposed) {
      controller.abort()
      return controller
    }

    this.controllers.add(controller)

    return controller
  }

  releaseAbortController(controller: AbortController): void {
    this.controllers.delete(controller)
  }

  trackInterval(handler: () => void, intervalMs: number): ReturnType<typeof setInterval> | null {
    if (this.disposed) {
      return null
    }

    const handle = setInterval(handler, intervalMs)
    this.timers.add(handle)

    return handle
  }

  dispose(): void {
    if (this.disposed) {
      return
    }

    this.disposed = true

    for (const timer of this.timers) {
      clearInterval(timer)
    }

    this.timers.clear()

    for (const controller of this.controllers) {
      controller.abort()
    }

    this.controllers.clear()

    while (this.disposers.length > 0) {
      const next = this.disposers.pop()
      if (next !== undefined) {
        next()
      }
    }
  }
}

export type { Disposer }
export { DisposableBag }
