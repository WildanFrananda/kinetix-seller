import type { Failure } from "../../core/failure/failure.type"
import { decodeApiErrorResponse } from "../../dto/common/api_error_response.dto"

function parseRetryAfter(headerValue: string | null, fallback?: number): number {
  if (headerValue !== null) {
    const parsed = Number.parseInt(headerValue, 10)
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed
    }
  }

  return fallback !== undefined && fallback > 0 ? fallback : 30
}

function mapHttpFailure(status: number, rawBody: unknown, retryAfterHeader: string | null): Failure {
  const dto = decodeApiErrorResponse(rawBody)
  const code = dto?.code ?? dto?.error ?? `HTTP_${status}`

  if (status === 401) {
    return { kind: "unauthorized", code }
  }

  if (status === 403) {
    if (code === "BOT_CHALLENGE_REQUIRED" && dto?.challengeUrl !== undefined) {
      return { kind: "bot_challenge", code, challengeUrl: dto.challengeUrl }
    }

    return { kind: "forbidden", code }
  }

  if (status === 404) {
    return { kind: "not_found", code }
  }

  if (status === 409) {
    return { kind: "conflict", code }
  }

  if (status === 400 || status === 422) {
    return { kind: "validation", code, fieldErrors: dto?.details ?? {} }
  }

  if (status === 426) {
    return {
      kind: "upgrade_required",
      minimumVersion: dto?.minimumVersion ?? "",
      storeUrl: dto?.storeUrl ?? ""
    }
  }

  if (status === 429) {
    return {
      kind: "rate_limited",
      retryAfterSeconds: parseRetryAfter(retryAfterHeader, dto?.retryAfterSeconds)
    }
  }

  if (status === 503) {
    const retryAfterSeconds = retryAfterHeader !== null ? parseRetryAfter(retryAfterHeader) : dto?.retryAfterSeconds

    return retryAfterSeconds !== undefined
      ? { kind: "service_unavailable", code, retryAfterSeconds }
      : { kind: "service_unavailable", code }
  }

  return { kind: "unexpected", code, statusCode: status }
}

export { mapHttpFailure }
