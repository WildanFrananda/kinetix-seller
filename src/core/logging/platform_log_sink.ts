import type { LogRecord } from "./log_sink.type"

function writePlatformLog(entry: LogRecord): void {
  const line = JSON.stringify(entry)

  if (entry.level === "error") {
    console.error(line)
  } else if (entry.level === "warn") {
    console.warn(line)
  } else {
    console.info(line)
  }
}

export { writePlatformLog }
