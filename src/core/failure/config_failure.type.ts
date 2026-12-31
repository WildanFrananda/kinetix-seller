type ConfigFailure = {
  readonly kind: "config"
  readonly reason:
    | "missing_api_base_url"
    | "invalid_api_base_url"
    | "non_https_api_base_url"
    | "missing_ws_base_url"
    | "invalid_ws_base_url"
    | "non_wss_ws_base_url"
    | "debug_app_check_in_release"
    | "missing_app_check_provider"
    | "missing_app_version"
}

export type { ConfigFailure }
