# Agent guidance

Read DEVELOPMENT_PROGRESS.md, ROADMAP.md, ARCHITECTURE.md and TESTING.md first. Resume the exact next task and continue independently through the specification. Preserve working workflows and legacy JSON paths/IDs. Keep original scans private and unchanged. Never commit private property records or credentials. All fixtures must be clearly synthetic. Never infer verified measurements or concealed systems.

Use incremental commits on a development branch. Run npm test, npm run typecheck and npm run build for meaningful milestones. Update the progress tracker with actual tests, limitations, commits and exact next task. Do not claim a feature complete because a UI exists. Never run destructive production migrations. Do not weaken allowlist/path ownership policies. Inspect live configuration only through authorized access. See SPECIFICATION.md for the complete user mandate.

Current architectural persistence uses create-only private recovery/revision files; architecture-v1.json is a read-only compatibility baseline. Preserve revision ancestry/conflict checks and legacy F1-M-### aliases when extending the data model. The shared source index is runtime-only and must not serialize mesh references. See architectureRepository/sceneIndex tests before changing these paths.
