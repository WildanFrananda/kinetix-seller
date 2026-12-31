import { observer } from "mobx-react-lite"
import type { ReactNode } from "react"
import { ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { BootstrapViewModel } from "../../../viewmodels/shell/bootstrap_view_model"
import { KinetixBrandMark } from "../../components/common/kinetix_brand_mark"
import { LocaleToggleButton } from "../../components/common/locale_toggle_button"
import { StatusBadge } from "../../components/common/status_badge"
import { ThemeToggleButton } from "../../components/common/theme_toggle_button"
import { SessionStatusCard } from "../../components/shell/session_status_card"
import { useL10n } from "../../context/l10n_context"
import { useRootStore } from "../../context/root_store_context"
import { useTheme } from "../../context/theme_context"
import { useViewModel } from "../../hooks/use_view_model"

function BootstrapScreenInner(): ReactNode {
  const root = useRootStore()
  const theme = useTheme()
  const l10n = useL10n()
  const viewModel = useViewModel(() => new BootstrapViewModel(root))

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.bg }]}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: theme.spacing.lg }]}>
        <View
          role="main"
          style={[styles.container, { maxWidth: theme.spacing.maxContentWidth, gap: theme.spacing.lg }]}
        >
          <View style={styles.header}>
            <View style={styles.brandGroup}>
              <KinetixBrandMark size={40} />
              <View style={styles.titleBlock}>
                <Text
                  role="heading"
                  aria-level={1}
                  style={[
                    styles.title,
                    {
                      color: theme.colors.fg,
                      fontFamily: theme.typography.fontSans,
                      fontSize: theme.typography.titleSize
                    }
                  ]}
                >
                  {l10n.t("appName")}
                </Text>
                <Text
                  style={[
                    styles.subtitle,
                    {
                      color: theme.colors.gray2,
                      fontFamily: theme.typography.fontSans,
                      fontSize: theme.typography.bodySize
                    }
                  ]}
                >
                  {l10n.t("appSubtitle")}
                </Text>
              </View>
            </View>
            <View style={styles.controls}>
              <LocaleToggleButton />
              <ThemeToggleButton />
            </View>
          </View>
          <StatusBadge label={l10n.t("shellBadgeReady")} />
          <SessionStatusCard
            sessionState={viewModel.sessionState}
            environment={viewModel.environment}
            runtimeMode={viewModel.runtimeMode}
            appVersion={viewModel.appVersion}
            onRetry={() => {
              void viewModel.retrySession()
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const BootstrapScreen = observer(BootstrapScreenInner)

const styles = StyleSheet.create({
  safeArea: {
    flex: 1
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  container: {
    width: "100%"
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: 16
  },
  brandGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14
  },
  titleBlock: {
    gap: 2
  },
  title: {
    fontWeight: "700",
    letterSpacing: -0.4
  },
  subtitle: {
    fontWeight: "400"
  },
  controls: {
    flexDirection: "row",
    gap: 8
  }
})

export { BootstrapScreen }
