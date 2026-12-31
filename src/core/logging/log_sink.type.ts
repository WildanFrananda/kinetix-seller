type LogLevel = "debug" | "info" | "warn" | "error"

type LogRecord = {
  readonly level: LogLevel
  readonly event: string
  readonly timestamp: string
  readonly fields: Readonly<Record<string, unknown>>
}

type LogSink = (entry: LogRecord) => void

export type { LogLevel, LogRecord, LogSink }
