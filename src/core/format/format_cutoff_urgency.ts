type CutoffUrgency = "calm" | "soon" | "past"

function classifyCutoffUrgency(currentHour: number, cutoffHour: number): CutoffUrgency {
  const remaining = cutoffHour - currentHour
  if (remaining <= 0) {
    return "past"
  }

  if (remaining <= 2) {
    return "soon"
  }

  return "calm"
}

export type { CutoffUrgency }
export { classifyCutoffUrgency }
