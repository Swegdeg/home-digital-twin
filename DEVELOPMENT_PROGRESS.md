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
3 synthetic viewer integration tests pass: WebGL-disabled selection, 3D retry/hidden rendering, context loss/restoration. TypeScript and production build pass. Existing JS chunk-size warning remains (~1.22 MB before gzip). No real-device/private-scan testing performed.

## Known defects / blockers
- Supabase setup lacks UPDATE policy required by upsert; fix script and provide additive migration next. Live configuration not accessible.
- Broad invalid record validation and shared geometry extraction remain unfinished.
- Private scan, production SQL and physical devices cannot be verified from repository alone.

## Migrations
None applied. Existing JSON formats and paths preserved. Optional architecture.sql remains unapplied.

## Commits and deployment
See git log for exact commit IDs. Work is on a development branch. No deployment yet.

## Exact next task
Extract wall/room geometry types and validators from Viewer.tsx; add finite/simple polygon and opening regression tests (including the synthetic cabinet half-wall), integrate validation before accepting spatial records. Then add the missing owner-scoped storage UPDATE policy and tests/checks, and continue Phase 0 persistence integrity.
