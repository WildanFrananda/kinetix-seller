import "@fontsource-variable/inter"
import "@fontsource-variable/geist-mono"
import "../src/styles/kx-tokens.css"
import "../src/styles/web_base.css"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "../src/ui/app"

const mountNode = document.getElementById("root")
if (mountNode === null) {
  throw new Error("Missing #root mount container")
}

createRoot(mountNode).render(
  <StrictMode>
    <App />
  </StrictMode>
)
