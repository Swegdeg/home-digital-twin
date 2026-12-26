# Development progress

## Current phase
Phase 0 technical reliability/shared data architecture; initial Phase 3 primary-plan editing workflow also implemented. The full multi-phase specification remains unfinished. Resume autonomously from the exact next task.

## Current task
Architecture recovery/revision persistence is merged and deployed. Architectural backup/restore is merged and deployed. Shared source identity is implemented and undergoing release checks; dynamic room/level relationships are next.

## Completed and tested
- Audited the cloned existing app, auth/storage, geometry, renderer and deployment architecture.
- Preserved complete supplied specification in SPECIFICATION.md with phased ROADMAP.md.
- Established locked dependencies, 74 unit/integration tests, and 18 real Chrome browser scenarios.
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
74 Vitest tests pass. TypeScript and production build pass. Eighteen Playwright scenarios pass in installed Chrome: desktop 1440x900, iPhone 13 portrait emulation 390x664, landscape 844x390, with WebGL disabled. These are not Safari or physical-device tests. Private production scan and backend policies were not tested. Initial JavaScript is now ~480 kB instead of ~1.23 MB; deferred modeling chunk is ~748 kB and still triggers a size warning.

## Published commits and deployment
PR #1: https://github.com/Swegdeg/home-digital-twin/pull/1 merged as 2be8e268ae61be0ca27568998466c4a31f241206. Pages run 51734262313 succeeded.

PR #2: https://github.com/Swegdeg/home-digital-twin/pull/2 merged as 223300ff04bfb354d962361c106a3e5fab0c3cd7. Latest push and PR checks passed at 7d8a129aaaa1f5d8c83578d2ace68f204be1b56a; Pages run 51735083273 succeeded, including 48 unit/integration tests and six browser scenarios.

Production browser smoke check: HTTP 200; entry /home-digital-twin/assets/index-CoaeChD4.js; no page runtime errors; modeling bundle not requested by the sign-in screen. Viewport 390x844 in installed headless Chrome. This does not validate authenticated private data. Screenshot is local and ignored: test-results/production-login.png.

Published foundation commits: 0cf0c598, 49fe8ecd, 5ee14da6, 3cb7c736, df8d1bb1, deb3e1c6, 5fb11a78, afe21687. Validation/performance commits: eb66ebbf, 7fd0053b, 7d8a129a. Original local equivalents remain in Git history/reflogs and development/technical-foundation. Local Git lacks HTTPS push credentials; connected GitHub tools published matching Git trees and logical commits. Fetch/rebase aligned active branches without force-pushing. Resume branch: development/persistence-continuation, based on latest deployed main.

## Blockers and limitations
- Live Supabase administrative access is unavailable. Review/apply the additive UPDATE policy in a non-production project and run owner/non-owner/anonymous tests before production use. See supabase/MIGRATIONS.md.
- Session undo/redo is bounded to 50 changes; immutable architectural versions now persist separately across reload.
- Architecture recovery/versioning/conflict review is implemented. Automatic draft saving, recovery for other record types, unified schema migrations, durable shared scene IDs, design variants and renovation management remain unfinished.
- Original uploads and private records remain unchanged except explicit user saves. No private property data or scans are committed.
- Original scan identifiers and JSON paths remain compatible. No database migrations were executed.
- Shared GLB validation now covers product/overlay uploads and parsing as well as primary scans.
- Safari/Firefox/LibreWolf and physical-device validation remain outstanding.

## Exact next task
Publish shared source identity on development/shared-scene-identity, inspect CI, merge and verify Pages. Then replace hardcoded room/level choices with registries derived from spatial rooms, levels and existing legacy survey/checklist records. Preserve unknown boundaries and ambiguous room associations as unverified; add room/level IDs without renaming existing survey files. Implement and test create/rename/assignment/reload workflows using synthetic fixtures. Continue the complete shared architectural data model afterward.

## Current session evidence
Started on development/persistence-continuation, verified latest main. Baseline 48 tests passed. PR #3 merged as 4480f5786ead35a8722f5ac00aa0d3017911d5ee; Pages run 51986393588 succeeded and live Chrome returned HTTP 200, entry index-CN_2hQu5.js, no runtime errors. PR #4 merged as 649e9b3564e30cc38053c1cd6b2dc992bb2b727c; Pages run 51987149616 succeeded and live entry index-MEDdIrDM.js returned HTTP 200 without runtime errors. Both releases passed push/PR CI.

Latest local shared-identity changes pass 74 unit/integration tests, TypeScript/build and 18 real Chrome scenarios. Source association tests use generated GLBs with duplicate names, multiple primitives and shared instances. Legacy survey filenames and original scan bytes remain unchanged; missing associations use labeled legacy fallbacks. Current deferred Viewer chunk remains ~767 kB. No private records or SQL migrations accessed. Fully offline edits before private queue acknowledgement remain in memory.

## Host toolchain notes
This Windows session has node on PATH from the bundled runtime, but npm is not on PATH. A temporary npm CLI was unpacked at $env:TEMP/home-twin-npm/package/bin/npm-cli.js; run node with that path for npm commands, or use a standard Node 22/npm installation. Playwright used installed Chrome with PLAYWRIGHT_CHANNEL=chrome. CI installs bundled Chromium normally. Tooling helpers and browser artifacts are not committed.
