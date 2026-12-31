type HttpResponse<T> = {
  readonly status: number
  readonly data: T
  readonly requestId: string | null
}

export type { HttpResponse }
