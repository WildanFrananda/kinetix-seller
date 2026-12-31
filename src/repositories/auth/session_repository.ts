import type { Failure } from "../../core/failure/failure.type"
import type { Result, Unit } from "../../core/result/result"
import type { SessionIdentity } from "../../models/auth/session_identity.type"

type SessionRepository = {
  restoreSession(signal?: AbortSignal): Promise<Result<SessionIdentity | null, Failure>>
  refreshSession(signal?: AbortSignal): Promise<Result<SessionIdentity | null, Failure>>
  signOut(signal?: AbortSignal): Promise<Result<Unit, Failure>>
}

export type { SessionRepository }
