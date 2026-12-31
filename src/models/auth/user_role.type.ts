type SellerAppRole = "customer" | "seller"

function parseSellerAppRole(raw: string): SellerAppRole | null {
  if (raw === "customer" || raw === "seller") {
    return raw
  }

  if (raw === "merchant") {
    return "seller"
  }

  return null
}

export type { SellerAppRole }
export { parseSellerAppRole }
