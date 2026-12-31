type TurnstileState =
  | { readonly status: "idle" }
  | { readonly status: "challenging"; readonly challengeUrl: string }
  | { readonly status: "failed"; readonly code: string }

export type { TurnstileState }
