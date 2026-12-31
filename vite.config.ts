import { resolve } from "node:path"
import react from "@vitejs/plugin-react"
import type { Plugin } from "vite"
import { defineConfig } from "vite"

const nativeOnlyModules = [
  "react-native-keychain",
  "@react-native-firebase/app",
  "@react-native-firebase/app-check",
  "@react-native-firebase/messaging",
  "react-native-webview",
  "react-native-webrtc",
  "react-native-incall-manager",
  "react-native-callkeep",
  "react-native-vision-camera",
  "react-native-image-picker",
  "react-native-mmkv",
  "react-native-print",
  "react-native-device-info"
]

function nativeImportGuardPlugin(): Plugin {
  return {
    name: "kinetix-native-import-guard",
    enforce: "pre",
    resolveId(source) {
      const matched = nativeOnlyModules.find((name) => source === name || source.startsWith(`${name}/`))
      if (matched !== undefined) {
        throw new Error(
          `Native-only module "${source}" cannot be bundled for web; isolate it behind a *.native.ts adapter`
        )
      }

      return null
    }
  }
}

function nativeAliasMap(stubPath: string): Record<string, string> {
  const map: Record<string, string> = {
    "react-native": "react-native-web"
  }

  for (const name of nativeOnlyModules) {
    map[name] = stubPath
  }

  return map
}

const rootDir = resolve(__dirname, "web")
const stubPath = resolve(__dirname, "web/native_only_stub.ts")

const config = defineConfig(function buildViteConfig({ command, mode }) {
  return {
    root: rootDir,
    publicDir: resolve(__dirname, "web/public"),
    plugins: [nativeImportGuardPlugin(), react()],
    define: {
      __DEV__: JSON.stringify(command === "serve"),
      "process.env.NODE_ENV": JSON.stringify(mode)
    },
    resolve: {
      extensions: [".web.tsx", ".web.ts", ".web.mjs", ".web.js", ".tsx", ".ts", ".mjs", ".js", ".json"],
      alias: nativeAliasMap(stubPath)
    },
    build: {
      outDir: resolve(__dirname, "dist/client"),
      emptyOutDir: true,
      sourcemap: false,
      target: "es2023"
    },
    server: {
      port: 5173,
      strictPort: true
    }
  }
})

export default config
