# Storage UPDATE migration

Initial setup.sql provided SELECT/INSERT/DELETE but omitted UPDATE. Supabase upsert needs UPDATE for existing files; this can prevent edits from persisting after the first save. New setup includes the same allowlist, bucket and path-owner restrictions for both existing and resulting rows.

For existing projects, review and apply migrations/001_owner_storage_updates.sql in a non-production project's SQL editor first. It creates the missing policy only if absent, never removes policies, and never changes stored objects. If a policy of that name already exists, inspect its definition; the migration deliberately does not replace it. PostgreSQL combines permissive policies, so audit all policies rather than assuming this migration repairs an unrelated broad policy. No migration has been run automatically.

Verify with synthetic records and separate authenticated clients: allowed owner uploads then upserts their own JSON and reads it back; anonymous and non-allowed users cannot list/read/update; another allowed user cannot update the first user's path; an owner cannot move a record into another user's path or another bucket. Inspect pg_policies using authorized administrative access. Also verify the bucket is private. Do not use production private data for these checks.

This repair does not add conflict detection, schema migrations, or proposal versioning. Optional architecture.sql tables remain unused and unapplied.
