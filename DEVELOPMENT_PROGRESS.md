# Development progress

## Current phase and task
Phase 0: technical foundation, renderer independence, shared geometry and validated persistence.

## Completed this session
- Cloned existing history into the initially empty workspace; preserved deployment/auth/storage design.
- Audited App, Viewer, paint catalog, SQL policies and deployment workflow.
- Added dependency lockfile and Vitest/Testing Library synthetic integration infrastructure.
- Fixed WebGL construction failure aborting GLB loading; plan geometry and selection remain usable.
- Added graphics retry/context-loss feedback and context-restored recovery.
- Paused animation and draw calls while floor plan is active or document is hidden.
- Recorded complete supplied specification and phased tracker.

## Tests
23 tests pass, including 3 synthetic viewer integration tests: WebGL-disabled selection, 3D retry/hidden rendering, context loss/restoration. TypeScript and production build pass. Existing JS chunk-size warning remains (~1.22 MB before gzip). No real-device/private-scan testing performed.

## Known defects / blockers
- Supabase setup lacks UPDATE policy required by upsert; fix script and provide additive migration next. Live configuration not accessible.
- Broad invalid record validation and shared geometry extraction remain unfinished.
- Private scan, production SQL and physical devices cannot be verified from repository alone.

## Migrations
None applied. Existing JSON formats and paths preserved. Optional architecture.sql remains unapplied.

## Commits and deployment
See git log for exact commit IDs. Work is on a development branch. No deployment yet.

## Exact next task
Publish the browser regression milestone to PR #1, inspect CI and merge/deploy through the permitted workflow when all checks pass. Then implement remaining survey/added-geometry input validation and save-conflict/interrupted-save recovery, followed by shared architectural scene IDs and versioning.

Shared architectural module and validated spatial/wall save/load integrated; half-wall and malformed input regressions pass. First implementation commit: 20d0d49.

Storage UPDATE repair prepared in supabase/setup.sql and migrations/001_owner_storage_updates.sql. Live SQL execution and cross-user policy tests remain blocked by unavailable project access. See supabase/MIGRATIONS.md.

25 automated tests pass; fingerprint caching coalesces concurrent calls and retries failures without changing existing paths. Build/typecheck pass. Next: separate CPU GLB parsing from viewer lifecycle and test a genuine synthetic GLB; add primary-floor-plan wall drawing and reversible architecture history. SQL repair commit follows geometry commit a32b4c6.

29 tests pass, including genuine self-contained synthetic GLB parsing with no WebGL renderer, malformed/external-resource rejection and resource disposal. CPU scan module: src/model/scan.ts. Local Git push is unavailable (no HTTPS credentials); connected GitHub integration has write access and can publish commits. Next: primary floor-plan drawing and architectural undo/redo.

32 tests pass and production build/typecheck pass after primary-plan wall drawing, save-gated session undo/redo, failed-save retry and standalone SVG export. FloorPlan extracted to src/components/FloorPlan.tsx. Genuine GLB parser tests run without a renderer. Session history is bounded and not yet persisted version history. Current commits: 20d0d49, a32b4c6, 02fd6b7, 2e67f36, e274fcf plus current drawing milestone. Build retains the known large chunk warning.

## Published status
PR https://github.com/Swegdeg/home-digital-twin/pull/1 contains the six initial commits; push CI succeeded at deb3e1c6d25e3e0c07e84700347026736876a468. Local original commits remain on development/technical-foundation; connected GitHub publication recreated them with identical tree hashes, preserving each logical commit. Active local branch development/verified-foundation tracks origin/development/technical-foundation.

Real Chrome browser checks pass in desktop, mobile portrait and landscape with WebGL disabled. No browser runtime exceptions occurred. Browser harness storage/auth are synthetic-only; production backend and physical device tests remain unverified. Unit/integration count: 32; browser scenarios: 3. Workflow gating now includes browser checks.

Found and fixed an existing model-load race: if scan A finishes after newly selected scan B, A is now ignored. Auth user changes also invalidate pending download generations. Two regression tests cover stale successes and errors. Current unit/integration total: 34. Browser scenarios: 3. PR browser CI at 5fb11a7 succeeded. Next: publish this final reliability repair, inspect checks, merge and verify Pages; continue survey validation and save recovery.
