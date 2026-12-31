type AppRoute =
  | { readonly name: "sign_in" }
  | { readonly name: "sign_up" }
  | { readonly name: "two_factor" }
  | { readonly name: "onboarding" }
  | { readonly name: "overview" }
  | { readonly name: "store_setup" }
  | { readonly name: "products" }
  | { readonly name: "product_editor"; readonly sku?: string }
  | { readonly name: "packing" }
  | { readonly name: "promotions" }
  | { readonly name: "returns" }
  | { readonly name: "earnings" }
  | { readonly name: "reviews" }
  | { readonly name: "security" }
  | { readonly name: "update_required" }

export type { AppRoute }
