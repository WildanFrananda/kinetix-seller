import type { PrincipalId } from "./principal_id.type"
import type { SellerAppRole } from "./user_role.type"

type SessionIdentity = {
  readonly principalId: PrincipalId
  readonly role: SellerAppRole
  readonly expiresAt: string
}

export type { SessionIdentity }
