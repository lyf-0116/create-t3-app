---
"create-t3-app": patch
---

Derive a single sanitized identifier from the app name and reuse it for both
the `DATABASE_URL` database name and the Docker container name in
`start-database.sh`. Scoped names (e.g. `@acme/web`) and directories containing
spaces or non-ASCII characters are now normalized to `[a-z0-9_]`, suffixed
with a digest of the full name so distinct projects cannot collide on the same
database or container, and truncated to the 63-character PostgreSQL identifier
limit. The same identifier is also used for the Drizzle table prefix.
