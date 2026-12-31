import type { SellerAppRole } from "../models/auth/user_role.type"
import type { AppRoute } from "./app_route.type"

const publicRoutes = new Set<AppRoute["name"]>(["sign_in", "sign_up", "two_factor", "update_required"])
const customerRoutes = new Set<AppRoute["name"]>(["onboarding", "security"])

function resolveAllowedRoute(requested: AppRoute, role: SellerAppRole | null, requiresMfa: boolean): AppRoute {
  if (requested.name === "update_required") {
    return requested
  }

  if (requiresMfa) {
    return { name: "two_factor" }
  }

  if (role === null) {
    return publicRoutes.has(requested.name) ? requested : { name: "sign_in" }
  }

  if (role === "customer") {
    return customerRoutes.has(requested.name) ? requested : { name: "onboarding" }
  }

  if (publicRoutes.has(requested.name) || requested.name === "onboarding") {
    return { name: "overview" }
  }

  return requested
}

export { resolveAllowedRoute }
