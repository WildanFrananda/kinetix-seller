import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import axe from "axe-core"
import { afterEach, describe, expect, test, vi } from "vitest"
import { App } from "../../../../src/ui/app"

function mockSessionFetch(payload: unknown, status = 200): void {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      return new Response(JSON.stringify(payload), {
        status,
        headers: { "Content-Type": "application/json" }
      })
    })
  )
}

describe("BootstrapScreen and App web rendering", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test("renders Kinetix Seller shell, toggles locale/theme, and passes axe-core with zero violations", async () => {
    mockSessionFetch({ authenticated: false })

    const { container } = render(<App />)

    await waitFor(() => {
      expect(screen.getByText("Signed out — ready for merchant authentication.")).toBeInTheDocument()
    })

    const darkAudit = await axe.run(container)
    expect(darkAudit.violations).toEqual([])

    fireEvent.click(screen.getByRole("button", { name: "ID" }))
    await waitFor(() => {
      expect(screen.getByText("Ruang Kerja Operasional Penjual")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole("button", { name: "Terang" }))
    const lightAudit = await axe.run(container)
    expect(lightAudit.violations).toEqual([])
  })

  test("renders fail-fast ConfigErrorApp when native runtime configuration is invalid", async () => {
    const { container } = render(
      <App
        overrideRawConfig={{
          mode: "native_bearer",
          apiBaseUrl: "http://insecure.example.invalid",
          wsBaseUrl: "wss://api.example.invalid/ws/v1/events",
          appCheckProvider: "play_integrity",
          environment: "production",
          appVersion: "1.0.0",
          isDebug: false
        }}
      />
    )

    expect(screen.getByText("Configuration Error")).toBeInTheDocument()
    expect(screen.getByText(/non_https_api_base_url/)).toBeInTheDocument()

    const errorAudit = await axe.run(container)
    expect(errorAudit.violations).toEqual([])
  })
})
