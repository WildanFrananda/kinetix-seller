import type { ReactNode } from "react"
import { StyleSheet, Text, View } from "react-native"
import { useTheme } from "../../context/theme_context"

type MetadataRowProps = {
  readonly label: string
  readonly value: string
  readonly mono?: boolean
}

function MetadataRow({ label, value, mono = false }: MetadataRowProps): ReactNode {
  const theme = useTheme()

  return (
    <View style={[styles.row, { borderBottomColor: theme.colors.rule }]}>
      <Text
        style={[
          styles.label,
          {
            color: theme.colors.gray2,
            fontFamily: theme.typography.fontSans,
            fontSize: theme.typography.labelSize
          }
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.value,
          {
            color: theme.colors.fg,
            fontFamily: mono ? theme.typography.fontMono : theme.typography.fontSans,
            fontSize: theme.typography.labelSize
          }
        ]}
      >
        {value}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingVertical: 10,
    gap: 12
  },
  label: {
    fontWeight: "500"
  },
  value: {
    fontWeight: "600",
    textAlign: "right"
  }
})

export type { MetadataRowProps }
export { MetadataRow }
