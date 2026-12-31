import type { InferOutput } from "valibot"
import * as v from "valibot"

const unauthenticatedSessionViewSchema = v.object({
  authenticated: v.literal(false)
})

const authenticatedSessionViewSchema = v.object({
  authenticated: v.literal(true),
  role: v.string(),
  principalId: v.string(),
  expiresAt: v.string()
})

const sessionViewDtoSchema = v.union([authenticatedSessionViewSchema, unauthenticatedSessionViewSchema])

type SessionViewDto = InferOutput<typeof sessionViewDtoSchema>

function decodeSessionViewDto(input: unknown): SessionViewDto | null {
  const parsed = v.safeParse(sessionViewDtoSchema, input)

  return parsed.success ? parsed.output : null
}

export type { SessionViewDto }
export { decodeSessionViewDto, sessionViewDtoSchema }
