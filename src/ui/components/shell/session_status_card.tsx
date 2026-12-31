import { observer } from "mobx-react-lite"
import type { ReactNode } from "react"
import { StyleSheet, Text, View } from "react-native"
import type { SessionState } from "../../../state/root/session_state.type"
import { useL10n } from "../../context/l10n_context"
import { useTheme } from "../../context/theme_context"
import { ActionButton } from "../common/action_button"
import { MetadataRow } from "../common/metadata_row"
import { SurfaceCard } from "../common/surface_card"

type SessionStatusCardProps = {
  readonly sessionState: SessionState
  readonly environment: string
  readonly runtimeMode: "web_bff" | "native_bearer"
  readonly appVersion: string
  readonly onRetry: () => void
}

function SessionStatusCardInner({
  sessionState,
  environment,
  runtimeMode,
  appVersion,
  onRetry
}: SessionStatusCardProps): ReactNode {
  const theme = useTheme()
  const l10n = useL10n()

  let statusDescription = l10n.t("shellStatusRestoring")

  if (sessionState.status === "signed_out") {
    statusDescription = l10n.t("shellStatusSignedOut")
  } else if (sessionState.status === "signed_in") {
    statusDescription = l10n.t("shellStatusSignedIn", {
      role: sessionState.identity.role,
      principalId: sessionState.identity.principalId
    })
  } else if (sessionState.status === "mfa_pending") {
    statusDescription = l10n.t("shellStatusMfaPending")
  } else if (sessionState.status === "unreadable") {
    statusDescription = l10n.failureText(sessionState.failure)
  }

  const modeLabel = runtimeMode === "web_bff" ? l10n.t("shellModeWebBff") : l10n.t("shellModeNativeBearer")

  return (
    <SurfaceCard>
      <View>
        <MetadataRow label={l10n.t("shellRuntimeModeLabel")} value={modeLabel} mono />
        <MetadataRow label={l10n.t("shellEnvironmentLabel")} value={environment} mono />
        <MetadataRow label={l10n.t("shellVersionLabel")} value={appVersion} mono />
        <MetadataRow label={l10n.t("shellSessionLabel")} value={sessionState.status} mono />
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={[
          styles.statusText,
          {
            color: theme.colors.gray1,
            fontFamily: theme.typography.fontSans,
            fontSize: theme.typography.bodySize
          }
        ]}
      >
        {statusDescription}
      </Text>
      {sessionState.status === "unreadable" ? (
        <View style={styles.actions}>
          <ActionButton label={l10n.t("shellRetryButton")} variant="primary" onPress={onRetry} />
        </View>
      ) : null}
    </SurfaceCard>
  )
}

const SessionStatusCard = observer(SessionStatusCardInner)

const styles = StyleSheet.create({
  statusText: {
    lineHeight: 22
  },
  actions: {
    alignItems: "flex-start"
  }
})

export type { SessionStatusCardProps }
export { SessionStatusCard }
