type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

type HttpRequest = {
  readonly method: HttpMethod
  readonly path: string
  readonly body?: unknown
  readonly headers?: Readonly<Record<string, string>>
  readonly idempotencyKey?: string
  readonly signal?: AbortSignal
  readonly bucket?: string
}

export type { HttpMethod, HttpRequest }
