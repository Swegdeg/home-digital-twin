# Development progress

## Current phase and status
Phase 0 shared data architecture and persistence integrity remain in progress. Initial Phase 3 plan editing also works. The complete multi-phase specification is not finished. Resume autonomously from the exact next task.

## Completed this session
Started on development/persistence-continuation; fetched main and verified the branch was 0 commits behind/1 tracker commit ahead of origin/main. Baseline: 48 unit/integration tests and 6 browser scenarios. Advanced through three implementation/release milestones:

1. Private interrupted-write recovery and immutable architectural versions. Architecture saves queue a private draft, verify expected legacy/head state, create a revision and clean up pending files. Reload and stale-tab recovery, concurrent fork detection, reviewed resolution, history restoration, status indicators and unsaved-draft warnings are integrated.
2. Architectural backup export and validated restore. Optional full architectural history or standalone current snapshot; owner/scan/schema/graph checks; preview and explicit review before appending one selected snapshot as a new revision. Existing history and source scans remain intact. Backups exclude scans/photos/surveys and are not full property backups; 50 MB limit.
3. Shared source identity for original scan components. GLTF node/mesh/primitive references plus exact source fingerprint map stable IDs and F1-M-### aliases to the same runtime mesh. Plan selection and 3D inspection use this index; new survey writes add entityId while preserving legacy paths. CSV appends Entity ID after the existing columns. Duplicate names, shared instances, display-tree reorder and reload are tested; missing source associations are explicitly legacy fallbacks.

## Test results
74 unit/integration tests pass; TypeScript and production build pass. Eighteen real Chrome browser scenarios pass across desktop 1440x900, iPhone 13 portrait emulation 390x664, and mobile landscape 844x390, with WebGL disabled. They test login lazy loading, plan navigation/drawing/undo/redo, interrupted-save reload/recovery, stale-tab review, real backup download/preview/restore, and source-ID selection with legacy survey writes/reload.

New core tests cover private immutable revisions, concurrent branches, old-client legacy writes, auth loss, scope/schema mismatch, malformed/missing/cyclic history, journal cleanup errors, pagination, backup validation, genuine multi-primitive/shared-instance GLBs, reordered scene trees, and rejection of app-owned IDs injected in GLB extras. All fixtures and backend adapters are synthetic. These results do not certify live Supabase policies, real private scans, Safari/Firefox, physical devices or real GPU interaction.

Initial JS remains ~480 kB before gzip. Deferred Viewer is ~767 kB and still triggers the known large-chunk warning. Browser workers are capped at 4 locally/2 in CI to reduce contention.

## Commits and deployments
- PR #3 https://github.com/Swegdeg/home-digital-twin/pull/3: implementation 681a379b3d82831efc09d45c3141e0ddb5fc6904; merged as 4480f5786ead35a8722f5ac00aa0d3017911d5ee. Push/PR CI passed; Pages run 51986393588 succeeded. Live Chrome: HTTP 200, index-CN_2hQu5.js, no runtime errors, no modeling bundle on sign-in.
- PR #4 https://github.com/Swegdeg/home-digital-twin/pull/4: implementation 190da682048b0e0ad14aeef84fa0326a3836ec9b; merged as 649e9b3564e30cc38053c1cd6b2dc992bb2b727c. Push/PR CI passed; Pages run 51987149616 succeeded. Live Chrome: HTTP 200, index-MEDdIrDM.js, no runtime errors.
- PR #5 https://github.com/Swegdeg/home-digital-twin/pull/5: implementation f6e0705276c22ea88a89995feaacfa46d1e14d97; merged as af6be22780cdf0940b6629e6ddb7f1f48eb79253. Push/PR CI passed. Pages run 51988117844 succeeded, including all unit/build/browser checks. Live Chrome: HTTP 200, index-CWf2NA5u.js, no runtime errors, no modeling bundle at sign-in.

All application commits are merged. Local main was fast-forwarded to latest origin/main without rewriting history. Continuation branch: development/room-registry-continuation, based on af6be227. Local Git has no HTTPS push credentials; connected GitHub tools publish identical trees/logical commits, followed by fetch/rebase alignment. No force pushes or protection bypasses.

## Persistence compatibility and privacy
Original GLB bytes and existing survey filenames/IDs are unchanged. architecture-v1.json is an untouched legacy baseline; create-only schema-v1 envelopes live in <owner>/surveys/<fingerprint>/architecture-pending-v1 and architecture-history-v1. The adapter needs existing SELECT/INSERT/DELETE ownership policies, not UPDATE. Other mutable surveys still need the previously documented owner-scoped UPDATE policy if absent. No database migrations or production private records were accessed. No private records are cached in localStorage/IndexedDB or committed to Git.

Recovery requires a confirmed private queue write; a fully offline failure before acknowledgement remains in-memory and the UI asks the user to retain the page. Concurrent saves can acknowledge before another writer arrives; later refresh/next save detects preserved branches. This is not globally serialized storage or tamper-proof history against an authorized owner. Older app builds cannot read new revision files; their legacy writes are detected. Full snapshot history grows storage/download cost; indexing/compaction remain future work.

## Blockers and unfinished work
- Live Supabase administrative access/private scan/device testing unavailable. No policy changes were executed; do not weaken restrictions to unblock a feature.
- Automatic saving of numeric/partial drafts, durable offline-before-queue recovery and recovery/versioning for other mutable record types are unfinished.
- Full property/building/level/room/component relationship model and schema migrations remain unfinished. Scan source IDs do not establish correspondence across changed/re-exported source files.
- Hardcoded room/level choices, dynamic room relationships, design variants, broader materials, renovation management, full property backups and remaining specification phases remain actionable.
- Physical devices, Safari/Firefox/LibreWolf and real GPU regression testing remain outstanding.

## Exact next task
Replace hardcoded room/level choices in src/Viewer.tsx with shared registries derived from spatial rooms/elevations, wall surfaces, and existing survey/checklist records. Keep legacy names and files compatible; add optional durable room/level relationships without inventing boundaries or resolving ambiguous names silently. Rooms without documented polygons/levels must remain unknown/unverified. Add create/rename/assignment/reload tests using synthetic fixtures, verify 2D/3D synchronization, then run all checks and publish through the existing workflow. Continue automatic private draft saving and the remaining unified data model afterward.

Read SPECIFICATION.md/ROADMAP.md for the full mandate. No new property scans are required.

## Host tooling
Node is on PATH from the bundled runtime; npm is not. Temporary npm CLI: $env:TEMP/home-twin-npm/package/bin/npm-cli.js, invoked with node. Playwright uses installed Chrome with PLAYWRIGHT_CHANNEL=chrome; CI installs Chromium. Helpers/manifests are temporary, browser artifacts ignored. None contain private production records.
