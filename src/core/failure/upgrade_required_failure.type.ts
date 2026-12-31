type UpgradeRequiredFailure = {
  readonly kind: "upgrade_required"
  readonly minimumVersion: string
  readonly storeUrl: string
}

export type { UpgradeRequiredFailure }
