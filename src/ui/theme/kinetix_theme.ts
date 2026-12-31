import type { ThemeMode } from "../../models/common/theme_mode.type"
import type { KinetixPalette } from "./kinetix_palette"
import { darkPalette, lightPalette } from "./kinetix_palette"
import type { KinetixSpacing } from "./kinetix_spacing"
import { kinetixSpacing } from "./kinetix_spacing"
import type { KinetixTypography } from "./kinetix_typography"
import { kinetixTypography } from "./kinetix_typography"

type KinetixTheme = {
  readonly mode: ThemeMode
  readonly colors: KinetixPalette
  readonly accentOnText: string
  readonly typography: KinetixTypography
  readonly spacing: KinetixSpacing
}

function createKinetixTheme(mode: ThemeMode): KinetixTheme {
  const colors = mode === "light" ? lightPalette : darkPalette
  const accentOnText = mode === "light" ? lightPalette.tile : darkPalette.bg

  return {
    mode,
    colors,
    accentOnText,
    typography: kinetixTypography,
    spacing: kinetixSpacing
  }
}

export type { KinetixTheme }
export { createKinetixTheme }
