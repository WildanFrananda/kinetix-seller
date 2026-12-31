import type { Failure } from "../../core/failure/failure.type"
import type { Result, Unit } from "../../core/result/result"
import type { SessionViewDto } from "../../dto/auth/session_view.dto"

type AuthSessionPort = {
  readSession(signal?: AbortSignal): Promise<Result<SessionViewDto, Failure>>
  refreshSession(signal?: AbortSignal): Promise<Result<SessionViewDto, Failure>>
  logout(signal?: AbortSignal): Promise<Result<Unit, Failure>>
}

export type { AuthSessionPort }
