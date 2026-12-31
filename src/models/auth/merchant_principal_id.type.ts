type MerchantPrincipalId = string & { readonly __brand: "MerchantPrincipalId" }

function asMerchantPrincipalId(raw: string): MerchantPrincipalId {
  return raw as MerchantPrincipalId
}

export type { MerchantPrincipalId }
export { asMerchantPrincipalId }
