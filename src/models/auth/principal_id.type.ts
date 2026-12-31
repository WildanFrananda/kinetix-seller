type PrincipalId = string & { readonly __brand: "PrincipalId" }

function asPrincipalId(raw: string): PrincipalId {
  return raw as PrincipalId
}

export type { PrincipalId }
export { asPrincipalId }
