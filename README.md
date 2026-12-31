# Kinetix Seller

Universal Kinetix merchant workspace for **Web**, **Android**, and **iOS** built with Bare React Native CLI, React
Native Web (Vite 8), and MobX + Context MVVM.

## Verification Commands

- Full containerized CI gate: `sh bin/dev sh bin/ci`
- Sync design tokens from `kinetix-docs`: `KINETIX_DOCS_DIR=../kinetix-docs bun scripts/sync_shared.ts && bun run tokens:sync`
- Build web production container: `docker build -f web/Dockerfile -t kinetix-seller-web:local .`
- Assemble Android debug APK: `cd android && ./gradlew :app:assembleDebug`
