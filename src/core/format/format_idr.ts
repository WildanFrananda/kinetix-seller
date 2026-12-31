function formatIdr(amount: number, locale: "en" | "id"): string {
  const safeAmount = Number.isFinite(amount) ? Math.trunc(amount) : 0
  const absolute = Math.abs(safeAmount)
  const grouped = absolute.toString().replace(/\B(?=(\d{3})+(?!\d))/g, locale === "id" ? "." : ",")
  const prefix = safeAmount < 0 ? "-Rp " : "Rp "

  return `${prefix}${grouped}`
}

export { formatIdr }
