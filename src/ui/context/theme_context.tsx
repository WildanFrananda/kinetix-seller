import { observer } from "mobx-react-lite"
import type { ReactNode } from "react"
import { createContext, useContext, useMemo } from "react"
import type { KinetixTheme } from "../theme/kinetix_theme"
import { createKinetixTheme } from "../theme/kinetix_theme"
import { useRootStore } from "./root_store_context"

const ThemeContext = createContext<KinetixTheme>(createKinetixTheme("dark"))

type ThemeProviderProps = {
  readonly children: ReactNode
}

function ThemeProviderInner({ children }: ThemeProviderProps): ReactNode {
  const root = useRootStore()
  const mode = root.preferencesStore.theme
  const theme = useMemo(() => createKinetixTheme(mode), [mode])

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
}

const ThemeProvider = observer(ThemeProviderInner)

function useTheme(): KinetixTheme {
  return useContext(ThemeContext)
}

export type { ThemeProviderProps }
export { ThemeProvider, useTheme }
