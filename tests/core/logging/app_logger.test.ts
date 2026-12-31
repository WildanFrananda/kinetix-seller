import { describe, expect, test } from "vitest"
import { AppLogger } from "../../../src/core/logging/app_logger"
import type { LogRecord } from "../../../src/core/logging/log_sink.type"

describe("AppLogger", () => {
  test("redacts sensitive keys and JWT-shaped strings before emitting", () => {
    const records: LogRecord[] = []
    const logger = new AppLogger("seller.test", (entry) => {
      records.push(entry)
    })

    const syntheticJwt = ["eyJhbGciOiJSUzI1NiJ9", "eyJzdWIiOiIxMjM0NTY3ODkwIn0", "signature"].join(".")

    logger.info("auth_check", {
      password: "secret-password",
      email: "merchant@example.invalid",
      safeField: "seller-web",
      rawHeader: syntheticJwt
    })

    expect(records).toHaveLength(1)
    expect(records[0]?.fields).toEqual({
      password: "[REDACTED]",
      email: "[REDACTED]",
      safeField: "seller-web",
      rawHeader: "[REDACTED_JWT]"
    })
  })
})
