import type { Failure } from "../../core/failure/failure.type"
import type { Result, Unit } from "../../core/result/result"
import { ok, unit } from "../../core/result/result"
import type { SessionViewDto } from "../../dto/auth/session_view.dto"
import { decodeSessionViewDto } from "../../dto/auth/session_view.dto"
import type { ApiTransport } from "../transport/api_transport.type"
import type { AuthSessionPort } from "./auth_session_port.type"

function decodeEmptyUnit(): Unit {
  return unit
}

class BffSessionService implements AuthSessionPort {
  private readonly transport: ApiTransport

  constructor(transport: ApiTransport) {
    this.transport = transport
  }

  async readSession(signal?: AbortSignal): Promise<Result<SessionViewDto, Failure>> {
    const request =
      signal !== undefined
        ? { method: "GET" as const, path: "/bff/session", signal }
        : { method: "GET" as const, path: "/bff/session" }

    const response = await this.transport.request(request, decodeSessionViewDto)
    if (!response.ok) {
      return response
    }

    return ok(response.value.data)
  }

  async refreshSession(signal?: AbortSignal): Promise<Result<SessionViewDto, Failure>> {
    const request =
      signal !== undefined
        ? { method: "POST" as const, path: "/bff/session/refresh", signal }
        : { method: "POST" as const, path: "/bff/session/refresh" }

    const response = await this.transport.request(request, decodeSessionViewDto)
    if (!response.ok) {
      return response
    }

    return ok(response.value.data)
  }

  async logout(signal?: AbortSignal): Promise<Result<Unit, Failure>> {
    const request =
      signal !== undefined
        ? { method: "POST" as const, path: "/bff/logout", signal }
        : { method: "POST" as const, path: "/bff/logout" }

    const response = await this.transport.request(request, decodeEmptyUnit)
    if (!response.ok) {
      return response
    }

    return ok(unit)
  }
}

export { BffSessionService }
