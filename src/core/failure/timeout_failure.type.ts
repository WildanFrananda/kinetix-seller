type TimeoutFailure = {
  readonly kind: "timeout"
  readonly transmitted: boolean
}

export type { TimeoutFailure }
