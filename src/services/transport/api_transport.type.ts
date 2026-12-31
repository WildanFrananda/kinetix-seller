import type { Failure } from "../../core/failure/failure.type"
import type { Result } from "../../core/result/result"
import type { HttpRequest } from "./http_request.type"
import type { HttpResponse } from "./http_response.type"

type ApiTransport = {
  request<T>(request: HttpRequest, decode: (raw: unknown) => T | null): Promise<Result<HttpResponse<T>, Failure>>
}

export type { ApiTransport }
