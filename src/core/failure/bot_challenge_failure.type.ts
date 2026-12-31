type BotChallengeFailure = {
  readonly kind: "bot_challenge"
  readonly code: string
  readonly challengeUrl: string
}

export type { BotChallengeFailure }
