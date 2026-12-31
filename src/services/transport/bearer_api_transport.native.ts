import type { ValidatedAppConfig } from "../../core/config/app_config.type"
import type { Failure } from "../../core/failure/failure.type"
import { createIdempotencyKey } from "../../core/network/idempotency_key"
import type { RequestGovernor } from "../../core/network/request_governor"
import type { Result } from "../../core/result/result"
import { err, ok } from "../../core/result/result"
import type { ApiTransport } from "./api_transport.type"
import type { HttpRequest } from "./http_request.type"
import type { HttpResponse } from "./http_response.type"
import { mapHttpFailure } from "./map_http_failure"

async function safeParseNativeJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text.trim().length === 0) {
    return null
  }

  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

class BearerApiTransport implements ApiTransport {
  private readonly config: ValidatedAppConfig
  private readonly governor: RequestGovernor
  private accessToken: string | null = null

  constructor(config: ValidatedAppConfig, governor: RequestGovernor) {
    this.config = config
    this.governor = governor
  }

  setAccessToken(token: string | null): void {
    this.accessToken = token
  }

  async request<T>(
    request: HttpRequest,
    decode: (raw: unknown) => T | null
  ): Promise<Result<HttpResponse<T>, Failure>> {
    const bucket = request.bucket ?? request.path
    const gate = this.governor.acquire(bucket)
    if (!gate.ok) {
      return gate
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      "X-Kinetix-Client": "seller-app",
      "X-App-Version": this.config.appVersion,
      "X-Request-Id": createIdempotencyKey(),
      ...request.headers
    }

    if (this.accessToken !== null) {
      headers.Authorization = `Bearer ${this.accessToken}`
    }

    if (request.body !== undefined) {
      headers["Content-Type"] = "application/json"
    }

    if (request.idempotencyKey !== undefined) {
      headers["Idempotency-Key"] = request.idempotencyKey
    }

    const url = `${this.config.apiBaseUrl}/api${request.path}`
    const init: RequestInit = {
      method: request.method,
      headers
    }

    if (request.body !== undefined) {
      init.body = JSON.stringify(request.body)
    }

    if (request.signal !== undefined) {
      init.signal = request.signal
    }

    try {
      const response = await fetch(url, init)
      const body = await safeParseNativeJson(response)

      if (!response.ok) {
        const failure = mapHttpFailure(response.status, body, response.headers.get("Retry-After"))
        if (failure.kind === "rate_limited") {
          this.governor.recordRetryAfter(bucket, failure.retryAfterSeconds)
        }

        return err(failure)
      }

      const decoded = decode(body)
      if (decoded === null) {
        return err({ kind: "unexpected", code: "INVALID_RESPONSE_SHAPE", statusCode: response.status })
      }

      return ok({
        status: response.status,
        data: decoded,
        requestId: response.headers.get("X-Request-Id")
      })
    } catch {
      return err({ kind: "network", transmitted: false })
    }
  }
}

export { BearerApiTransport }
