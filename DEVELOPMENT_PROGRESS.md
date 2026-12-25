# Development progress

## Current phase
Phase 0 technical reliability/shared data architecture; initial Phase 3 primary-plan editing workflow also implemented. The full multi-phase specification remains unfinished. Resume autonomously from the exact next task.

## Current task
Continue persistence integrity: durable interrupted-write recovery and conflict-safe saves. Both completed implementation releases are merged and deployed.

## Completed and tested
- Audited the cloned existing app, auth/storage, geometry, renderer and deployment architecture.
- Preserved complete supplied specification in SPECIFICATION.md with phased ROADMAP.md.
- Established locked dependencies, 48 unit/integration tests, and 6 real Chrome browser scenarios.
- GLB parsing works without WebGL; floor plan selection and property tools remain available.
- Validated self-contained GLB v2 containers and external-resource rejection; CPU parser tested against a real generated synthetic GLB.
- Added graphics retry/context-loss/restoration feedback and paused rendering in floor-plan/hidden-tab modes.
- Extracted shared wall/room geometry and validation; covered synthetic cabinet half-wall and malformed geometry.
- Primary-plan wall drawing with preview/grid/endpoint/angle snapping; private writes; successful-save undo/redo; failed-write draft recovery; save/reload regression.
- Standalone active-plan SVG export with computed styles/measurements and no draft geometry.
- Cached blob fingerprints without changing existing private record paths.
- Prevented out-of-order model downloads from replacing newer selected scans.
- Prepared owner-scoped Storage UPDATE policy and additive migration instructions, not applied to any backend.
- Extracted survey/manual-component types and validators; validated survey, correction, product, paint, links, manual geometry and room-checklist loads; validated survey/manual geometry save payloads.

## Validation results
48 Vitest tests pass. TypeScript and production build pass. Six Playwright scenarios pass in installed Chrome: desktop 1440x900, iPhone 13 portrait emulation 390x664, landscape 844x390, with WebGL disabled. These are not Safari or physical-device tests. Private production scan and backend policies were not tested. Initial JavaScript is now ~480 kB instead of ~1.23 MB; deferred modeling chunk is ~748 kB and still triggers a size warning.

## Published commits and deployment
PR #1: https://github.com/Swegdeg/home-digital-twin/pull/1 merged as 2be8e268ae61be0ca27568998466c4a31f241206. Pages run 51734262313 succeeded.

PR #2: https://github.com/Swegdeg/home-digital-twin/pull/2 merged as 223300ff04bfb354d962361c106a3e5fab0c3cd7. Latest push and PR checks passed at 7d8a129aaaa1f5d8c83578d2ace68f204be1b56a; Pages run 51735083273 succeeded, including 48 unit/integration tests and six browser scenarios.

Production browser smoke check: HTTP 200; entry /home-digital-twin/assets/index-CoaeChD4.js; no page runtime errors; modeling bundle not requested by the sign-in screen. Viewport 390x844 in installed headless Chrome. This does not validate authenticated private data. Screenshot is local and ignored: test-results/production-login.png.

Published foundation commits: 0cf0c598, 49fe8ecd, 5ee14da6, 3cb7c736, df8d1bb1, deb3e1c6, 5fb11a78, afe21687. Validation/performance commits: eb66ebbf, 7fd0053b, 7d8a129a. Original local equivalents remain in Git history/reflogs and development/technical-foundation. Local Git lacks HTTPS push credentials; connected GitHub tools published matching Git trees and logical commits. Fetch/rebase aligned active branches without force-pushing. Resume branch: development/persistence-continuation, based on latest deployed main.

## Blockers and limitations
- Live Supabase administrative access is unavailable. Review/apply the additive UPDATE policy in a non-production project and run owner/non-owner/anonymous tests before production use. See supabase/MIGRATIONS.md.
- Undo/redo is bounded to 50 successful architectural changes per mounted viewer; it is not persisted version history.
- Conflict detection, automatic saving, interrupted-save recovery, complete schema versioning, durable unified scene IDs, design variants and renovation management remain unfinished.
- Original uploads and private records remain unchanged except explicit user saves. No private property data or scans are committed.
- Original scan identifiers and JSON paths remain compatible. No database migrations were executed.
- Shared GLB validation now covers product/overlay uploads and parsing as well as primary scans.
- Safari/Firefox/LibreWolf and physical-device validation remain outstanding.

## Exact next task
Implement durable interrupted-write recovery for architecture edits, scoped by authenticated user and scan fingerprint, with validated recovery previews and successful-save cleanup. Add explicit dirty/saving/saved/error indicators and tests for failed/retried/interrupted saves. Decide the persistence adapter using the security architecture; do not silently overwrite newer remote records. Robust atomic conflict detection may require an additive, tested backend revision mechanism; if unavailable, document the blocker and continue independent shared-scene identity work. Preserve all existing private JSON paths and original scan bytes.

Continue Phase 0 unified data architecture before expanding design variants. Read SPECIFICATION.md/ROADMAP.md for all remaining requirements. No new scans are required. Do not infer measured boundaries or confirmed infrastructure.

## Host toolchain notes
This Windows session has node on PATH from the bundled runtime, but npm is not on PATH. A temporary npm CLI was unpacked at $env:TEMP/home-twin-npm/package/bin/npm-cli.js; run node with that path for npm commands, or use a standard Node 22/npm installation. Playwright used installed Chrome with PLAYWRIGHT_CHANNEL=chrome. CI installs bundled Chromium normally. Tooling helpers and browser artifacts are not committed.
