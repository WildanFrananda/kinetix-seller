import type { AppLocale } from "../models/common/app_locale.type"
import type { MessageCatalogue, MessageKey } from "./en/messages"
import { enMessages } from "./en/messages"
import { idMessages } from "./id/messages"

function catalogueFor(locale: AppLocale): MessageCatalogue {
  return locale === "id" ? idMessages : enMessages
}

function formatMessage(
  locale: AppLocale,
  key: MessageKey,
  params: Readonly<Record<string, string | number>> = {}
): string {
  let template = catalogueFor(locale)[key]

  for (const [name, value] of Object.entries(params)) {
    template = template.replaceAll(`{${name}}`, String(value))
  }

  return template
}

export { catalogueFor, formatMessage }
