# Batch 2 Checklist – Integrations, Automation Imports, and Security Hardening

> Scope: Production-grade third-party integrations (Plaid, Mint/Intuit), automation imports (CSV), integration popouts/UI parity, and a formal security posture + testing/CI hardening.

## 1) Integration UI Popouts (Header + Docs)

- [ ] Ensure `src/components/header.tsx` search + integration popouts compile cleanly (no JSX parsing issues; badges/buttons/results properly closed and nested)
- [ ] Add dedicated integration popouts/panels for:
  - [ ] Plaid
  - [ ] Intuit
  - [ ] Mint
- [ ] Popouts must support:
  - [ ] Loading states
  - [ ] Empty states
  - [ ] Error states
  - [ ] Success confirmations
  - [ ] Responsive layouts (mobile + desktop)
  - [ ] Accessible focus management (escape/close, keyboard navigation)
- [ ] Update `src/app/documentation/page.tsx` with integration UX guidance and troubleshooting notes

## 2) Plaid Integration – /accounts

- [ ] Add secure credential configuration:
  - [ ] `PLAID_CLIENT_ID`
  - [ ] `PLAID_SECRET`
  - [ ] `PLAID_ENV` (sandbox/development/production)
  - [ ] `PLAID_WEBHOOK_SECRET` (if webhooks enabled)
- [ ] Backend routes:
  - [ ] Create link token endpoint
  - [ ] Exchange public token endpoint
  - [ ] Fetch accounts endpoint
  - [ ] Unlink/remove item endpoint
- [ ] UI implementation (in Accounts UI):
  - [ ] "Connect Plaid" CTA
  - [ ] Connection dialog (setup + error + success)
  - [ ] Connected accounts list (status badges, institution, last updated)
  - [ ] Link/unlink controls
- [ ] Edge cases:
  - [ ] Invalid credentials
  - [ ] Network failures
  - [ ] User cancels flow
  - [ ] Duplicate/previously linked items

## 3) Mint & Intuit Middleware + CSV Upload (/integrations/automation)

- [ ] Implement middleware-backed integration endpoints for Intuit and Mint (as applicable)
  - [ ] OAuth flow support (where supported)
  - [ ] Token storage strategy documented and enforced (server-only)
  - [ ] Account/transaction normalization
- [ ] CSV upload on `/integrations/automation`:
  - [ ] Upload UI (drag/drop + browse)
  - [ ] Schema selection / mapping UI (or validate strict TinTin CSV format)
  - [ ] Backend parsing + validation
  - [ ] Import preview + confirm
  - [ ] Import results (success/fail counts)
- [ ] Confirm CSV processing is resilient:
  - [ ] Large file handling
  - [ ] Invalid rows are reported with actionable errors
  - [ ] Malicious payloads mitigated via validation/sanitization
- [ ] Validate Help pages exist and are routable:
  - [ ] `/help` is accessible
  - [ ] FAQ sections render without runtime errors
  - [ ] Links to `/documentation`, `/community-forum`, `/contact` function

## 4) Security Docs – Create /docs/security

- [ ] Create `docs/security/` section covering:
  - [ ] API reference (public endpoints and auth requirements)
  - [ ] Authentication protocols (wallet auth + OAuth 2.0 where applicable)
  - [ ] Data encryption standards (in-transit + at-rest, key management expectations)
  - [ ] User privacy guidelines (data retention, deletion, export)
  - [ ] Threat model (high-level) + mitigation summary

## 5) Security Features – Platform Hardening

- [ ] OAuth 2.0 integration patterns documented and implemented where relevant
- [ ] Rate limiting for API routes to prevent abuse
- [ ] Input validation (Zod) for all API boundaries and CSV ingestion paths
- [ ] Audit logging for sensitive actions:
  - [ ] Login/auth events
  - [ ] Integration connect/disconnect
  - [ ] CSV import
  - [ ] Permission changes

## 6) Testing + Coverage + CI/CD

- [ ] 100% coverage target (unit + integration + e2e), with explicit exceptions documented if any
  - [ ] Jest unit tests for UI + stores + validation
  - [ ] Integration tests for API routes
  - [ ] E2E smoke tests for critical flows (connect integration, upload CSV, view accounts)
- [ ] Add coverage reports to `reports/coverage/`
- [ ] Add CI pipeline steps:
  - [ ] `lint`
  - [ ] `typecheck`
  - [ ] `test --coverage`
  - [ ] `build`
  - [ ] Security scans (dependency + SAST) + artifacts persisted

## 7) Penetration Testing + Ongoing Security Operations

- [ ] Internal penetration testing checklist completed and recorded
- [ ] External audit scheduled with certified professionals (timeline + scope recorded)
- [ ] Post-launch recurring security assessments scheduled (quarterly minimum)

## Sign-off

- [ ] Demo: Plaid connect/unlink works end-to-end
- [ ] Demo: CSV upload imports data successfully
- [ ] Demo: Help/FAQ pages reachable and correct
- [ ] Documentation: `docs/security/` complete
- [ ] CI: All quality gates passing
