import { readdirSync, readFileSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import { describe, expect, test } from "vitest"
import { sha256Hex } from "../../scripts/sha256_hex"
import type { SharedLock } from "../../scripts/types/shared_lock.type"
import {
  findCommentViolations,
  findConsoleViolations,
  findDeclarationStructureViolations,
  findDisallowedFilenameViolations,
  findFailureProseViolations,
  findFeatureGroupingViolations,
  findHardcodedColorViolations,
  findImportDirectionViolations,
  findMobxDisciplineViolations,
  findNavigationGateViolations,
  findPlatformIsolationViolations,
  findThinScreenViolations
} from "./gate_scanners"

const projectRoot = resolve(__dirname, "../..")
const srcRoot = resolve(projectRoot, "src")
const testsRoot = resolve(projectRoot, "tests")

function listTsFiles(dir: string): string[] {
  const found: string[] = []

  for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) {
      continue
    }

    if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      found.push(join(entry.parentPath, entry.name))
    }
  }

  return found.sort()
}

describe("architecture gate synthetic meta-tests", () => {
  test("catches import direction violations and ViewModel React imports", () => {
    expect(
      findImportDirectionViolations(
        "ui/screens/shell/bad_screen.tsx",
        `import { SessionRepositoryImpl } from "../../../repositories/auth/session_repository_impl"`
      )
    ).not.toEqual([])

    expect(
      findImportDirectionViolations("viewmodels/shell/bad_vm.ts", `import { useEffect } from "react"`)
    ).not.toEqual([])

    expect(
      findImportDirectionViolations(
        "ui/screens/shell/bad_di_screen.tsx",
        `import { createRootStore } from "../../../di/create_root_store"`
      )
    ).not.toEqual([])

    expect(
      findImportDirectionViolations("ui/app.tsx", `import { createRootStore } from "../di/create_root_store"`)
    ).toEqual([])
  })

  test("catches web/native platform isolation violations", () => {
    expect(
      findPlatformIsolationViolations(
        "src/services/auth/shared_auth.ts",
        `import Keychain from "react-native-keychain"`
      )
    ).not.toEqual([])

    expect(
      findPlatformIsolationViolations(
        "src/services/storage/shared_storage.ts",
        `function read() { return window.localStorage.getItem("k") }`
      )
    ).not.toEqual([])

    expect(
      findPlatformIsolationViolations(
        "src/services/storage/ok_storage.web.ts",
        `function read() { return window.localStorage.getItem("k") }`
      )
    ).toEqual([])
  })

  test("catches feature grouping, multiple classes, and prose failure properties", () => {
    expect(findFeatureGroupingViolations("models/flat_model.ts")).not.toEqual([])
    expect(findFeatureGroupingViolations("models/auth/ok_model.ts")).toEqual([])

    expect(findDeclarationStructureViolations("viewmodels/root/two.ts", "class A {}\nclass B {}")).not.toEqual([])
    expect(
      findDeclarationStructureViolations("repositories/auth/session_repository.ts", "class SessionRepositoryImpl {}")
    ).not.toEqual([])

    expect(
      findFailureProseViolations(
        "core/failure/bad_failure.type.ts",
        `type BadFailure = { kind: "bad"; message: string }`
      )
    ).not.toEqual([])

    expect(
      findFailureProseViolations("core/failure/ok_failure.type.ts", `type OkFailure = { kind: "ok"; code: string }`)
    ).toEqual([])
  })

  test("catches navigation callbacks, raw string navigate, helper screen widgets, and hardcoded colors", () => {
    expect(
      findNavigationGateViolations(
        "viewmodels/auth/sign_in_view_model.ts",
        `class SignInViewModel { submit(onDone: () => void) { onDone() } }`
      )
    ).not.toEqual([])

    expect(
      findNavigationGateViolations(
        "ui/screens/auth/sign_in_screen.tsx",
        `function Screen(navigation: { navigate: (n: string) => void }) { navigation.navigate("Overview") }`
      )
    ).not.toEqual([])

    expect(
      findThinScreenViolations(
        "ui/screens/shell/bloated_screen.tsx",
        `function Helper() { return <div /> }\nfunction Screen() { return <Helper /> }`
      )
    ).not.toEqual([])

    expect(findHardcodedColorViolations("ui/components/common/card.tsx", `const bg = "#131210"`)).not.toEqual([])
    expect(findHardcodedColorViolations("ui/theme/kinetix_palette.ts", `const bg = "#131210"`)).toEqual([])
  })

  test("catches legacy MobX decorators, undisposed reactions, comments, console, and bad filenames", () => {
    expect(
      findMobxDisciplineViolations("viewmodels/root/old_store.ts", `class OldStore { @observable count = 0 }`)
    ).not.toEqual([])

    expect(
      findMobxDisciplineViolations(
        "viewmodels/shell/leaky_vm.ts",
        `class LeakyVm { constructor() { reaction(() => 1, () => {}) } }`
      )
    ).not.toEqual([])

    expect(findCommentViolations("src/core/a.ts", `const url = "https://example.invalid"\nconst x = 1`)).toEqual([])
    expect(findCommentViolations("src/core/a.ts", `const x = 1 // trailing`)).not.toEqual([])
    expect(findConsoleViolations("src/viewmodels/root/store.ts", `console.log("leak")`)).not.toEqual([])
    expect(findDisallowedFilenameViolations("src/viewmodels/phase1_temp.ts")).not.toEqual([])
  })
})

describe("kinetix-seller repository architecture gates", () => {
  const srcFiles = listTsFiles(srcRoot)
  const testFiles = listTsFiles(testsRoot)

  test("passes all 10 static AST gates across src/ and tests/", () => {
    const violations: string[] = []

    for (const fullPath of srcFiles) {
      const relFromSrc = relative(srcRoot, fullPath).replaceAll("\\", "/")
      const relFromRoot = relative(projectRoot, fullPath).replaceAll("\\", "/")
      const source = readFileSync(fullPath, "utf8")

      violations.push(
        ...findImportDirectionViolations(relFromSrc, source),
        ...findPlatformIsolationViolations(relFromRoot, source),
        ...findFeatureGroupingViolations(relFromSrc),
        ...findDeclarationStructureViolations(relFromSrc, source),
        ...findFailureProseViolations(relFromSrc, source),
        ...findNavigationGateViolations(relFromSrc, source),
        ...findThinScreenViolations(relFromSrc, source),
        ...findHardcodedColorViolations(relFromSrc, source),
        ...findMobxDisciplineViolations(relFromSrc, source),
        ...findCommentViolations(relFromRoot, source),
        ...findConsoleViolations(relFromSrc, source),
        ...findDisallowedFilenameViolations(relFromRoot)
      )
    }

    for (const fullPath of testFiles) {
      const relFromRoot = relative(projectRoot, fullPath).replaceAll("\\", "/")
      const source = readFileSync(fullPath, "utf8")
      violations.push(...findCommentViolations(relFromRoot, source), ...findDisallowedFilenameViolations(relFromRoot))
    }

    expect(violations).toEqual([])
  })

  test("shared.lock.json matches local Kinetix design tokens and brand marks", () => {
    const lock = JSON.parse(readFileSync(resolve(projectRoot, "shared.lock.json"), "utf8")) as SharedLock
    expect(lock.files.length).toBeGreaterThanOrEqual(4)

    for (const entry of lock.files) {
      const diskHash = sha256Hex(readFileSync(resolve(projectRoot, entry.path)))
      expect(diskHash).toBe(entry.sha256)
    }
  })
})
