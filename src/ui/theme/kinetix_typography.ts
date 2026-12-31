type KinetixTypography = {
  readonly fontSans: string
  readonly fontMono: string
  readonly titleSize: number
  readonly headingSize: number
  readonly bodySize: number
  readonly labelSize: number
  readonly captionSize: number
}

const kinetixTypography: KinetixTypography = {
  fontSans: "Inter Variable, Inter, System",
  fontMono: "Geist Mono Variable, Geist Mono, monospace",
  titleSize: 28,
  headingSize: 18,
  bodySize: 15,
  labelSize: 13,
  captionSize: 12
}

export type { KinetixTypography }
export { kinetixTypography }
