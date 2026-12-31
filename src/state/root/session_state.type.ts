import type { Failure } from "../../core/failure/failure.type"
import type { SessionIdentity } from "../../models/auth/session_identity.type"

type SessionState =
  | { readonly status: "restoring" }
  | { readonly status: "signed_out" }
  | { readonly status: "mfa_pending"; readonly challengeId: string; readonly expiresAt: string }
  | { readonly status: "signed_in"; readonly identity: SessionIdentity }
  | { readonly status: "unreadable"; readonly failure: Failure }

export type { SessionState }
