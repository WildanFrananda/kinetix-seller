import type { RateLimitedFailure } from "../failure/rate_limited_failure.type"
import type { Result, Unit } from "../result/result"
import { err, ok, unit } from "../result/result"

type RequestGovernorOptions = {
  readonly capacity: number
  readonly refillPerSecond: number
  readonly now?: () => number
}

class RequestGovernor {
  private readonly capacity: number
  private readonly refillPerSecond: number
  private readonly now: () => number
  private tokens: number
  private lastRefillMs: number
  private readonly blockedUntilByBucket = new Map<string, number>()

  constructor(options: RequestGovernorOptions) {
    this.capacity = options.capacity
    this.refillPerSecond = options.refillPerSecond
    this.now = options.now ?? Date.now
    this.tokens = options.capacity
    this.lastRefillMs = this.now()
  }

  acquire(bucket: string): Result<Unit, RateLimitedFailure> {
    const currentMs = this.now()
    const blockedUntil = this.blockedUntilByBucket.get(bucket)
    if (blockedUntil !== undefined && blockedUntil > currentMs) {
      return err({
        kind: "rate_limited",
        retryAfterSeconds: Math.max(1, Math.ceil((blockedUntil - currentMs) / 1000))
      })
    }

    this.refill(currentMs)

    if (this.tokens < 1) {
      const waitSeconds = Math.max(1, Math.ceil((1 - this.tokens) / Math.max(this.refillPerSecond, 0.1)))
      return err({ kind: "rate_limited", retryAfterSeconds: waitSeconds })
    }

    this.tokens -= 1

    return ok(unit)
  }

  recordRetryAfter(bucket: string, retryAfterSeconds: number): void {
    const clampedSeconds = Math.max(1, Math.ceil(retryAfterSeconds))
    this.blockedUntilByBucket.set(bucket, this.now() + clampedSeconds * 1000)
  }

  remainingCooldownSeconds(bucket: string): number {
    const blockedUntil = this.blockedUntilByBucket.get(bucket)
    if (blockedUntil === undefined) {
      return 0
    }

    const diffMs = blockedUntil - this.now()
    if (diffMs <= 0) {
      this.blockedUntilByBucket.delete(bucket)
      return 0
    }

    return Math.ceil(diffMs / 1000)
  }

  reset(): void {
    this.tokens = this.capacity
    this.lastRefillMs = this.now()
    this.blockedUntilByBucket.clear()
  }

  private refill(currentMs: number): void {
    const elapsedSeconds = Math.max(0, (currentMs - this.lastRefillMs) / 1000)
    this.tokens = Math.min(this.capacity, this.tokens + elapsedSeconds * this.refillPerSecond)
    this.lastRefillMs = currentMs
  }
}

export type { RequestGovernorOptions }
export { RequestGovernor }
