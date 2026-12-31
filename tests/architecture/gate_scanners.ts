import { dirname, normalize, relative, resolve } from "node:path"
import { parse } from "@babel/parser"

type AstNode = {
  readonly type: string
  readonly [key: string]: unknown
}

const allowedLayerImports: Readonly<Record<string, ReadonlySet<string>>> = {
  core: new Set(["core"]),
  models: new Set(["models", "core"]),
  dto: new Set(["dto", "models", "core"]),
  state: new Set(["state", "models", "core"]),
  services: new Set(["services", "dto", "models", "core"]),
  repositories: new Set(["repositories", "services", "dto", "models", "state", "core"]),
  routes: new Set(["routes", "models"]),
  viewmodels: new Set(["viewmodels", "repositories", "services", "state", "routes", "models", "core"]),
  l10n: new Set(["l10n", "models", "core"]),
  di: new Set(["di", "viewmodels", "repositories", "services", "models", "core"]),
  ui: new Set(["ui", "viewmodels", "state", "routes", "models", "core", "l10n"])
}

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

const domGlobals = new Set(["window", "document", "localStorage", "BroadcastChannel", "Worker", "indexedDB"])

const featureGroupedLayers = new Set(["dto", "models", "repositories", "services", "state", "viewmodels"])

const forbiddenViewModelPackages = new Set(["react", "react-dom", "react-native", "react-native-web"])

const forbiddenFailureProps = new Set([
  "message",
  "displayMessage",
  "userMessage",
  "errorText",
  "errorMessage",
  "description",
  "title"
])

const forbiddenLegacyDecorators = new Set(["observable", "action", "computed", "makeObservable"])

const disallowedFilenamePattern = /^(fase|phase|sprint|misc|fixes|temp|wip|scratch|draft)/i

const colorLiteralPattern = /(?:#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b|\brgba?\s*\()/

function isAstNode(value: unknown): value is AstNode {
  return typeof value === "object" && value !== null && typeof Reflect.get(value, "type") === "string"
}

function parseSource(source: string, filePath: string) {
  const plugins: Array<"typescript" | "jsx" | "decorators-legacy"> = filePath.endsWith(".tsx")
    ? ["typescript", "jsx", "decorators-legacy"]
    : ["typescript", "decorators-legacy"]

  return parse(source, { sourceType: "module", plugins })
}

function walkAst(root: unknown, visit: (node: AstNode, parent: AstNode | null, key: string | null) => void): void {
  const stack: Array<{ node: unknown; parent: AstNode | null; key: string | null }> = [
    { node: root, parent: null, key: null }
  ]

  while (stack.length > 0) {
    const current = stack.pop()
    if (current === undefined || !isAstNode(current.node)) {
      continue
    }

    visit(current.node, current.parent, current.key)

    for (const [key, value] of Object.entries(current.node)) {
      if (key === "loc" || key === "start" || key === "end" || key === "extra") {
        continue
      }

      if (Array.isArray(value)) {
        for (const item of value) {
          stack.push({ node: item, parent: current.node, key })
        }
      } else if (isAstNode(value)) {
        stack.push({ node: value, parent: current.node, key })
      }
    }
  }
}

function collectImportSpecifiers(source: string, filePath: string): string[] {
  const ast = parseSource(source, filePath)
  const specifiers: string[] = []

  walkAst(ast.program, (node) => {
    if (
      (node.type === "ImportDeclaration" ||
        node.type === "ExportNamedDeclaration" ||
        node.type === "ExportAllDeclaration") &&
      isAstNode(node.source) &&
      typeof node.source.value === "string"
    ) {
      specifiers.push(node.source.value)
    }

    if (
      node.type === "CallExpression" &&
      isAstNode(node.callee) &&
      node.callee.type === "Import" &&
      Array.isArray(node.arguments) &&
      isAstNode(node.arguments[0]) &&
      node.arguments[0].type === "StringLiteral" &&
      typeof node.arguments[0].value === "string"
    ) {
      specifiers.push(node.arguments[0].value)
    }
  })

  return specifiers
}

function layerOf(relFromSrc: string): string | null {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  const first = normalized.split("/")[0]

  return first !== undefined && first.length > 0 ? first : null
}

function resolveTargetLayer(relFromSrc: string, specifier: string): string | null {
  if (!specifier.startsWith(".")) {
    return null
  }

  const fakeSrcRoot = "/virtual/src"
  const fullFile = resolve(fakeSrcRoot, relFromSrc)
  const target = resolve(dirname(fullFile), specifier)
  const targetRel = relative(fakeSrcRoot, target).replaceAll("\\", "/")
  if (targetRel.startsWith("..")) {
    return null
  }

  return layerOf(targetRel)
}

function findImportDirectionViolations(relFromSrc: string, source: string): string[] {
  const sourceLayer = layerOf(relFromSrc)
  if (sourceLayer === null) {
    return []
  }

  const allowed = allowedLayerImports[sourceLayer]
  if (allowed === undefined) {
    return []
  }

  const violations: string[] = []
  const normalizedRel = normalize(relFromSrc).replaceAll("\\", "/")

  for (const specifier of collectImportSpecifiers(source, relFromSrc)) {
    if (sourceLayer === "viewmodels" && forbiddenViewModelPackages.has(specifier)) {
      violations.push(`${normalizedRel}: viewmodels must not import "${specifier}"`)
      continue
    }

    if (sourceLayer === "core" && forbiddenViewModelPackages.has(specifier)) {
      violations.push(`${normalizedRel}: core must not import "${specifier}"`)
      continue
    }

    const targetLayer = resolveTargetLayer(relFromSrc, specifier)
    if (targetLayer === null) {
      continue
    }

    if (normalizedRel === "ui/app.tsx" && targetLayer === "di") {
      continue
    }

    if (!allowed.has(targetLayer)) {
      violations.push(`${normalizedRel}: layer "${sourceLayer}" cannot import from "${targetLayer}" (${specifier})`)
    }
  }

  return violations
}

function isPropertyOrBindingIdentifier(parent: AstNode | null, key: string | null): boolean {
  if (parent === null) {
    return false
  }

  if (parent.type === "MemberExpression" && key === "property" && parent.computed !== true) {
    return true
  }

  if (parent.type === "ObjectProperty" && key === "key" && parent.computed !== true) {
    return true
  }

  if (
    parent.type === "TSPropertySignature" ||
    parent.type === "ImportSpecifier" ||
    parent.type === "ExportSpecifier" ||
    parent.type === "ClassMethod" ||
    parent.type === "ObjectMethod"
  ) {
    return key === "key" || key === "imported" || key === "exported"
  }

  return false
}

function findPlatformIsolationViolations(relPath: string, source: string): string[] {
  const normalized = normalize(relPath).replaceAll("\\", "/")
  const isNativeFile = /\.native\.tsx?$/.test(normalized)
  const isWebFile = /\.web\.tsx?$/.test(normalized) || normalized.startsWith("web/")
  const violations: string[] = []

  if (!isNativeFile) {
    for (const specifier of collectImportSpecifiers(source, normalized)) {
      const matched = nativeOnlyModules.find((name) => specifier === name || specifier.startsWith(`${name}/`))
      if (matched !== undefined) {
        violations.push(`${normalized}: non-native file imports native-only module "${specifier}"`)
      }
    }
  }

  if (!isWebFile) {
    const ast = parseSource(source, normalized)

    walkAst(ast.program, (node, parent, key) => {
      if (node.type !== "Identifier" || typeof node.name !== "string" || !domGlobals.has(node.name)) {
        return
      }

      if (isPropertyOrBindingIdentifier(parent, key)) {
        return
      }

      violations.push(`${normalized}: non-web file references DOM global "${node.name}"`)
    })
  }

  return violations
}

function findFeatureGroupingViolations(relFromSrc: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  const segments = normalized.split("/")
  const layer = segments[0]
  if (layer === undefined || !featureGroupedLayers.has(layer)) {
    return []
  }

  if (segments.length < 3) {
    return [`${normalized}: files under "${layer}/" must be grouped inside a feature subfolder`]
  }

  return []
}

function findDeclarationStructureViolations(relFromSrc: string, source: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  const ast = parseSource(source, normalized)
  const violations: string[] = []
  let classCount = 0

  for (const statement of ast.program.body) {
    if (statement.type === "ClassDeclaration") {
      classCount += 1
    }
  }

  if (classCount > 1) {
    violations.push(`${normalized}: declares ${classCount} classes; keep one primary class per file`)
  }

  if (normalized.startsWith("repositories/") && normalized.endsWith("_repository.ts") && classCount > 0) {
    violations.push(`${normalized}: repository contract file must not contain an implementation class`)
  }

  if (normalized.startsWith("core/failure/") && normalized !== "core/failure/failure.type.ts") {
    const typeAliases = ast.program.body.filter((statement) => statement.type === "TSTypeAliasDeclaration")
    if (typeAliases.length !== 1) {
      violations.push(`${normalized}: failure subtype file must declare exactly one type alias`)
    }
  }

  return violations
}

function findFailureProseViolations(relFromSrc: string, source: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  if (!normalized.startsWith("core/failure/")) {
    return []
  }

  const ast = parseSource(source, normalized)
  const violations: string[] = []

  walkAst(ast.program, (node) => {
    if (node.type === "TSPropertySignature" && isAstNode(node.key) && node.key.type === "Identifier") {
      const propName = String(node.key.name)
      if (forbiddenFailureProps.has(propName)) {
        violations.push(`${normalized}: failure subtype declares display prose property "${propName}"`)
      }
    }
  })

  return violations
}

function hasFunctionTypeAnnotation(param: unknown): boolean {
  if (!isAstNode(param)) {
    return false
  }

  const annotation = isAstNode(param.typeAnnotation) ? param.typeAnnotation.typeAnnotation : null

  return isAstNode(annotation) && annotation.type === "TSFunctionType"
}

function findNavigationGateViolations(relFromSrc: string, source: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  const ast = parseSource(source, normalized)
  const violations: string[] = []

  if (normalized.startsWith("viewmodels/")) {
    walkAst(ast.program, (node) => {
      if (node.type !== "ClassMethod" || node.accessibility === "private") {
        return
      }

      const params = Array.isArray(node.params) ? node.params : []
      for (const param of params) {
        const target = isAstNode(param) && param.type === "AssignmentPattern" ? param.left : param
        if (hasFunctionTypeAnnotation(target)) {
          const methodName = isAstNode(node.key) && typeof node.key.name === "string" ? node.key.name : "method"
          violations.push(`${normalized}: ViewModel ${methodName}() accepts a function-type callback`)
        }
      }
    })
  }

  if (normalized.startsWith("ui/screens/")) {
    walkAst(ast.program, (node) => {
      if (
        node.type === "CallExpression" &&
        isAstNode(node.callee) &&
        node.callee.type === "MemberExpression" &&
        isAstNode(node.callee.property) &&
        node.callee.property.type === "Identifier" &&
        node.callee.property.name === "navigate" &&
        Array.isArray(node.arguments) &&
        isAstNode(node.arguments[0]) &&
        node.arguments[0].type === "StringLiteral"
      ) {
        violations.push(
          `${normalized}: raw string navigation.navigate("${String(node.arguments[0].value)}") is forbidden`
        )
      }
    })
  }

  return violations
}

function containsJsx(node: AstNode): boolean {
  let found = false

  walkAst(node, (child) => {
    if (child.type === "JSXElement" || child.type === "JSXFragment") {
      found = true
    }
  })

  return found
}

function findThinScreenViolations(relFromSrc: string, source: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  if (!normalized.startsWith("ui/screens/")) {
    return []
  }

  const ast = parseSource(source, normalized)
  const jsxFunctions: string[] = []

  for (const statement of ast.program.body) {
    if (statement.type === "FunctionDeclaration" && containsJsx(statement as unknown as AstNode)) {
      const name = isAstNode(statement.id) && typeof statement.id.name === "string" ? statement.id.name : "anonymous"
      jsxFunctions.push(name)
    }
  }

  if (jsxFunctions.length > 1) {
    return [
      `${normalized}: screen file defines helper UI functions (${jsxFunctions.join(", ")}); extract to ui/components/`
    ]
  }

  return []
}

function findHardcodedColorViolations(relFromSrc: string, source: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  if (normalized.startsWith("ui/theme/")) {
    return []
  }

  const ast = parseSource(source, normalized)
  const violations: string[] = []

  walkAst(ast.program, (node) => {
    if (node.type === "StringLiteral" && typeof node.value === "string" && colorLiteralPattern.test(node.value)) {
      violations.push(`${normalized}: hardcoded color literal "${node.value}" outside ui/theme/`)
    }

    if (node.type === "TemplateElement" && isAstNode(node.value) && typeof node.value.raw === "string") {
      if (colorLiteralPattern.test(node.value.raw)) {
        violations.push(`${normalized}: hardcoded color literal in template outside ui/theme/`)
      }
    }
  })

  return violations
}

function findMobxDisciplineViolations(relFromSrc: string, source: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  const ast = parseSource(source, normalized)
  const violations: string[] = []

  walkAst(ast.program, (node) => {
    if (node.type === "Decorator") {
      const expr = node.expression
      const name =
        isAstNode(expr) && expr.type === "Identifier"
          ? String(expr.name)
          : isAstNode(expr) && expr.type === "CallExpression" && isAstNode(expr.callee)
            ? String(expr.callee.name)
            : "decorator"
      if (forbiddenLegacyDecorators.has(name)) {
        violations.push(`${normalized}: legacy MobX decorator @${name} is forbidden; use makeAutoObservable`)
      }
    }
  })

  if (normalized.startsWith("viewmodels/")) {
    for (const statement of ast.program.body) {
      if (statement.type !== "ClassDeclaration") {
        continue
      }

      let usesManagedEffect = false
      let hasDispose = false

      walkAst(statement as unknown as AstNode, (child) => {
        if (
          child.type === "CallExpression" &&
          isAstNode(child.callee) &&
          child.callee.type === "Identifier" &&
          (child.callee.name === "reaction" || child.callee.name === "autorun" || child.callee.name === "setInterval")
        ) {
          usesManagedEffect = true
        }

        if (
          child.type === "ClassMethod" &&
          isAstNode(child.key) &&
          child.key.type === "Identifier" &&
          child.key.name === "dispose"
        ) {
          hasDispose = true
        }
      })

      if (usesManagedEffect && !hasDispose) {
        violations.push(`${normalized}: ViewModel registers reaction/autorun/setInterval without a dispose() method`)
      }
    }
  }

  return violations
}

function findCommentViolations(relPath: string, source: string): string[] {
  const ast = parseSource(source, relPath)
  const comments = ast.comments ?? []
  if (comments.length === 0) {
    return []
  }

  return [`${relPath}: contains ${comments.length} code comment(s); source and tests must stay comment-free`]
}

function findConsoleViolations(relFromSrc: string, source: string): string[] {
  const normalized = normalize(relFromSrc).replaceAll("\\", "/")
  if (normalized === "core/logging/platform_log_sink.ts") {
    return []
  }

  const ast = parseSource(source, normalized)
  const violations: string[] = []

  walkAst(ast.program, (node) => {
    if (
      node.type === "MemberExpression" &&
      isAstNode(node.object) &&
      node.object.type === "Identifier" &&
      node.object.name === "console"
    ) {
      violations.push(`${normalized}: raw console usage is forbidden; route logs through AppLogger`)
    }
  })

  return violations
}

function findDisallowedFilenameViolations(relPath: string): string[] {
  const normalized = normalize(relPath).replaceAll("\\", "/")
  const baseName = normalized.split("/").pop() ?? ""
  if (disallowedFilenamePattern.test(baseName)) {
    return [`${normalized}: filename uses a disallowed phase/sprint/catch-all prefix`]
  }

  return []
}

export {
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
}
