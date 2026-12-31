import { makeAutoObservable, runInAction } from "mobx"
import type { BaseIssue, BaseSchema, InferOutput } from "valibot"
import { safeParse } from "valibot"
import type { Failure } from "../failure/failure.type"
import { createIdempotencyKey } from "../network/idempotency_key"
import type { Result } from "../result/result"

type FormValues = Record<string, unknown>

type FormSubmitHandler<TOutput, TResult> = (value: TOutput, idempotencyKey: string) => Promise<Result<TResult, Failure>>

class FormDraft<TInput extends FormValues, TSchema extends BaseSchema<unknown, unknown, BaseIssue<unknown>>> {
  values: TInput
  fieldErrors: Record<string, string> = {}
  submitting = false
  submitFailure: Failure | null = null
  dirty = false
  idempotencyKey: string

  private readonly initialValues: TInput
  private readonly schema: TSchema
  private readonly keyFactory: () => string
  private disposed = false

  constructor(initialValues: TInput, schema: TSchema, keyFactory: () => string = createIdempotencyKey) {
    this.initialValues = { ...initialValues }
    this.values = { ...initialValues }
    this.schema = schema
    this.keyFactory = keyFactory
    this.idempotencyKey = keyFactory()
    makeAutoObservable<FormDraft<TInput, TSchema>, "initialValues" | "schema" | "keyFactory" | "disposed">(
      this,
      {
        initialValues: false,
        schema: false,
        keyFactory: false,
        disposed: false
      },
      { autoBind: true }
    )
  }

  setField<K extends keyof TInput>(field: K, value: TInput[K]): void {
    if (this.values[field] === value) {
      return
    }

    this.values = { ...this.values, [field]: value }
    this.dirty = true
    this.submitFailure = null
    this.idempotencyKey = this.keyFactory()

    const key = String(field)
    if (key in this.fieldErrors) {
      const next = { ...this.fieldErrors }
      delete next[key]
      this.fieldErrors = next
    }
  }

  validate(): Result<InferOutput<TSchema>, Record<string, string>> {
    const parsed = safeParse(this.schema, this.values)
    if (parsed.success) {
      this.fieldErrors = {}
      return { ok: true, value: parsed.output }
    }

    const collected: Record<string, string> = {}

    for (const issue of parsed.issues) {
      const pathKey = issue.path?.map((part) => String(part.key)).join(".") ?? "_form"
      if (!(pathKey in collected)) {
        collected[pathKey] = issue.type
      }
    }

    this.fieldErrors = collected

    return { ok: false, failure: collected }
  }

  async submit<TResult>(
    handler: FormSubmitHandler<InferOutput<TSchema>, TResult>
  ): Promise<Result<TResult, Failure> | null> {
    if (this.disposed || this.submitting) {
      return null
    }

    const validated = this.validate()
    if (!validated.ok) {
      return null
    }

    const currentKey = this.idempotencyKey

    runInAction(() => {
      this.submitting = true
      this.submitFailure = null
    })

    const result = await handler(validated.value, currentKey)

    if (this.disposed) {
      return null
    }

    runInAction(() => {
      this.submitting = false

      if (result.ok) {
        this.dirty = false
        this.fieldErrors = {}
        this.submitFailure = null
        this.idempotencyKey = this.keyFactory()
      } else {
        this.submitFailure = result.failure

        if (result.failure.kind === "validation") {
          this.fieldErrors = { ...result.failure.fieldErrors }

          if (result.failure.code === "IDEMPOTENCY_KEY_REUSED") {
            this.idempotencyKey = this.keyFactory()
          }
        }
      }
    })

    return result
  }

  reset(): void {
    this.values = { ...this.initialValues }
    this.fieldErrors = {}
    this.submitting = false
    this.submitFailure = null
    this.dirty = false
    this.idempotencyKey = this.keyFactory()
  }

  dispose(): void {
    this.disposed = true
  }
}

export type { FormSubmitHandler, FormValues }
export { FormDraft }
