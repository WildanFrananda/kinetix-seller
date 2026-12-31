import { useEffect, useRef } from "react"

type DisposableViewModel = {
  dispose(): void
}

function useViewModel<T extends DisposableViewModel>(factory: () => T): T {
  const ref = useRef<T | null>(null)
  if (ref.current === null) {
    ref.current = factory()
  }

  useEffect(() => {
    const current = ref.current

    return () => {
      if (current !== null) {
        current.dispose()
        ref.current = null
      }
    }
  }, [])

  return ref.current
}

export type { DisposableViewModel }
export { useViewModel }
