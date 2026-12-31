import { resolve } from "node:path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

const config = defineConfig({
  plugins: [react()],
  define: {
    __DEV__: JSON.stringify(true)
  },
  resolve: {
    extensions: [".web.tsx", ".web.ts", ".web.mjs", ".web.js", ".tsx", ".ts", ".mjs", ".js", ".json"],
    mainFields: ["browser", "module", "main"],
    alias: [{ find: /^react-native$/, replacement: "react-native-web" }]
  },
  ssr: {
    noExternal: [/react-native-safe-area-context/, /react-native-web/, /@react-navigation/]
  },
  test: {
    environment: "jsdom",
    globals: false,
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: ["tests/native/**/*.native.test.{ts,tsx}", "node_modules/**", "dist/**"],
    setupFiles: [resolve(__dirname, "tests/setup.ts")],
    server: {
      deps: {
        inline: [/react-native/, /@react-navigation/]
      }
    }
  }
})

export default config
