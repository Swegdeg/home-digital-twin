# Testing

Use Node 22, npm ci, npm test, npm run typecheck, npm run build. Vitest uses jsdom and Testing Library. tests/viewer.test.tsx constructs a synthetic wall, mocks authenticated private storage and GLTFLoader callbacks, and substitutes failing/working WebGLRenderer implementations. It tests application behavior under graphics failures, selection, retry, context loss/restoration, and paused rendering. It does not exercise actual GPU rendering or GLB parsing.

Required manual regressions: authorized login; reject unapproved users; load existing private scan; floor-plan pan/zoom/pinch/select; edit wall and opening; cabinet half-wall; save/reload; switch 2D/3D; export; disable WebGL and retry; WEBGL_lose_context recovery. Check Firefox/LibreWolf, Chrome/Edge, iPhone Safari, and mobile Chromium. Emulated layouts: 390x844 portrait and 844x390 landscape, plus desktop 1440x900. Actual device tests remain outstanding.

Verify all persistence on synthetic/non-production records first. Test repeated upserts, denied anonymous/cross-user reads/writes, malformed JSON, interrupted saves, proposal isolation and cross-device reload as corresponding systems are implemented. Never substitute browser-emulation claims for physical-device testing. UI accessibility and mobile layout have not yet been verified this session.

Geometry tests cover synthetic cabinet pass-through half-walls, rotated lengths, areas/perimeters, overlapping and out-of-bounds openings, malformed data and duplicate IDs. 23 tests currently pass.

Fingerprint tests check legacy path compatibility, concurrent coalescing, scan isolation, and transient read retries. Current automated total: 25.

Actual GLTFLoader parsing is covered by tests/scan.test.ts using a generated, self-contained GLB triangle fixture (tests/fixtures.ts), in a Node environment without any DOM or renderer. Viewer integration mocks loader responses separately. Total: 29.

32 tests pass. Additional integration workflows draw directly in the main plan with WebGL disabled, verify private paths/payloads, undo and redo persisted changes, remount and restore walls, and retry a failed write without adding history. SVG export tests parse the standalone XML and assert embedded styles/measurement content and exclusion of draft geometry. Real pointer capture, GPU synchronization, responsive layout and physical touch testing still require browser/device verification.

## Browser regression suite

Run npm run test:e2e after npx playwright install chromium. For installed desktop Chrome, set PLAYWRIGHT_CHANNEL=chrome. Playwright serves a synthetic-only Vite harness; production builds do not include its HTML entry. The harness supplies isolated in-memory test auth/storage adapters and a generated GLB. It never accesses private scans or Supabase records. Tests launch with WebGL disabled and cover plan load, zoom/fit, drawing, private-adapter saves and undo/redo. Desktop 1440x900, mobile portrait 390x664 (iPhone 13 emulation) and landscape 844x390 pass in installed Chrome. These are Chromium emulation, not Safari or physical iPhone tests. Browser checks now gate both development CI and production builds.

App-level regression tests resolve scan downloads out of order and verify that stale successes and failures cannot replace the current scan. Unit/integration total: 34.

47 unit/integration tests and 3 Chrome browser scenarios pass after survey extraction/validation. Added tests cover incomplete legacy surveys, correction bounds, links, product drafts versus replacements, malformed paint, manual-geometry identity/dimensions/positions, and checklist prototype keys.

48 unit/integration tests and 3 browser scenarios pass after applying shared GLB validation to scan/product/overlay uploads and asset parsing. App regression verifies that externally referenced GLB uploads never reach storage writes.

Six real-browser scenarios pass (two workflows across three viewport projects): signed-out shell defers the modeling module, and synthetic WebGL-disabled plan editing remains functional. All 48 unit/integration tests and production TypeScript/build checks pass.
