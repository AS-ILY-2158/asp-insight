
ASP INSIGHT — Database Architecture
Version: 1.0  
Target: Cloudflare D1 (SQLite)  
Status: Draft for review — not yet applied to the live D1 database
1. Architecture goals
One structured source of truth in D1 for application records and analytics observations.
Support YouTube, Facebook, Instagram, and TikTok without pretending that their APIs expose identical metrics.
Preserve raw platform observations and their provenance; never silently replace historical snapshots.
Keep deterministic calculations separate from AI interpretation.
Support multiple workspaces/users and role-based access, even if the first deployment has one owner.
Store metadata and metrics only. This design does not create a media archive for profile pictures, post images, video files, or thumbnails.
Keep OAuth secrets outside D1 in encrypted secret storage. D1 stores references and expiry/status metadata only.
Support export, backup verification, and restore testing.
2. Logical relationship map
```text
WORKSPACES ──< WORKSPACE\_MEMBERS >── USERS ──< AUTH\_SESSIONS
     │                                  └──< AUTH\_EVENTS
     │
     ├──< SOCIAL\_ACCOUNTS >── PLATFORMS
     │       ├──< CREDENTIAL\_VAULT\_REFS
     │       ├──< ACCOUNT\_PERMISSIONS >── PERMISSION\_CATALOG
     │       ├──< COLLECTION\_JOBS ──< DATA\_SOURCES
     │       ├──< PUBLICATIONS >── CONTENT\_ITEMS
     │       ├──< METRIC\_AVAILABILITY >── METRIC\_DEFINITIONS
     │       ├──< METRIC\_OBSERVATIONS >── DATA\_SOURCES
     │       ├──< AUDIENCE\_BREAKDOWNS
     │       └──< ENGAGEMENT\_SUMMARIES
     │
     ├──< METRIC\_CALCULATIONS
     ├──< AI\_ANALYSES ──< RECOMMENDATIONS
     ├──< REPORT\_JOBS
     ├──< ALERT\_RULES ──< NOTIFICATIONS
     ├──< AUDIT\_LOGS
     ├──< SYSTEM\_LOGS
     └──< BACKUP\_RECORDS / DATA\_RETENTION\_EVENTS
```
`<` means one parent can have many child rows. Foreign keys define the actual relationship.
3. Table inventory
Domain	Tables
Workspace and identity	`workspaces`, `users`, `workspace\_members`, `auth\_sessions`, `auth\_events`
Platform connections	`platforms`, `social\_accounts`, `credential\_vault\_refs`, `permission\_catalog`, `account\_permissions`
Content identity	`content\_items`, `publications`
Metrics and provenance	`metric\_definitions`, `collection\_jobs`, `data\_sources`, `metric\_observations`, `metric\_availability`
Audience and engagement	`audience\_breakdowns`, `engagement\_summaries`
Calculations and AI	`metric\_calculations`, `ai\_analyses`, `recommendations`
Reports and alerts	`report\_jobs`, `alert\_rules`, `notifications`
Operations and governance	`audit\_logs`, `system\_logs`, `backup\_records`, `data\_retention\_events`
Total: 29 tables.
4. Primary keys and foreign keys
Every table has a text `id` primary key. Generate UUIDs in the backend before inserts.
Relationship columns use explicit `REFERENCES` constraints.
Platform-native account IDs and content IDs are preserved as text; never coerce them to integers.
`social\_accounts` is unique by `(workspace\_id, platform\_id, platform\_account\_id)`.
`publications` is unique by `(social\_account\_id, platform\_content\_id)`.
Metric observations have a unique `deduplication\_key` so retries do not create duplicate snapshots.
Metric definition versions are retained so a platform's changed metric definition does not rewrite old meaning.
5. Metric observation model
`metric\_observations` is an append-only time-series table. A new collection creates new observation rows; it does not overwrite old rows.
Each observation records:
workspace, social account, and optionally publication;
metric definition and definition version;
source record and collection provenance;
observation timestamp and reporting period;
period granularity (`snapshot`, `hour`, `day`, `week`, `month`, `lifetime`, `custom`);
numeric, text, or boolean value;
unit and cumulative/non-cumulative semantics;
availability status and a stable deduplication key.
Missing and unavailable data
Missing values are not stored as numeric zero. Use `availability\_status`:
`available`: exactly one typed value must be present;
`missing`: expected value was absent in this response;
`not\_supported`: the platform/API does not expose the metric;
`permission\_required`: required permission/access is unavailable;
`temporarily\_failed`: transient API or collection failure;
`not\_yet\_published`: metric is not yet available for this period;
`redacted`: platform withheld or suppressed the value.
The separate `metric\_availability` table stores the latest known availability state for an account/metric pair. Historical observations preserve what was known at the time.
6. Historical data and aggregation rules
Store each platform response as a time-stamped observation, linked to `data\_sources`.
Preserve platform-native metric codes, names, units, and definition versions.
Do not sum repeated lifetime snapshots. A lifetime total is a snapshot, not a daily increment.
Views, plays, reach, impressions, and unique viewers remain distinct metrics.
Reach is not interchangeable with views or impressions.
Daily deltas may only be calculated when two compatible cumulative observations exist and the platform semantics support subtraction.
If a platform provides period totals, store the exact period start/end and do not infer a daily value.
Cross-platform rollups must include only semantically compatible metrics and should disclose excluded/incompatible sources.
Historical rows are retained. Archive/delete only through an explicit user-controlled retention action, with a corresponding `data\_retention\_events` record.
7. Content identity model
`content\_items` represents an optional internal/canonical content grouping. `publications` represents a platform-specific publication. One content item can have multiple platform publications. A publication can exist without a canonical content item.
Only metadata is stored: platform ID, content type, title/description text when available, permalink, publication time, duration, status, and raw metadata JSON. No image/video/thumbnail binary is stored.
8. Audience privacy
`audience\_breakdowns` stores aggregate platform-provided breakdowns (age range, gender, country, region, language, device, etc.). It is not a person-level audience database. Respect platform suppression thresholds and record whether a value was suppressed or undisclosed. Do not infer missing demographics.
9. Collection pipeline
A scheduled/manual request creates `collection\_jobs`.
The Worker calls the platform API using server-side credentials.
Each response creates a `data\_sources` provenance record.
Normalize supported fields into `metric\_observations`, `audience\_breakdowns`, `engagement\_summaries`, and `publications`.
Record unsupported/permission-limited metrics in `metric\_availability`.
Complete the job with counts, status, and error information.
Deterministic analytics writes versioned results to `metric\_calculations`.
AI consumes calculations and cited source IDs; it writes interpretations separately to `ai\_analyses` and `recommendations`.
Collection cadence is planned as daily initially, with additional syncs only where platform API access, quotas, and product value allow.
10. Security boundaries
Never put OAuth access tokens, refresh tokens, client secrets, or API keys in frontend JavaScript, GitHub, or plaintext D1 columns.
`credential\_vault\_refs` stores only the secret-store reference and token lifecycle metadata.
Use server-side secret storage/encryption and rotate/revoke credentials when needed.
Hash session tokens before storing them.
Use least-privilege workspace roles: owner, admin, analyst, viewer.
Enforce workspace authorization in every Worker API route; a workspace ID supplied by the browser is not proof of access.
Use parameterized SQL statements.
Validate all input and constrain report/export access.
Keep audit and authentication events for security review; avoid storing raw sensitive payloads in logs.
11. Backup and restore design
D1 is the primary database. Google Drive is a planned external backup destination, not a live integration yet.
A backup process should:
Create a consistent database export/snapshot using a supported D1 export/backup method.
Produce a manifest with schema version, creation time, database identity, file size, and SHA-256 checksum.
Upload the backup file and manifest to Google Drive through a server-side Google Drive API integration.
Record status, storage reference, checksum, and verification timestamps in `backup\_records`.
Periodically download a backup into a separate test database and verify restore integrity.
Do not claim a backup is successful merely because an upload request returned success. Verify checksum and perform restore tests. Keep schema migrations and source code in GitHub separately; GitHub is not a database backup.
12. D1 implementation approach
Keep schema changes in ordered migration files, e.g. `migrations/0001\_initial\_schema.sql`.
Keep seed data in a separate migration, e.g. `migrations/0002\_seed\_catalogues.sql`.
Apply migrations to a test database first, inspect foreign keys and indexes, then apply to production D1.
Never make ad-hoc dashboard edits without adding the equivalent migration to GitHub.
Add later schema changes as new migrations; do not rewrite an already-applied migration.
13. Important scope decisions / items requiring confirmation
This is a comprehensive v1 foundation, but it is not yet the final platform-specific metric catalogue. Exact metric definitions and permission mappings must be checked against each platform's currently approved API products, scopes, app-review status, account type, and API version before seeding them.
Before applying to the live D1 database, review:
whether the initial deployment is one workspace or multiple workspaces;
final user roles and account ownership rules;
exact platform metric catalogue and API availability;
chosen secret storage mechanism for OAuth credentials;
Google Drive backup authentication and restore workflow;
retention/deletion policy and audit requirements.
14. Explicit non-goals
No media asset archive (profile images, post images, videos, thumbnails).
No posting, messaging, comment moderation, or ad-management tables in v1.
No individual follower/viewer tracking.
No Google Sheets as primary storage.
No claim that all platforms expose the same analytics fie
