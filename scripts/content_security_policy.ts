const storageOriginPlaceholder = `\${KINETIX_STORAGE_ORIGIN}`

function contentSecurityPolicy(storageOrigin: string = storageOriginPlaceholder): string {
  return [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' ${storageOrigin}`,
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'"
  ].join("; ")
}

export { contentSecurityPolicy, storageOriginPlaceholder }
