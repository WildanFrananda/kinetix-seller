type LockedSharedFile = {
  path: string
  from: string
  sha256: string
}

type SharedLock = {
  source: string
  files: LockedSharedFile[]
}

export type { LockedSharedFile, SharedLock }
