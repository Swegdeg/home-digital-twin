# Changelog

## Unreleased
- Floor plans and scan inspection remain available when WebGL cannot initialize.
- Added in-app 3D retry and graphics context-loss/restoration feedback.
- Suspended 3D rendering while using the floor plan or a hidden browser tab.
- Added synthetic integration tests, dependency lockfile, architecture audit and complete development tracker.
- Added shared wall/room geometry validation; malformed spatial records are rejected before rendering or saving.
- Added an owner/allowlist-scoped Storage UPDATE policy and non-destructive migration instructions for repeated saves (not applied to production).
