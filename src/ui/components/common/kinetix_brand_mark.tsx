import type { ReactNode } from "react"
import { StyleSheet, Text, View } from "react-native"
import { useTheme } from "../../context/theme_context"

type KinetixBrandMarkProps = {
  readonly size?: number
}

function KinetixBrandMark({ size = 36 }: KinetixBrandMarkProps): ReactNode {
  const theme = useTheme()

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Kinetix"
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: theme.spacing.radius,
          backgroundColor: theme.colors.fg
        }
      ]}
    >
      <Text
        style={[
          styles.glyph,
          {
            color: theme.colors.bg,
            fontFamily: theme.typography.fontMono,
            fontSize: Math.round(size * 0.52)
          }
        ]}
      >
        K
      </Text>
      <View
        style={[
          styles.dot,
          {
            backgroundColor: theme.colors.accent,
            width: Math.max(6, Math.round(size * 0.2)),
            height: Math.max(6, Math.round(size * 0.2)),
            borderRadius: Math.max(3, Math.round(size * 0.1))
          }
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  tile: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative"
  },
  glyph: {
    fontWeight: "700",
    letterSpacing: -0.5
  },
  dot: {
    position: "absolute",
    right: 5,
    bottom: 5
  }
})

export type { KinetixBrandMarkProps }
export { KinetixBrandMark }
