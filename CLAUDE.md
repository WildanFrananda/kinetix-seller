# Kinetix Seller (`kinetix-seller`)

Unified Kinetix merchant client targeting **Web** (`https://seller.wildanfrananda.my.id`), **Android**
(`com.kinetix.seller`), and **iOS** (`com.kinetix.seller`) on **Bare React Native CLI (zero Expo) + React Native Web
(Vite 8)** using **Enterprise MVVM with MobX and React Context**.

## Architectural Rules

- **Client only:** owns no database, runs no server-side JS runtime, and never hardcodes secrets or fallback URLs.
- **Dual-platform auth split:** Web (`seller-web`) uses Edge X14 BFF cookies (`/bff/*`, zero JWT in JS); Mobile
  (`seller-app`) uses `Authorization: Bearer` against `api.wildanfrananda.my.id` with OS secure storage.
- **11-layer feature-grouped taxonomy (`src/`):** `core/`, `models/`, `dto/`, `state/`, `services/`, `repositories/`,
  `di/`, `routes/`, `viewmodels/`, `l10n/`, `ui/`. Only `src/ui/app.tsx` may import `src/di/`.
- **MobX strictness:** `makeAutoObservable(this, ..., { autoBind: true })` only (legacy decorators forbidden),
  `enforceActions: "always"`, screen-scoped ViewModels created via `useViewModel` and torn down via `DisposableBag`.
- **12 automated gates:** enforced on every run of `sh bin/dev sh bin/ci` (Biome + GritQL, `check_layout.ts`,
  dual-target `tsc`, Vitest AST gates + l10n parity + DTO decode + `axe-core`, Jest RN native preset, Vite web build +
  CSP + `<= 350 KiB` gzip budget, `check_leaks.ts`).
- **Release tags:** `web/vX.Y.Z` promotes `ghcr.io/wildanfrananda/kinetix-seller-web`; `mobile/vX.Y.Z` builds native
  mobile releases.

See `kinetix-infrastructure/docs/SELLER-APP.md` for the full architecture and F0-F8 delivery plan.
