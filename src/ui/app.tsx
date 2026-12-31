import type { ReactNode } from "react"
import { useEffect, useRef } from "react"
import { SafeAreaProvider } from "react-native-safe-area-context"
import type { RawAppConfig } from "../core/config/app_config.type"
import type { ConfigFailure } from "../core/failure/config_failure.type"
import type { Result } from "../core/result/result"
import { createRootStore } from "../di/create_root_store"
import type { RootStore } from "../viewmodels/root/root_store"
import { ConfigErrorApp } from "./config_error_app"
import { L10nProvider } from "./context/l10n_context"
import { RootStoreProvider } from "./context/root_store_context"
import { ThemeProvider } from "./context/theme_context"
import { BootstrapScreen } from "./screens/shell/bootstrap_screen"

type AppProps = {
  readonly overrideRawConfig?: RawAppConfig
}

function App({ overrideRawConfig }: AppProps): ReactNode {
  const storeResultRef = useRef<Result<RootStore, ConfigFailure> | null>(null)
  if (storeResultRef.current === null) {
    storeResultRef.current = createRootStore(overrideRawConfig)
  }

  const storeResult = storeResultRef.current

  useEffect(() => {
    if (!storeResult.ok) {
      return
    }

    const store = storeResult.value
    void store.bootstrap()

    return () => {
      store.dispose()
    }
  }, [storeResult])

  if (!storeResult.ok) {
    return (
      <SafeAreaProvider>
        <ConfigErrorApp failure={storeResult.failure} />
      </SafeAreaProvider>
    )
  }

  return (
    <SafeAreaProvider>
      <RootStoreProvider store={storeResult.value}>
        <ThemeProvider>
          <L10nProvider>
            <BootstrapScreen />
          </L10nProvider>
        </ThemeProvider>
      </RootStoreProvider>
    </SafeAreaProvider>
  )
}

export type { AppProps }
export { App }
