import type { RawAppConfig } from "../../core/config/app_config.type"

type RuntimeConfigPort = {
  readRawConfig(): RawAppConfig
}

export type { RuntimeConfigPort }
