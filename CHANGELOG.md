# Changelog

## Unreleased
- Floor plans and scan inspection remain available when WebGL cannot initialize.
- Added in-app 3D retry and graphics context-loss/restoration feedback.
- Suspended 3D rendering while using the floor plan or a hidden browser tab.
- Added synthetic integration tests, dependency lockfile, architecture audit and complete development tracker.
- Added shared wall/room geometry validation; malformed spatial records are rejected before rendering or saving.
- Added an owner/allowlist-scoped Storage UPDATE policy and non-destructive migration instructions for repeated saves (not applied to production).
- Reused scan fingerprints across survey operations to avoid repeatedly reading and hashing large scans.
- Added test/build checks for development branches and pull requests.
- Moved CPU GLB parsing into a renderer-independent module; reject malformed containers and external resources; release shared geometry/materials/textures on cleanup.
- Draw walls directly in the main floor plan with previews, grid/endpoint/15-degree snapping, and private persistence.
- Undo/redo successful architectural edits within the current session; failed saves retain drawings and history.
- Export the active plan to standalone SVG with measurements and embedded styles, excluding unsaved drafts.
- Added real-browser floor-plan regressions for desktop and mobile portrait/landscape, including disabled WebGL, drawing, navigation and undo/redo.
- Prevented a slower earlier scan download from replacing the most recently selected scan or surfacing stale errors.
- Validate component surveys, product specifications, corrections, manual geometry and room inspection checklists before use; preserve compatible legacy defaults and show malformed-record errors without rewriting stored files.
- Enforced self-contained GLB validation for scan/product/overlay uploads and routed overlay/product loading through the shared safe parser and texture-aware disposal.
- Deferred loading the modeling workspace until a model is opened; reduced initial JavaScript from ~1.23 MB to ~480 kB before gzip.
- Added private interrupted-save recovery drafts, immutable architectural history, concurrent/legacy-client conflict detection, reviewed resolution and restoration, and unsaved/saving/saved/error indicators.
- Added private architectural backup download, scope/schema/graph validation, geometry previews and reviewed restore into a new saved version.
- Added a shared scan entity index using source-scoped GLTF node/mesh/primitive references, preserving legacy survey paths and exposing component references and an additive CSV Entity ID column.
