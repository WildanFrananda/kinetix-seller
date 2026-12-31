package com.kinetix.seller

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule

class KinetixRuntimeConfigModule(
  reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {
  override fun getName(): String = "KinetixRuntimeConfig"

  override fun getConstants(): Map<String, Any> =
    mapOf(
      "apiBaseUrl" to BuildConfig.KINETIX_API_BASE_URL,
      "wsBaseUrl" to BuildConfig.KINETIX_WS_BASE_URL,
      "appCheckProvider" to BuildConfig.KINETIX_APP_CHECK_PROVIDER,
      "environment" to BuildConfig.KINETIX_ENVIRONMENT,
      "appVersion" to BuildConfig.VERSION_NAME,
      "isDebug" to BuildConfig.DEBUG,
    )
}
