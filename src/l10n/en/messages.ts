const enMessages = {
  appName: "Kinetix Seller",
  appSubtitle: "Merchant Operations Workspace",
  shellBadgeReady: "Foundation Ready",
  shellStatusRestoring: "Checking active merchant session...",
  shellStatusSignedOut: "Signed out — ready for merchant authentication.",
  shellStatusSignedIn: "Signed in as {role} ({principalId}).",
  shellStatusMfaPending: "Two-factor verification required before workspace access.",
  shellStatusUnreadable: "Session check failed. Retry when connectivity returns.",
  shellRetryButton: "Retry Session Check",
  shellModeWebBff: "Web Edge BFF",
  shellModeNativeBearer: "Mobile Bearer",
  shellEnvironmentLabel: "Environment",
  shellRuntimeModeLabel: "Auth Transport",
  shellVersionLabel: "Build Version",
  shellSessionLabel: "Session State",
  themeSwitchToLight: "Light",
  themeSwitchToDark: "Dark",
  localeSwitchLabel: "Language",
  configErrorTitle: "Configuration Error",
  configErrorDescription: "The application cannot start until required runtime configuration is valid.",
  failureNetwork: "Unable to reach Kinetix servers. Check your connection and try again.",
  failureTimeout: "The request timed out before completing. Please try again.",
  failureUnauthorized: "Your session is no longer valid. Sign in again to continue.",
  failureForbidden: "This account does not have permission for this seller action.",
  failureValidation: "Check the highlighted fields and try again.",
  failureRateLimited: "Too many requests. Wait {seconds} seconds before trying again.",
  failureBotChallenge: "Complete the security verification challenge to continue.",
  failureUpgradeRequired: "Update Kinetix Seller to version {version} or newer to continue.",
  failureServiceUnavailable: "Kinetix services are temporarily unavailable. Please try again shortly.",
  failureConflict: "This action conflicts with the latest state. Refresh and try again.",
  failureNotFound: "The requested record could not be found.",
  failureConfig: "Application configuration is invalid ({reason}).",
  failureUnexpected: "Something unexpected went wrong. Please try again."
} as const

type MessageKey = keyof typeof enMessages

type MessageCatalogue = Readonly<Record<MessageKey, string>>

export type { MessageCatalogue, MessageKey }
export { enMessages }
