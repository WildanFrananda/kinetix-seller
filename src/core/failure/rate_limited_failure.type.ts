type RateLimitedFailure = {
  readonly kind: "rate_limited"
  readonly retryAfterSeconds: number
}

export type { RateLimitedFailure }
