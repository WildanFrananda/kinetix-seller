import { observer } from "mobx-react-lite"
import type { ReactNode } from "react"
import { useL10n } from "../../context/l10n_context"
import { useRootStore } from "../../context/root_store_context"
import { ActionButton } from "./action_button"

function ThemeToggleButtonInner(): ReactNode {
  const root = useRootStore()
  const l10n = useL10n()
  const nextLabel = root.preferencesStore.theme === "dark" ? l10n.t("themeSwitchToLight") : l10n.t("themeSwitchToDark")

  return (
    <ActionButton
      label={nextLabel}
      variant="secondary"
      onPress={() => {
        void root.preferencesStore.toggleTheme()
      }}
    />
  )
}

const ThemeToggleButton = observer(ThemeToggleButtonInner)

export { ThemeToggleButton }
