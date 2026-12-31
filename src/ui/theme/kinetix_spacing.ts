type KinetixSpacing = {
  readonly xs: number
  readonly sm: number
  readonly md: number
  readonly lg: number
  readonly xl: number
  readonly radius: number
  readonly maxContentWidth: number
}

const kinetixSpacing: KinetixSpacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  radius: 3,
  maxContentWidth: 720
}

export type { KinetixSpacing }
export { kinetixSpacing }
