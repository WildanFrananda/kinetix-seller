import type { ReactNode } from "react"
import { StyleSheet, View } from "react-native"
import { useTheme } from "../../context/theme_context"

type SurfaceCardProps = {
  readonly children: ReactNode
}

function SurfaceCard({ children }: SurfaceCardProps): ReactNode {
  const theme = useTheme()

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.rule,
          borderRadius: theme.spacing.radius,
          padding: theme.spacing.lg,
          gap: theme.spacing.md
        }
      ]}
    >
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    width: "100%"
  }
})

export type { SurfaceCardProps }
export { SurfaceCard }
