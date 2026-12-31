import * as v from "valibot"
import { describe, expect, test } from "vitest"
import { FormDraft } from "../../../src/core/mvvm/form_draft"
import { err, ok } from "../../../src/core/result/result"

const couponSchema = v.object({
  code: v.pipe(v.string(), v.minLength(3))
})

describe("FormDraft", () => {
  test("validates fields, reuses stable Idempotency-Key across retries, and rotates on edit or 422 conflict", async () => {
    let counter = 0
    const draft = new FormDraft({ code: "" }, couponSchema, () => {
      counter += 1
      return `key-${counter}`
    })

    const invalid = await draft.submit(async () => ok("never"))
    expect(invalid).toBeNull()
    expect(draft.fieldErrors.code).toBeDefined()

    draft.setField("code", "SAVE10")
    const firstKey = draft.idempotencyKey
    const seenKeys: string[] = []

    await draft.submit(async (_value, key) => {
      seenKeys.push(key)
      return err({ kind: "network", transmitted: false })
    })

    expect(draft.idempotencyKey).toBe(firstKey)

    await draft.submit(async (_value, key) => {
      seenKeys.push(key)
      return err({
        kind: "validation",
        code: "IDEMPOTENCY_KEY_REUSED",
        fieldErrors: { code: "duplicate" }
      })
    })

    expect(seenKeys).toEqual([firstKey, firstKey])
    expect(draft.idempotencyKey).not.toBe(firstKey)
    expect(draft.fieldErrors.code).toBe("duplicate")

    draft.setField("code", "SAVE20")
    const keyAfterEdit = draft.idempotencyKey
    const succeeded = await draft.submit(async (value, key) => {
      seenKeys.push(key)
      return ok(value.code)
    })

    expect(succeeded).toEqual(ok("SAVE20"))
    expect(draft.dirty).toBe(false)
    expect(draft.idempotencyKey).not.toBe(keyAfterEdit)

    draft.dispose()
  })
})
