type OkResult<T> = {
  readonly ok: true
  readonly value: T
}

type ErrResult<E> = {
  readonly ok: false
  readonly failure: E
}

type Result<T, E> = OkResult<T> | ErrResult<E>

type Unit = undefined

const unit: Unit = undefined

function ok<T>(value: T): OkResult<T> {
  return { ok: true, value }
}

function err<E>(failure: E): ErrResult<E> {
  return { ok: false, failure }
}

export type { ErrResult, OkResult, Result, Unit }
export { err, ok, unit }
