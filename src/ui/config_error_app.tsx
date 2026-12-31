import type { ReactNode } from "react"
import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import type { ConfigFailure } from "../core/failure/config_failure.type"
import { mapFailureMessage } from "../l10n/failure_message_mapper"
import { formatMessage } from "../l10n/format_message"
import { createKinetixTheme } from "./theme/kinetix_theme"

type ConfigErrorAppProps = {
  readonly failure: ConfigFailure
}

function ConfigErrorApp({ failure }: ConfigErrorAppProps): ReactNode {
  const theme = createKinetixTheme("dark")

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.bg }]}>
      <View
        role="main"
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.accent,
            borderRadius: theme.spacing.radius,
            padding: theme.spacing.lg,
            maxWidth: theme.spacing.maxContentWidth
          }
        ]}
      >
        <Text
          role="heading"
          aria-level={1}
          style={[
            styles.title,
            {
              color: theme.colors.fg,
              fontFamily: theme.typography.fontSans,
              fontSize: theme.typography.headingSize
            }
          ]}
        >
          {formatMessage("en", "configErrorTitle")}
        </Text>
        <Text
          style={[
            styles.body,
            {
              color: theme.colors.gray1,
              fontFamily: theme.typography.fontSans,
              fontSize: theme.typography.bodySize
            }
          ]}
        >
          {formatMessage("en", "configErrorDescription")}
        </Text>
        <Text
          style={[
            styles.reason,
            {
              color: theme.colors.accentHigh,
              fontFamily: theme.typography.fontMono,
              fontSize: theme.typography.labelSize
            }
          ]}
        >
          {mapFailureMessage("en", failure)}
        </Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24
  },
  card: {
    width: "100%",
    borderWidth: 1,
    gap: 12
  },
  title: {
    fontWeight: "700"
  },
  body: {
    lineHeight: 22
  },
  reason: {
    fontWeight: "600"
  }
})

export type { ConfigErrorAppProps }
export { ConfigErrorApp }
