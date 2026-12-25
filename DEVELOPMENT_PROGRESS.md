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
Add the missing owner-scoped storage UPDATE policy and additive migration documentation. Then cache scan fingerprints per blob, implement schema validation and pending-save recovery for remaining survey records, and continue Phase 0 persistence integrity.

Shared architectural module and validated spatial/wall save/load integrated; half-wall and malformed input regressions pass. First implementation commit: 20d0d49.

Storage UPDATE repair prepared in supabase/setup.sql and migrations/001_owner_storage_updates.sql. Live SQL execution and cross-user policy tests remain blocked by unavailable project access. See supabase/MIGRATIONS.md.

25 automated tests pass; fingerprint caching coalesces concurrent calls and retries failures without changing existing paths. Build/typecheck pass. Next: separate CPU GLB parsing from viewer lifecycle and test a genuine synthetic GLB; add primary-floor-plan wall drawing and reversible architecture history. SQL repair commit follows geometry commit a32b4c6.

29 tests pass, including genuine self-contained synthetic GLB parsing with no WebGL renderer, malformed/external-resource rejection and resource disposal. CPU scan module: src/model/scan.ts. Local Git push is unavailable (no HTTPS credentials); connected GitHub integration has write access and can publish commits. Next: primary floor-plan drawing and architectural undo/redo.
