type LayoutFix = { insertBlankBefore: number } | { removeBlankLine: number }

type LayoutProblem = {
  line: number
  rule: string
  fix: LayoutFix
}

export type { LayoutFix, LayoutProblem }
