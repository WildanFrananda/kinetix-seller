import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { contentSecurityPolicy, storageOriginPlaceholder } from "./content_security_policy"

const html = readFileSync("dist/client/index.html", "utf8")

if (/<script\b(?![^>]*\bsrc\s*=)/i.test(html)) {
  throw new Error("dist/client/index.html carries an inline script, which script-src 'self' refuses")
}

const policy = contentSecurityPolicy()

if (policy.replaceAll(storageOriginPlaceholder, "").includes("$")) {
  throw new Error("the policy carries a $ that nginx envsubst would interpret as a variable")
}

mkdirSync("dist/nginx", { recursive: true })
writeFileSync("dist/nginx/csp.conf.template", `add_header Content-Security-Policy "${policy}" always;\n`)
console.log(
  `dist/nginx/csp.conf.template: strict first-party script-src 'self', img-src takes ${storageOriginPlaceholder} at container start`
)
