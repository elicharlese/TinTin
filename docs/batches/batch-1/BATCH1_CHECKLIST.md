# Batch 1 Checklist – Multi-Platform Apps

> Scope: Stand up Nx monorepo structure, scaffold TinTin mobile + desktop apps, and ensure they share common libraries for UI, assets, and business logic.

## Infrastructure & Tooling

- [ ] Convert existing repo into an Nx monorepo (`npx create-nx-workspace … --no-interactive` w/ required flags)
- [ ] Add Nx task runner configuration (cacheable scripts: `build`, `lint`, `test`, `typecheck`, `analyze`)
- [ ] Ensure workspace respects global rules (React TS, Tailwind, Zod, named exports)

## App Targets

- [ ] `apps/mobile`: Generate Expo app (`nx g @nx/expo:app mobile --no-interactive`) with routing shell
- [ ] `apps/desktop`: Generate Expo Web → Electron/Tauri wrapper with shared layout components
- [ ] Wire both apps to the existing Supabase/Next API endpoints via shared services

## Shared Libraries (`libs/`)

- [ ] `libs/shared-lib`: Domain/business logic (stores, hooks, API clients)
- [ ] `libs/assets`: Centralized icons, illustrations, fonts, theming tokens
- [ ] `libs/shared-ui`: Atomic components + Tailwind tokens for cross-platform reuse
- [ ] `libs/types`: Re-export Zod schemas + TypeScript types for app parity
- [ ] `libs/config`: Environment + feature flag helpers (web/mobile/desktop aware)

## Mobile UI Parity

- [ ] Build navigation shell (drawer + bottom tabs) covering Dashboard, Transactions, Budgets, Recurring, Accounts, Alerts
- [ ] Port critical screens (Budget Control Center, Transactions list w/ autopay, Financial Assistant widget)
- [ ] Implement responsive cards using shared-ui primitives, respecting atomic design rules
- [ ] Hook wallet auth + Supabase session flow for mobile
- [ ] Validate on both iOS + Android simulators, ensuring dark/light parity

## Desktop UI Parity

- [ ] Establish Electron/Tauri window chrome with sidebar + command palette
- [ ] Mirror core screens (Dashboard, Budget, Transactions, Autopay, Reports)
- [ ] Integrate keyboard shortcuts + offline cache layer
- [ ] Implement desktop-specific windows (Notifications tray, Quick capture)
- [ ] Package desktop build pipeline (npm scripts + Nx targets)

## Quality Gates

- [ ] Unit tests for shared-lib + shared-ui components (≥90% coverage target)
- [ ] E2E smoke tests for mobile (Expo) and desktop (Playwright)
- [ ] Update docs (`docs/guidelines.md`, `docs/ui/`) with platform guidance
- [ ] Confirm END_GOAL items related to multi-platform are linked in `PATCHN_SUMMARY.md`

## Sign-off

- [ ] Demo mobile + desktop apps running against real data
- [ ] Capture screenshots/videos for `docs/ui/` and `reports/coverage`
- [ ] Obtain approval to proceed to Batch 2
