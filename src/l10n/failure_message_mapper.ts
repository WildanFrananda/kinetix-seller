import type { Failure } from "../core/failure/failure.type"
import type { AppLocale } from "../models/common/app_locale.type"
import { formatMessage } from "./format_message"

function mapFailureMessage(locale: AppLocale, failure: Failure): string {
  switch (failure.kind) {
    case "network":
      return formatMessage(locale, "failureNetwork")

    case "timeout":
      return formatMessage(locale, "failureTimeout")

    case "unauthorized":
      return formatMessage(locale, "failureUnauthorized")

    case "forbidden":
      return formatMessage(locale, "failureForbidden")

    case "validation":
      return formatMessage(locale, "failureValidation")

    case "rate_limited":
      return formatMessage(locale, "failureRateLimited", { seconds: failure.retryAfterSeconds })

    case "bot_challenge":
      return formatMessage(locale, "failureBotChallenge")

    case "upgrade_required":
      return formatMessage(locale, "failureUpgradeRequired", { version: failure.minimumVersion })

    case "service_unavailable":
      return formatMessage(locale, "failureServiceUnavailable")

    case "conflict":
      return formatMessage(locale, "failureConflict")

    case "not_found":
      return formatMessage(locale, "failureNotFound")

    case "config":
      return formatMessage(locale, "failureConfig", { reason: failure.reason })

    case "unexpected":
      return formatMessage(locale, "failureUnexpected")

    default: {
      const unreachable: never = failure

      return unreachable
    }
  }
}

export { mapFailureMessage }
