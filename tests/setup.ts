import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"
import { configureMobx } from "../src/core/mvvm/mobx_config"

configureMobx()

afterEach(() => {
  cleanup()
})
