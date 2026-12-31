import type { ReactNode } from "react"
import { createContext, useContext } from "react"
import type { RootStore } from "../../viewmodels/root/root_store"

const RootStoreContext = createContext<RootStore | null>(null)

type RootStoreProviderProps = {
  readonly store: RootStore
  readonly children: ReactNode
}

function RootStoreProvider({ store, children }: RootStoreProviderProps): ReactNode {
  return <RootStoreContext.Provider value={store}>{children}</RootStoreContext.Provider>
}

function useRootStore(): RootStore {
  const store = useContext(RootStoreContext)
  if (store === null) {
    throw new Error("useRootStore must be used inside RootStoreProvider")
  }

  return store
}

export type { RootStoreProviderProps }
export { RootStoreProvider, useRootStore }
