import { observer } from "mobx-react-lite"
import type { ReactNode } from "react"
import { createContext, useContext, useMemo } from "react"
import type { Failure } from "../../core/failure/failure.type"
import type { MessageKey } from "../../l10n/en/messages"
import { mapFailureMessage } from "../../l10n/failure_message_mapper"
import { formatMessage } from "../../l10n/format_message"
import type { AppLocale } from "../../models/common/app_locale.type"
import { useRootStore } from "./root_store_context"

type L10nContextValue = {
  readonly locale: AppLocale
  t(key: MessageKey, params?: Readonly<Record<string, string | number>>): string
  failureText(failure: Failure): string
}

function createL10nValue(locale: AppLocale): L10nContextValue {
  return {
    locale,
    t(key, params) {
      return formatMessage(locale, key, params)
    },
    failureText(failure) {
      return mapFailureMessage(locale, failure)
    }
  }
}

const L10nContext = createContext<L10nContextValue>(createL10nValue("en"))

type L10nProviderProps = {
  readonly children: ReactNode
}

function L10nProviderInner({ children }: L10nProviderProps): ReactNode {
  const root = useRootStore()
  const locale = root.preferencesStore.locale
  const value = useMemo(() => createL10nValue(locale), [locale])

  return <L10nContext.Provider value={value}>{children}</L10nContext.Provider>
}

const L10nProvider = observer(L10nProviderInner)

function useL10n(): L10nContextValue {
  return useContext(L10nContext)
}

export type { L10nContextValue, L10nProviderProps }
export { L10nProvider, useL10n }
