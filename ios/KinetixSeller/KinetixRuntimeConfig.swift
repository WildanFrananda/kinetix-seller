import Foundation

@objc(KinetixRuntimeConfig)
final class KinetixRuntimeConfig: NSObject {
  @objc
  static func requiresMainQueueSetup() -> Bool {
    false
  }

  @objc
  func constantsToExport() -> [AnyHashable: Any] {
    let info = Bundle.main.infoDictionary ?? [:]
    let read: (String) -> String = { key in
      guard let raw = info[key] as? String else {
        return ""
      }
      if raw.hasPrefix("$(") && raw.hasSuffix(")") {
        return ""
      }
      return raw.trimmingCharacters(in: .whitespacesAndNewlines)
    }

    #if DEBUG
    let isDebug = true
    #else
    let isDebug = false
    #endif

    return [
      "apiBaseUrl": read("KinetixApiBaseUrl"),
      "wsBaseUrl": read("KinetixWsBaseUrl"),
      "appCheckProvider": read("KinetixAppCheckProvider"),
      "environment": read("KinetixEnvironment"),
      "appVersion": (info["CFBundleShortVersionString"] as? String) ?? "0.1.0",
      "isDebug": isDebug,
    ]
  }
}
