import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"

const tokenSourcePath = "src/styles/kx-tokens.css"
const paletteOutputPath = "src/ui/theme/kinetix_palette.ts"

const requiredVars = [
  ["fg", "--kx-fg"],
  ["gray1", "--kx-gray-1"],
  ["gray2", "--kx-gray-2"],
  ["gray3", "--kx-gray-3"],
  ["gray4", "--kx-gray-4"],
  ["gray5", "--kx-gray-5"],
  ["gray6", "--kx-gray-6"],
  ["gray7", "--kx-gray-7"],
  ["bg", "--kx-bg"],
  ["accentLow", "--kx-accent-low"],
  ["accent", "--kx-accent"],
  ["accentHigh", "--kx-accent-high"],
  ["rule", "--kx-rule"],
  ["ruleStrong", "--kx-rule-strong"],
  ["surface", "--kx-surface"],
  ["tile", "--kx-tile"],
  ["laneA", "--kx-lane-a"],
  ["laneB", "--kx-lane-b"]
] as const

function parseVars(block: string): Record<string, string> {
  const result: Record<string, string> = {}

  for (const match of block.matchAll(/(--kx-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    const key = match[1]
    const value = match[2]
    if (key !== undefined && value !== undefined) {
      result[key.trim()] = value.trim()
    }
  }

  return result
}

function extractBlock(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))
  if (match === null || match[1] === undefined) {
    throw new Error(`Missing CSS block for ${selector} in ${tokenSourcePath}`)
  }

  return match[1]
}

function formatPaletteObject(name: string, vars: Record<string, string>): string {
  const entries = requiredVars.map(function formatEntry([field, cssVar]) {
    const value = vars[cssVar]
    if (value === undefined) {
      throw new Error(`Missing CSS variable ${cssVar} in ${tokenSourcePath}`)
    }

    return `  ${field}: "${value}"`
  })

  return `const ${name}: KinetixPalette = {\n${entries.join(",\n")}\n}`
}

const css = readFileSync(tokenSourcePath, "utf8")
const darkVars = parseVars(extractBlock(css, ":root"))
const lightVars = parseVars(extractBlock(css, ':root[data-theme="light"]'))

const typeFields = requiredVars.map(([field]) => `  readonly ${field}: string`).join("\n")

const generated = [
  "type KinetixPalette = {",
  typeFields,
  "}",
  "",
  formatPaletteObject("darkPalette", darkVars),
  "",
  formatPaletteObject("lightPalette", lightVars),
  "",
  "export type { KinetixPalette }",
  "export { darkPalette, lightPalette }",
  ""
].join("\n")

mkdirSync(dirname(paletteOutputPath), { recursive: true })
writeFileSync(paletteOutputPath, generated)
console.log(`synced ${requiredVars.length} Kinetix palette tokens -> ${paletteOutputPath}`)
