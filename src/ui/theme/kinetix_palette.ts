type KinetixPalette = {
  readonly fg: string
  readonly gray1: string
  readonly gray2: string
  readonly gray3: string
  readonly gray4: string
  readonly gray5: string
  readonly gray6: string
  readonly gray7: string
  readonly bg: string
  readonly accentLow: string
  readonly accent: string
  readonly accentHigh: string
  readonly rule: string
  readonly ruleStrong: string
  readonly surface: string
  readonly tile: string
  readonly laneA: string
  readonly laneB: string
}

const darkPalette: KinetixPalette = {
  fg: "#f6f2ea",
  gray1: "#e9e4da",
  gray2: "#cfc9bd",
  gray3: "#969083",
  gray4: "#5d584f",
  gray5: "#34312c",
  gray6: "#1f1d1a",
  gray7: "#191815",
  bg: "#131210",
  accentLow: "#3b1e0f",
  accent: "#f0742f",
  accentHigh: "#ffc9a6",
  rule: "#34312c",
  ruleStrong: "#4a463f",
  surface: "#191815",
  tile: "#f3efe7",
  laneA: "#74a9d6",
  laneB: "#74c29d"
}

const lightPalette: KinetixPalette = {
  fg: "#171614",
  gray1: "#2a2824",
  gray2: "#3d3a35",
  gray3: "#6e6a62",
  gray4: "#9b958a",
  gray5: "#d9d4c9",
  gray6: "#ebe7df",
  gray7: "#f1eee8",
  bg: "#f7f5f0",
  accentLow: "#fbe4d5",
  accent: "#c2410c",
  accentHigh: "#8a2d08",
  rule: "#dcd6cb",
  ruleStrong: "#bdb6a8",
  surface: "#f1eee8",
  tile: "#ffffff",
  laneA: "#2b5f8f",
  laneB: "#2f7a5f"
}

export type { KinetixPalette }
export { darkPalette, lightPalette }
