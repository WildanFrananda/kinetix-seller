type UnexpectedFailure = {
  readonly kind: "unexpected"
  readonly code: string
  readonly statusCode?: number
}

export type { UnexpectedFailure }
