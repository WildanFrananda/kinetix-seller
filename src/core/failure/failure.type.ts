import type { BotChallengeFailure } from "./bot_challenge_failure.type"
import type { ConfigFailure } from "./config_failure.type"
import type { ConflictFailure } from "./conflict_failure.type"
import type { ForbiddenFailure } from "./forbidden_failure.type"
import type { NetworkFailure } from "./network_failure.type"
import type { NotFoundFailure } from "./not_found_failure.type"
import type { RateLimitedFailure } from "./rate_limited_failure.type"
import type { ServiceUnavailableFailure } from "./service_unavailable_failure.type"
import type { TimeoutFailure } from "./timeout_failure.type"
import type { UnauthorizedFailure } from "./unauthorized_failure.type"
import type { UnexpectedFailure } from "./unexpected_failure.type"
import type { UpgradeRequiredFailure } from "./upgrade_required_failure.type"
import type { ValidationFailure } from "./validation_failure.type"

type Failure =
  | BotChallengeFailure
  | ConfigFailure
  | ConflictFailure
  | ForbiddenFailure
  | NetworkFailure
  | NotFoundFailure
  | RateLimitedFailure
  | ServiceUnavailableFailure
  | TimeoutFailure
  | UnauthorizedFailure
  | UnexpectedFailure
  | UpgradeRequiredFailure
  | ValidationFailure

export type { Failure }
