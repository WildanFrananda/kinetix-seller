type ServiceUnavailableFailure = {
  readonly kind: "service_unavailable"
  readonly code: string
  readonly retryAfterSeconds?: number
}

export type { ServiceUnavailableFailure }
