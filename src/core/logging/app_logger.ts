import type { LogLevel, LogSink } from "./log_sink.type"
import { writePlatformLog } from "./platform_log_sink"

const redactedKeyPattern = /(password|token|secret|cookie|authorization|totp|otp|email|phone|nonce|credential)/i

function sanitizeValue(key: string, value: unknown): unknown {
  if (redactedKeyPattern.test(key)) {
    return "[REDACTED]"
  }

  if (typeof value === "string" && /^eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)) {
    return "[REDACTED_JWT]"
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(key, item))
  }

  if (typeof value === "object" && value !== null) {
    return sanitizeRecord(value as Record<string, unknown>)
  }

  return value
}

function sanitizeRecord(fields: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(fields)) {
    clean[key] = sanitizeValue(key, value)
  }

  return clean
}

class AppLogger {
  private readonly sink: LogSink
  private readonly scope: string

  constructor(scope: string, sink: LogSink = writePlatformLog) {
    this.scope = scope
    this.sink = sink
  }

  debug(event: string, fields: Record<string, unknown> = {}): void {
    this.emit("debug", event, fields)
  }

  info(event: string, fields: Record<string, unknown> = {}): void {
    this.emit("info", event, fields)
  }

  warn(event: string, fields: Record<string, unknown> = {}): void {
    this.emit("warn", event, fields)
  }

  error(event: string, fields: Record<string, unknown> = {}): void {
    this.emit("error", event, fields)
  }

  private emit(level: LogLevel, event: string, fields: Record<string, unknown>): void {
    this.sink({
      level,
      event: `${this.scope}.${event}`,
      timestamp: new Date().toISOString(),
      fields: sanitizeRecord(fields)
    })
  }
}

export { AppLogger, sanitizeRecord }
