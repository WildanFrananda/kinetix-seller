import type { Failure } from "../../core/failure/failure.type"
import type { Result, Unit } from "../../core/result/result"
import { ok, unit } from "../../core/result/result"
import type { SessionViewDto } from "../../dto/auth/session_view.dto"
import type { AuthSessionPort } from "./auth_session_port.type"

class BearerSessionService implements AuthSessionPort {
  async readSession(): Promise<Result<SessionViewDto, Failure>> {
    return ok({ authenticated: false })
  }

  async refreshSession(): Promise<Result<SessionViewDto, Failure>> {
    return ok({ authenticated: false })
  }

  async logout(): Promise<Result<Unit, Failure>> {
    return ok(unit)
  }
}

export { BearerSessionService }
