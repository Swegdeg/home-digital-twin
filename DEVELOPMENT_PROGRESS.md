# Development progress

## Current phase
Phase 0 technical reliability/shared data architecture; initial Phase 3 primary-plan editing workflow also implemented. The full multi-phase specification remains unfinished. Resume autonomously from the exact next task.

## Current task
Finish publishing the survey/manual-geometry validation milestone, verify CI and deployment, then continue persistence integrity.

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
PR #1: https://github.com/Swegdeg/home-digital-twin/pull/1 merged as 2be8e268ae61be0ca27568998466c4a31f241206 after push and PR CI passed. GitHub Pages deployment run 51734262313 succeeded. The live page returned HTTP 200 and references index-Ceprhm37.js, containing architectural undo and 3D retry.

Published logical commits: 0cf0c598, 49fe8ecd, 5ee14da6, 3cb7c736, df8d1bb1, deb3e1c6, 5fb11a78, afe21687. Local original equivalents remain on development/technical-foundation. Local Git lacks HTTPS push credentials, so connected GitHub tools publish matching Git trees and logical commits; fetch/rebase aligns the active local development branch to remote equivalents. No history was force-pushed.

## Blockers and limitations
- Live Supabase administrative access is unavailable. Review/apply the additive UPDATE policy in a non-production project and run owner/non-owner/anonymous tests before production use. See supabase/MIGRATIONS.md.
- Undo/redo is bounded to 50 successful architectural changes per mounted viewer; it is not persisted version history.
- Conflict detection, automatic saving, interrupted-save recovery, complete schema versioning, durable unified scene IDs, design variants and renovation management remain unfinished.
- Original uploads and private records remain unchanged except explicit user saves. No private property data or scans are committed.
- Original scan identifiers and JSON paths remain compatible. No database migrations were executed.
- Shared GLB validation now covers product/overlay uploads and parsing as well as primary scans.
- Safari/Firefox/LibreWolf and physical-device validation remain outstanding.

## Exact next task
Publish the completed survey/asset-validation milestone to PR #2, review CI, merge and verify its Pages deployment. Then implement durable pending-write recovery and conflict-safe persistence, preserving existing records; continue Phase 0 unified data architecture before expanding design variants.

PR #2: https://github.com/Swegdeg/home-digital-twin/pull/2. Initial record-validation CI passed at eb66ebbf; latest asset-validation changes await publication. No SQL migration was applied.

Modeling assets now load lazily after a model is opened. GLB validation moved into a pure, renderer-free module. Six real-browser checks pass, including a signed-out request audit that confirms Viewer is not loaded. Current PR #2 also includes these changes in a separate performance commit. Exact next task remains final CI/deployment verification followed by durable pending-write recovery/conflict-safe persistence.
