-- ASP INSIGHT — Seed catalogue migration
-- Migration: 0002_seed_catalogues.sql
-- Target: Cloudflare D1 / SQLite
-- Purpose: seed supported platform catalogue, platform-native metrics and OAuth scopes.
-- Safe to re-run: INSERT OR IGNORE is used with stable IDs.
-- IMPORTANT:
--   1) Permission rows are a catalogue only; they do NOT mean the app has approval or
--      that a connected account has granted the scope.
--   2) Do not store OAuth tokens or secrets in this database.
--   3) Metrics remain platform-specific. Do not assume cross-platform equivalence.
--   4) Review API version, app access level, account type and endpoint availability
--      before implementing collectors.

-- 1. PLATFORMS
INSERT OR IGNORE INTO platforms
  (id, code, display_name, is_enabled, created_at)
VALUES
  ('plat_youtube',   'youtube',   'YouTube',   1, datetime('now')),
  ('plat_facebook',  'facebook',  'Facebook',  1, datetime('now')),
  ('plat_instagram', 'instagram', 'Instagram', 1, datetime('now')),
  ('plat_tiktok',    'tiktok',    'TikTok',    1, datetime('now'));

-- 2. PLATFORM-NATIVE METRIC DEFINITIONS
-- Facebook Page Insights (verify the requested metric against the selected Graph API version).
INSERT OR IGNORE INTO metric_definitions
  (id, platform_id, metric_code, display_name, description, category, data_type,
   unit, aggregation_method, is_cumulative, is_platform_native, definition_version,
   active, created_at)
VALUES
  ('met_fb_page_follows', 'plat_facebook', 'page_follows',
   'Page Follows', 'Number of followers of the Facebook Page/profile.',
   'audience', 'integer', 'accounts', 'latest_snapshot', 1, 1, '1', 1, datetime('now')),
  ('met_fb_page_impressions', 'plat_facebook', 'page_impressions',
   'Page Impressions', 'Times content from or about the Page entered a person''s screen.',
   'distribution', 'integer', 'impressions', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_fb_page_post_engagements', 'plat_facebook', 'page_post_engagements',
   'Page Post Engagements', 'Interactions with Page posts, including reactions, comments and shares.',
