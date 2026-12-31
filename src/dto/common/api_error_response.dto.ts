import type { InferOutput } from "valibot"
import * as v from "valibot"

const apiErrorResponseSchema = v.object({
  error: v.optional(v.string()),
  code: v.optional(v.string()),
  requestId: v.optional(v.string()),
  challengeUrl: v.optional(v.string()),
  minimumVersion: v.optional(v.string()),
  storeUrl: v.optional(v.string()),
  retryAfterSeconds: v.optional(v.number()),
  details: v.optional(v.record(v.string(), v.string()))
})

type ApiErrorResponseDto = InferOutput<typeof apiErrorResponseSchema>

function decodeApiErrorResponse(input: unknown): ApiErrorResponseDto | null {
  const parsed = v.safeParse(apiErrorResponseSchema, input)

  return parsed.success ? parsed.output : null
}

export type { ApiErrorResponseDto }
export { apiErrorResponseSchema, decodeApiErrorResponse }
