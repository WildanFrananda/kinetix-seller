import { observer } from "mobx-react-lite"
import type { ReactNode } from "react"
import { useRootStore } from "../../context/root_store_context"
import { ActionButton } from "./action_button"

function LocaleToggleButtonInner(): ReactNode {
  const root = useRootStore()
  const nextLabel = root.preferencesStore.locale === "en" ? "ID" : "EN"

  return (
    <ActionButton
      label={nextLabel}
      variant="secondary"
      onPress={() => {
        void root.preferencesStore.toggleLocale()
      }}
    />
  )
}

const LocaleToggleButton = observer(LocaleToggleButtonInner)

export { LocaleToggleButton }
