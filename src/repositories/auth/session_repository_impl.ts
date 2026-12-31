import type { Failure } from "../../core/failure/failure.type"
import type { Result, Unit } from "../../core/result/result"
import { err, ok } from "../../core/result/result"
import type { SessionViewDto } from "../../dto/auth/session_view.dto"
import { asPrincipalId } from "../../models/auth/principal_id.type"
import type { SessionIdentity } from "../../models/auth/session_identity.type"
import { parseSellerAppRole } from "../../models/auth/user_role.type"
import type { AuthSessionPort } from "../../services/auth/auth_session_port.type"
import type { SessionRepository } from "./session_repository"

function mapSessionView(dto: SessionViewDto): Result<SessionIdentity | null, Failure> {
  if (!dto.authenticated) {
    return ok(null)
  }

  const role = parseSellerAppRole(dto.role)
  if (role === null) {
    return err({ kind: "forbidden", code: "ROLE_REFUSED" })
  }

  return ok({
    principalId: asPrincipalId(dto.principalId),
    role,
    expiresAt: dto.expiresAt
  })
}

class SessionRepositoryImpl implements SessionRepository {
  private readonly sessionPort: AuthSessionPort

  constructor(sessionPort: AuthSessionPort) {
    this.sessionPort = sessionPort
  }

  async restoreSession(signal?: AbortSignal): Promise<Result<SessionIdentity | null, Failure>> {
    const result = await this.sessionPort.readSession(signal)
    if (!result.ok) {
      return result
    }

    return mapSessionView(result.value)
  }

  async refreshSession(signal?: AbortSignal): Promise<Result<SessionIdentity | null, Failure>> {
    const result = await this.sessionPort.refreshSession(signal)
    if (!result.ok) {
      return result
    }

    return mapSessionView(result.value)
  }

  async signOut(signal?: AbortSignal): Promise<Result<Unit, Failure>> {
    return this.sessionPort.logout(signal)
  }
}

export { SessionRepositoryImpl }
