# Testing

Use Node 22 and npm ci. Required checks: npm test, npm run typecheck, npm run build; browser suite: npm run test:e2e after npx playwright install chromium. On this Windows host, npm CLI is at $env:TEMP/home-twin-npm/package/bin/npm-cli.js; run it through node. Set PLAYWRIGHT_CHANNEL=chrome to use installed Chrome.

## Automated coverage

Current local results: 74 unit/integration tests, TypeScript and production build pass. Known deferred Viewer chunk warning remains (~760 kB before gzip).

- Geometry: rotated lengths, polygon area/perimeter, invalid boundaries, opening bounds/overlap, duplicate IDs, synthetic cabinet-area half-wall.
- GLB parsing: actual self-contained synthetic GLB with no DOM/renderer, external resource rejection, malformed containers, legacy survey aliases, shared texture/material/geometry disposal.
- Data compatibility: legacy surveys, malformed corrections/products/paints/manual components/checklists, JSON key ordering and fingerprint path compatibility.
- Viewer/app: WebGL failure/retry/context loss, inactive rendering pause, floor-plan selection, saved drawing/undo/redo/reload, failed saves, out-of-order model downloads, rejected upload before storage write.
- Architecture repository: immutable snapshots, interrupted-commit recovery, stale clients, concurrent revision forks and explicit resolution, old-client legacy changes, owner expiration, schema/scope mismatch, cycle/missing-parent rejection, cleanup errors, selected draft discard, paginated history. Uses an isolated in-memory private-file adapter, never real property records.
- Recovery integration: failed final commit leaves a private draft; remount recovers it into saved geometry/history and cleans up pending files.

## Browser regression suite

Eighteen Playwright scenarios pass in installed headless Chrome: six workflows across desktop 1440x900, iPhone 13 portrait emulation 390x664, and mobile landscape 844x390. Workflows: signed-out shell defers modeling imports; WebGL-disabled plan navigation/drawing/undo/redo; interrupted save followed by real page reload/recovery; stale-tab draft review preserving the other tab's saved version.

The Vite test harness uses generated synthetic GLB geometry and per-test routed fake storage shared across reloads/tabs. It never accesses private Supabase records; the production build does not include its HTML entry. All browser modeling tests disable WebGL. These tests establish Chromium emulated interactions, not Safari, physical iPhone behavior, real GPU rendering, real Storage policy enforcement or live cross-device consistency.

CI runs unit, build and browser checks for development pushes/PRs; the same checks gate Pages deployment.

## Required manual and backend validation

Use a non-production project and clearly synthetic records first. Test approved/denied login; allowed owner private listing/download/create/delete; anonymous, non-allowed and cross-user denial. Architecture history uses create-only writes and does not need UPDATE, while older mutable survey features still require the documented owner-scoped UPDATE migration. No migration was executed.

Test original private scan; floor-plan pan/zoom/pinch/select; wall/opening/half-wall edits; material assignment; save/reload across authorized devices; concurrent edits and explicit resolution; private journal failure before and after acknowledgement; context loss/recovery; SVG/GLB export. Confirm malformed stored records report errors rather than permitting destructive repair.

A queue write must reach private Storage for durable recovery. Fully offline edits before queue acknowledgement are only in memory; the UI asks the user to retain the page. Committed journal leftovers are ignored when cleanup fails. History is application-append-only, not owner-tamper-proof or globally serialized. Old application builds cannot read the new revision files; their baseline changes are detected by the new client.

Prioritize Firefox/LibreWolf, Chrome/Edge, iPhone Safari and mobile Chromium. Physical-device, Safari/Firefox and live backend/private-scan tests remain outstanding. Do not present emulation as physical-device testing.

Backup coverage includes full and snapshot-only JSON round-trips, mismatched owner/scan/schema/head/active geometry rejection, graph/draft validation, and browser download/preview/restore after undo without altering historical revisions. Fifteen scenarios pass across the three viewport projects.

Source identity tests reparse a real synthetic multi-primitive/shared-instance GLB, reverse runtime traversal, and verify identical source IDs and legacy aliases despite duplicate names. Browser cases verify plan selection/highlighting, legacy survey file writes with additive entity metadata, and identical source IDs after reload. All 18 scenarios passed; worker counts are capped at four locally/two in CI after an eight-worker local run approached timing limits.
