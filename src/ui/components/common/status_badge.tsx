import type { ReactNode } from "react"
import { StyleSheet, Text, View } from "react-native"
import { useTheme } from "../../context/theme_context"

type StatusBadgeProps = {
  readonly label: string
  readonly tone?: "accent" | "neutral"
}

function StatusBadge({ label, tone = "accent" }: StatusBadgeProps): ReactNode {
  const theme = useTheme()
  const backgroundColor = tone === "accent" ? theme.colors.accentLow : theme.colors.gray6
  const borderColor = tone === "accent" ? theme.colors.accent : theme.colors.ruleStrong
  const textColor = tone === "accent" ? theme.colors.accentHigh : theme.colors.fg

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
          borderColor,
          borderRadius: theme.spacing.radius
        }
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: textColor,
            fontFamily: theme.typography.fontMono,
            fontSize: theme.typography.captionSize
          }
        ]}
      >
        {label}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4
  },
  label: {
    fontWeight: "600",
    letterSpacing: 0.4,
    textTransform: "uppercase"
  }
})

export type { StatusBadgeProps }
export { StatusBadge }
