import type { PlatformKind } from "../models/common/platform_kind.type"
import type { AuthSessionPort } from "../services/auth/auth_session_port.type"
import type { RuntimeConfigPort } from "../services/config/runtime_config_port.type"
import type { PreferencesStorage } from "../services/storage/preferences_storage.type"
import type { ApiTransport } from "../services/transport/api_transport.type"

type PlatformAdapters = {
  readonly platform: PlatformKind
  readonly runtimeConfig: RuntimeConfigPort
  readonly transport: ApiTransport
  readonly authSession: AuthSessionPort
  readonly preferencesStorage: PreferencesStorage
}

export type { PlatformAdapters }
