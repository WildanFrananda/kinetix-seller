type LayoutLocation = {
  start: { line: number }
  end: { line: number }
}

type LayoutComment = {
  loc?: LayoutLocation
}

type LayoutNode = {
  type: string
  name?: string
  loc?: LayoutLocation
  leadingComments?: LayoutComment[]
  [key: string]: unknown
}

export type { LayoutComment, LayoutLocation, LayoutNode }
