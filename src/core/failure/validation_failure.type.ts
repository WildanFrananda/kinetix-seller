type ValidationFailure = {
  readonly kind: "validation"
  readonly code: string
  readonly fieldErrors: Readonly<Record<string, string>>
}

export type { ValidationFailure }
