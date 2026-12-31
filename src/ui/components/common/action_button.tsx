import type { ReactNode } from "react"
import { Pressable, StyleSheet, Text } from "react-native"
import { useTheme } from "../../context/theme_context"

type ActionButtonProps = {
  readonly label: string
  readonly variant?: "primary" | "secondary"
  readonly onPress: () => void
}

function ActionButton({ label, variant = "primary", onPress }: ActionButtonProps): ReactNode {
  const theme = useTheme()
  const backgroundColor = variant === "primary" ? theme.colors.accent : theme.colors.gray6
  const borderColor = variant === "primary" ? theme.colors.accent : theme.colors.ruleStrong
  const textColor = variant === "primary" ? theme.accentOnText : theme.colors.fg

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.button,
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
            fontFamily: theme.typography.fontSans,
            fontSize: theme.typography.labelSize
          }
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center"
  },
  label: {
    fontWeight: "600"
  }
})

export type { ActionButtonProps }
export { ActionButton }
