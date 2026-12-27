-- ASP INSIGHT — D1 / SQLite initial schema
-- Architecture version: 1.0
-- Designed for Cloudflare D1. Store timestamps as ISO-8601 UTC TEXT.
-- Store booleans as INTEGER 0/1. Store flexible JSON payloads as validated TEXT.
-- Do not store OAuth access/refresh tokens directly in these tables.
PRAGMA foreign_keys = ON;

-- 01. ORGANIZATION / USERS / ACCESS
CREATE TABLE IF NOT EXISTS workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','suspended','archived')),
  timezone TEXT NOT NULL DEFAULT 'UTC',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  display_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'invited'
    CHECK (status IN ('invited','active','locked','disabled','deleted')),
  email_verified_at TEXT,
  last_login_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace_members (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','analyst','viewer')),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('invited','active','suspended','removed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (workspace_id, user_id)
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_seen_at TEXT,
  revoked_at TEXT,
  ip_hash TEXT,
  user_agent TEXT
);

CREATE TABLE IF NOT EXISTS auth_events (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('success','failure','blocked')),
  occurred_at TEXT NOT NULL,
  ip_hash TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}'
);

-- 02. PLATFORM CATALOGUE / CONNECTED ACCOUNTS / PERMISSIONS
CREATE TABLE IF NOT EXISTS platforms (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE
    CHECK (code IN ('youtube','facebook','instagram','tiktok')),
  display_name TEXT NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 1 CHECK (is_enabled IN (0,1)),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS social_accounts (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  platform_id TEXT NOT NULL REFERENCES platforms(id),
  platform_account_id TEXT NOT NULL,
  username TEXT,
  display_name TEXT,
  account_type TEXT,
  account_status TEXT NOT NULL DEFAULT 'connected'
    CHECK (account_status IN ('connected','disconnected','reauthorization_required','restricted','error')),
  connected_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  connected_at TEXT,
  disconnected_at TEXT,
  last_successful_sync_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (workspace_id, platform_id, platform_account_id)
);

-- Contains references/metadata only. Actual secrets belong in encrypted secret storage,
-- never in D1 plaintext columns or frontend code.
CREATE TABLE IF NOT EXISTS credential_vault_refs (
  id TEXT PRIMARY KEY,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  secret_store TEXT NOT NULL,
  secret_reference TEXT NOT NULL,
  encryption_key_version TEXT,
  token_expires_at TEXT,
  refresh_expires_at TEXT,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','expired','revoked','invalid')),
  last_validated_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (social_account_id, provider)
);

CREATE TABLE IF NOT EXISTS permission_catalog (
  id TEXT PRIMARY KEY,
  platform_id TEXT NOT NULL REFERENCES platforms(id) ON DELETE CASCADE,
  permission_code TEXT NOT NULL,
  description TEXT,
  access_level TEXT,
  is_required INTEGER NOT NULL DEFAULT 0 CHECK (is_required IN (0,1)),
  UNIQUE (platform_id, permission_code)
);

CREATE TABLE IF NOT EXISTS account_permissions (
  id TEXT PRIMARY KEY,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  permission_id TEXT NOT NULL REFERENCES permission_catalog(id),
  status TEXT NOT NULL CHECK (status IN ('granted','denied','expired','unknown','not_applicable')),
  checked_at TEXT NOT NULL,
  expires_at TEXT,
  source TEXT NOT NULL DEFAULT 'api',
  UNIQUE (social_account_id, permission_id)
);

-- 03. CONTENT IDENTITY AND PLATFORM PUBLICATIONS
CREATE TABLE IF NOT EXISTS content_items (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  canonical_title TEXT,
  internal_label TEXT,
  content_group_id TEXT,
  created_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS publications (
  id TEXT PRIMARY KEY,
  content_item_id TEXT REFERENCES content_items(id) ON DELETE SET NULL,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  platform_content_id TEXT NOT NULL,
  content_type TEXT NOT NULL,
  title TEXT,
  description_text TEXT,
  permalink TEXT,
  published_at TEXT,
  platform_status TEXT,
  duration_seconds REAL,
  is_deleted_on_platform INTEGER NOT NULL DEFAULT 0 CHECK (is_deleted_on_platform IN (0,1)),
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  raw_metadata_json TEXT NOT NULL DEFAULT '{}',
  UNIQUE (social_account_id, platform_content_id)
);

-- 04. METRIC DICTIONARY AND COLLECTION PROVENANCE
CREATE TABLE IF NOT EXISTS metric_definitions (
  id TEXT PRIMARY KEY,
  platform_id TEXT REFERENCES platforms(id) ON DELETE CASCADE,
  metric_code TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  data_type TEXT NOT NULL CHECK (data_type IN ('integer','number','decimal','boolean','text')),
  unit TEXT,
  aggregation_method TEXT NOT NULL DEFAULT 'latest_snapshot'
    CHECK (aggregation_method IN ('sum','max','latest_snapshot','average','ratio','non_aggregatable')),
  is_cumulative INTEGER NOT NULL DEFAULT 0 CHECK (is_cumulative IN (0,1)),
  is_platform_native INTEGER NOT NULL DEFAULT 1 CHECK (is_platform_native IN (0,1)),
  definition_version TEXT NOT NULL DEFAULT '1',
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at TEXT NOT NULL,
  UNIQUE (platform_id, metric_code, definition_version)
);

CREATE TABLE IF NOT EXISTS collection_jobs (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT REFERENCES social_accounts(id) ON DELETE SET NULL,
  platform_id TEXT NOT NULL REFERENCES platforms(id),
  job_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','running','succeeded','partial','failed','cancelled')),
  requested_at TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  records_received INTEGER NOT NULL DEFAULT 0,
  records_saved INTEGER NOT NULL DEFAULT 0,
  error_code TEXT,
  error_message TEXT,
  request_window_start TEXT,
  request_window_end TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS data_sources (
  id TEXT PRIMARY KEY,
  collection_job_id TEXT REFERENCES collection_jobs(id) ON DELETE SET NULL,
  platform_id TEXT NOT NULL REFERENCES platforms(id),
  source_type TEXT NOT NULL
    CHECK (source_type IN ('platform_api','user_import','manual_entry','system_calculation')),
  source_name TEXT,
  api_endpoint_label TEXT,
  api_version TEXT,
  collected_at TEXT NOT NULL,
  reporting_period_start TEXT,
  reporting_period_end TEXT,
  freshness_status TEXT NOT NULL DEFAULT 'fresh'
    CHECK (freshness_status IN ('fresh','delayed','stale','unknown')),
  source_metadata_json TEXT NOT NULL DEFAULT '{}'
);

-- Immutable observations/snapshots. Do not overwrite earlier snapshots.
CREATE TABLE IF NOT EXISTS metric_observations (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  publication_id TEXT REFERENCES publications(id) ON DELETE CASCADE,
  metric_definition_id TEXT NOT NULL REFERENCES metric_definitions(id),
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  observed_at TEXT NOT NULL,
  period_start TEXT,
  period_end TEXT,
  period_granularity TEXT NOT NULL DEFAULT 'snapshot'
    CHECK (period_granularity IN ('snapshot','hour','day','week','month','lifetime','custom')),
  value_number REAL,
  value_text TEXT,
  value_boolean INTEGER CHECK (value_boolean IN (0,1)),
  unit TEXT,
  availability_status TEXT NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available','missing','not_supported','permission_required','temporarily_failed','not_yet_published','redacted')),
  is_cumulative INTEGER NOT NULL DEFAULT 0 CHECK (is_cumulative IN (0,1)),
  definition_version TEXT NOT NULL DEFAULT '1',
  deduplication_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  CHECK (
    (availability_status = 'available' AND
      ((value_number IS NOT NULL) + (value_text IS NOT NULL) + (value_boolean IS NOT NULL) = 1))
    OR
    (availability_status <> 'available' AND
      value_number IS NULL AND value_text IS NULL AND value_boolean IS NULL)
  )
);

CREATE TABLE IF NOT EXISTS metric_availability (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  metric_definition_id TEXT NOT NULL REFERENCES metric_definitions(id),
  status TEXT NOT NULL
    CHECK (status IN ('available','not_supported','permission_required','temporarily_failed','not_configured','unknown')),
  reason TEXT,
  checked_at TEXT NOT NULL,
  UNIQUE (social_account_id, metric_definition_id)
);

-- 05. AUDIENCE ANALYTICS (aggregate only; no individual-person tracking)
CREATE TABLE IF NOT EXISTS audience_breakdowns (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  dimension_type TEXT NOT NULL
    CHECK (dimension_type IN ('age_range','gender','country','region','city','language','device','other')),
  dimension_value TEXT NOT NULL,
  metric_code TEXT NOT NULL,
  value_number REAL NOT NULL,
  unit TEXT,
  period_start TEXT,
  period_end TEXT,
  observed_at TEXT NOT NULL,
  privacy_threshold_status TEXT NOT NULL DEFAULT 'not_disclosed'
    CHECK (privacy_threshold_status IN ('disclosed','suppressed','not_disclosed')),
  created_at TEXT NOT NULL
);

-- 06. NORMALIZED ENGAGEMENT EVENTS / COUNTS
-- Store aggregate counts or platform-provided events only; do not create user-level profiles.
CREATE TABLE IF NOT EXISTS engagement_summaries (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  publication_id TEXT REFERENCES publications(id) ON DELETE CASCADE,
  data_source_id TEXT NOT NULL REFERENCES data_sources(id),
  engagement_type TEXT NOT NULL,
  count_value REAL NOT NULL,
  period_start TEXT,
  period_end TEXT,
  observed_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 07. DETERMINISTIC ANALYTICS / DERIVED RESULTS
CREATE TABLE IF NOT EXISTS metric_calculations (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT REFERENCES social_accounts(id) ON DELETE CASCADE,
  publication_id TEXT REFERENCES publications(id) ON DELETE CASCADE,
  calculation_code TEXT NOT NULL,
  calculation_version TEXT NOT NULL,
  input_observation_ids_json TEXT NOT NULL,
  result_number REAL,
  result_text TEXT,
  result_unit TEXT,
  period_start TEXT,
  period_end TEXT,
  calculated_at TEXT NOT NULL,
  quality_status TEXT NOT NULL DEFAULT 'valid'
    CHECK (quality_status IN ('valid','partial','insufficient_data','invalid')),
  explanation_json TEXT NOT NULL DEFAULT '{}'
);

-- 08. AI INTELLIGENCE — AI output is separate from source facts and calculations.
CREATE TABLE IF NOT EXISTS ai_analyses (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT REFERENCES social_accounts(id) ON DELETE CASCADE,
  publication_id TEXT REFERENCES publications(id) ON DELETE CASCADE,
  analysis_type TEXT NOT NULL,
  model_provider TEXT,
  model_name TEXT,
  prompt_version TEXT,
  input_references_json TEXT NOT NULL,
  analysis_text TEXT NOT NULL,
  confidence_score REAL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  limitations_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed'
    CHECK (status IN ('queued','completed','failed','superseded'))
);

CREATE TABLE IF NOT EXISTS recommendations (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT REFERENCES social_accounts(id) ON DELETE CASCADE,
  publication_id TEXT REFERENCES publications(id) ON DELETE CASCADE,
  analysis_id TEXT REFERENCES ai_analyses(id) ON DELETE SET NULL,
  recommendation_type TEXT NOT NULL,
  title TEXT NOT NULL,
  recommendation_text TEXT NOT NULL,
  rationale_json TEXT NOT NULL DEFAULT '{}',
  confidence_score REAL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low','normal','high')),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','accepted','dismissed','completed','expired')),
  created_at TEXT NOT NULL,
  expires_at TEXT
);

-- 09. REPORTS / EXPORTS
CREATE TABLE IF NOT EXISTS report_jobs (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  requested_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  report_type TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('pdf','csv','json')),
  filters_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued','running','completed','failed','expired')),
  file_storage_provider TEXT,
  file_storage_reference TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT,
  expires_at TEXT,
  error_message TEXT
);

-- 10. ALERTS / NOTIFICATIONS
CREATE TABLE IF NOT EXISTS alert_rules (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  social_account_id TEXT REFERENCES social_accounts(id) ON DELETE CASCADE,
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  condition_json TEXT NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 1 CHECK (is_enabled IN (0,1)),
  created_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  alert_rule_id TEXT REFERENCES alert_rules(id) ON DELETE SET NULL,
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread'
    CHECK (status IN ('unread','read','archived')),
  created_at TEXT NOT NULL,
  read_at TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}'
);

-- 11. SYSTEM / AUDIT / BACKUP
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE SET NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  occurred_at TEXT NOT NULL,
  outcome TEXT NOT NULL DEFAULT 'success'
    CHECK (outcome IN ('success','failure','blocked')),
  ip_hash TEXT,
  details_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS system_logs (
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE SET NULL,
  severity TEXT NOT NULL CHECK (severity IN ('debug','info','warning','error','critical')),
  component TEXT NOT NULL,
  event_code TEXT NOT NULL,
  message TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  correlation_id TEXT,
  details_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS backup_records (
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE SET NULL,
  backup_provider TEXT NOT NULL,
  backup_type TEXT NOT NULL CHECK (backup_type IN ('full_export','incremental_export','schema_only','manual_export')),
  storage_reference TEXT,
  file_name TEXT,
  file_size_bytes INTEGER,
  checksum_sha256 TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','running','succeeded','failed','verified','restore_tested')),
  started_at TEXT NOT NULL,
  completed_at TEXT,
  verified_at TEXT,
  restore_tested_at TEXT,
  error_message TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS data_retention_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT REFERENCES workspaces(id) ON DELETE SET NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('archived','deleted','restored','exported')),
  reason TEXT,
  occurred_at TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL
);

-- 12. INDEXES FOR COMMON LOOKUPS AND TIME-SERIES QUERIES
CREATE INDEX IF NOT EXISTS idx_members_user ON workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user_expiry ON auth_sessions(user_id, expires_at);
CREATE INDEX IF NOT EXISTS idx_social_accounts_workspace ON social_accounts(workspace_id, platform_id);
CREATE INDEX IF NOT EXISTS idx_publications_account_published ON publications(social_account_id, published_at);
CREATE INDEX IF NOT EXISTS idx_jobs_account_requested ON collection_jobs(social_account_id, requested_at);
CREATE INDEX IF NOT EXISTS idx_sources_collected ON data_sources(platform_id, collected_at);
CREATE INDEX IF NOT EXISTS idx_observations_account_metric_time
  ON metric_observations(social_account_id, metric_definition_id, observed_at);
CREATE INDEX IF NOT EXISTS idx_observations_publication_time
  ON metric_observations(publication_id, observed_at);
CREATE INDEX IF NOT EXISTS idx_observations_period
  ON metric_observations(workspace_id, period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_audience_account_period
  ON audience_breakdowns(social_account_id, dimension_type, observed_at);
CREATE INDEX IF NOT EXISTS idx_engagement_publication_time
  ON engagement_summaries(publication_id, observed_at);
CREATE INDEX IF NOT EXISTS idx_calculations_account_period
  ON metric_calculations(social_account_id, calculation_code, period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_ai_analyses_workspace_created
  ON ai_analyses(workspace_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user_status
  ON notifications(user_id, status, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_workspace_time
  ON audit_logs(workspace_id, occurred_at);
CREATE INDEX IF NOT EXISTS idx_system_logs_severity_time
  ON system_logs(severity, occurred_at);
CREATE INDEX IF NOT EXISTS idx_backups_status_started
  ON backup_records(status, started_at);

-- NOTE: Seed rows (platform catalogue, metric definitions, permissions) are inserted
-- in a separate seed migration after the schema is reviewed.
