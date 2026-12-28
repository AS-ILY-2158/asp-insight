-- ASP INSIGHT — Seed catalogue migration
-- Migration: 0002_seed_catalogues.sql
-- Target: Cloudflare D1 / SQLite
-- Purpose: seed supported platforms, platform-native metrics and OAuth scopes.
-- Safe to re-run: INSERT OR IGNORE is used with stable IDs.
-- IMPORTANT:
-- 1) Permission rows are catalogue metadata only; they do not imply app approval
--    or that a connected account has granted the scope.
-- 2) Never store OAuth access tokens or refresh tokens in D1 plaintext.
-- 3) Metrics are platform-specific; do not assume cross-platform equivalence.
-- 4) Verify API version, account type, endpoint availability and access level
--    before implementing collectors.

-- 1. PLATFORMS
INSERT OR IGNORE INTO platforms
  (id, code, display_name, is_enabled, created_at)
VALUES
  ('plat_youtube',   'youtube',   'YouTube',   1, datetime('now')),
  ('plat_facebook',  'facebook',  'Facebook',  1, datetime('now')),
  ('plat_instagram', 'instagram', 'Instagram', 1, datetime('now')),
  ('plat_tiktok',    'tiktok',    'TikTok',    1, datetime('now'));

-- 2. PLATFORM-NATIVE METRIC DEFINITIONS
INSERT OR IGNORE INTO metric_definitions
  (id, platform_id, metric_code, display_name, description, category, data_type,
   unit, aggregation_method, is_cumulative, is_platform_native, definition_version,
   active, created_at)
VALUES
  -- YouTube Analytics
  ('met_yt_views', 'plat_youtube', 'views', 'Views',
   'Number of times video content was viewed.', 'distribution', 'integer',
   'views', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_yt_likes', 'plat_youtube', 'likes', 'Likes',
   'Number of likes reported for video content.', 'engagement', 'integer',
   'likes', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_yt_comments', 'plat_youtube', 'comments', 'Comments',
   'Number of comments reported for video content.', 'engagement', 'integer',
   'comments', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_yt_shares', 'plat_youtube', 'shares', 'Shares',
   'Number of times video content was shared, where available.', 'engagement', 'integer',
   'shares', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_yt_subscribers_gained', 'plat_youtube', 'subscribersGained', 'Subscribers Gained',
   'Subscribers gained during the reporting period.', 'audience', 'integer',
   'subscribers', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_yt_subscribers_lost', 'plat_youtube', 'subscribersLost', 'Subscribers Lost',
   'Subscribers lost during the reporting period.', 'audience', 'integer',
   'subscribers', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_yt_estimated_minutes_watched', 'plat_youtube', 'estimatedMinutesWatched', 'Estimated Minutes Watched',
   'Estimated total minutes watched during the reporting period.', 'watch_time', 'number',
   'minutes', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_yt_average_view_duration', 'plat_youtube', 'averageViewDuration', 'Average View Duration',
   'Average duration of a view in seconds.', 'watch_time', 'number',
   'seconds', 'average', 0, 1, '1', 1, datetime('now')),

  -- Facebook Page Insights
  ('met_fb_page_follows', 'plat_facebook', 'page_follows', 'Page Follows',
   'Number of followers of the Facebook Page, where supported.', 'audience', 'integer',
   'accounts', 'latest_snapshot', 1, 1, '1', 1, datetime('now')),
  ('met_fb_page_impressions', 'plat_facebook', 'page_impressions', 'Page Impressions',
   'Times content from or about the Page entered a person''s screen, where supported.', 'distribution', 'integer',
   'impressions', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_fb_page_post_engagements', 'plat_facebook', 'page_post_engagements', 'Page Post Engagements',
   'Interactions with Page posts, including reactions, comments and shares, where supported.', 'engagement', 'integer',
   'interactions', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_fb_page_media_view', 'plat_facebook', 'page_media_view', 'Page Media Views',
   'Media views reported by the selected Page Insights API version, where supported.', 'distribution', 'integer',
   'views', 'sum', 0, 1, '1', 1, datetime('now')),

  -- Instagram Insights
  ('met_ig_follower_count', 'plat_instagram', 'follower_count', 'Follower Count',
   'Current number of followers for the professional account.', 'audience', 'integer',
   'accounts', 'latest_snapshot', 1, 1, '1', 1, datetime('now')),
  ('met_ig_reach', 'plat_instagram', 'reach', 'Reach',
   'Unique accounts reached during the reporting period.', 'distribution', 'integer',
   'accounts', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_ig_profile_views', 'plat_instagram', 'profile_views', 'Profile Views',
   'Profile views reported for the selected period, where available.', 'discovery', 'integer',
   'views', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_ig_accounts_engaged', 'plat_instagram', 'accounts_engaged', 'Accounts Engaged',
   'Unique accounts that engaged with content during the reporting period.', 'engagement', 'integer',
   'accounts', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_ig_total_interactions', 'plat_instagram', 'total_interactions', 'Total Interactions',
   'Total interactions reported for the selected period.', 'engagement', 'integer',
   'interactions', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_ig_views', 'plat_instagram', 'views', 'Views',
   'Views reported for eligible media or account insights, where available.', 'distribution', 'integer',
   'views', 'sum', 0, 1, '1', 1, datetime('now')),
  ('met_ig_likes', 'plat_instagram', 'likes', 'Likes',
   'Likes reported for eligible media.', 'engagement', 'integer',
   'likes', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_ig_comments', 'plat_instagram', 'comments', 'Comments',
   'Comments reported for eligible media.', 'engagement', 'integer',
   'comments', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_ig_shares', 'plat_instagram', 'shares', 'Shares',
   'Shares reported for eligible media, where available.', 'engagement', 'integer',
   'shares', 'sum', 1, 1, '1', 1, datetime('now')),
  ('met_ig_saves', 'plat_instagram', 'saves', 'Saves',
   'Saves reported for eligible media, where available.', 'engagement', 'integer',
   'saves', 'sum', 1, 1, '1', 1, datetime('now')),

  -- TikTok user/profile statistics
  ('met_tt_follower_count', 'plat_tiktok', 'follower_count', 'Follower Count',
   'Current follower count returned by the authorized user profile endpoint.', 'audience', 'integer',
   'accounts', 'latest_snapshot', 1, 1, '1', 1, datetime('now')),
  ('met_tt_following_count', 'plat_tiktok', 'following_count', 'Following Count',
   'Current number of accounts followed, where the authorized endpoint provides it.', 'audience', 'integer',
   'accounts', 'latest_snapshot', 1, 1, '1', 1, datetime('now')),
  ('met_tt_likes_count', 'plat_tiktok', 'likes_count', 'Likes Count',
   'Total likes count returned by the authorized user profile endpoint.', 'engagement', 'integer',
   'likes', 'latest_snapshot', 1, 1, '1', 1, datetime('now')),
  ('met_tt_video_count', 'plat_tiktok', 'video_count', 'Video Count',
   'Total public video count returned by the authorized user profile endpoint.', 'content', 'integer',
   'videos', 'latest_snapshot', 1, 1, '1', 1, datetime('now'));

-- 3. PERMISSION / SCOPE CATALOGUE
INSERT OR IGNORE INTO permission_catalog
  (id, platform_id, permission_code, description, access_level, is_required)
VALUES
  ('perm_yt_analytics_readonly', 'plat_youtube',
   'https://www.googleapis.com/auth/yt-analytics.readonly',
   'Read-only access to YouTube Analytics reports, subject to Google project and channel authorization.',
   'oauth_scope', 1),
  ('perm_yt_analytics_monetary_readonly', 'plat_youtube',
   'https://www.googleapis.com/auth/yt-analytics-monetary.readonly',
   'Read-only access to eligible YouTube Analytics monetary reports, subject to eligibility.',
   'oauth_scope', 0),
  ('perm_fb_pages_show_list', 'plat_facebook', 'pages_show_list',
   'Allows an app to access the list of Pages managed by the person, subject to Meta review and access level.',
   'standard_or_advanced', 1),
  ('perm_fb_pages_read_engagement', 'plat_facebook', 'pages_read_engagement',
   'Allows access to Page content and engagement data where permitted by Meta.', 
   'standard_or_advanced', 1),
  ('perm_fb_read_insights', 'plat_facebook', 'read_insights',
   'Allows access to eligible Page and app insights where permitted by Meta.',
   'standard_or_advanced', 1),
  ('perm_ig_basic', 'plat_instagram', 'instagram_basic',
   'Basic Instagram account information for eligible professional-account integrations.',
   'standard_or_advanced', 1),
  ('perm_ig_manage_insights', 'plat_instagram', 'instagram_manage_insights',
   'Access to eligible Instagram professional-account insights, subject to Meta requirements.',
   'standard_or_advanced', 1),
  ('perm_tt_user_info_basic', 'plat_tiktok', 'user.info.basic',
   'Basic authorized-user profile information, subject to TikTok app review and scope approval.',
   'oauth_scope', 1),
  ('perm_tt_user_info_profile', 'plat_tiktok', 'user.info.profile',
   'Additional authorized-user profile fields, subject to TikTok app review and scope approval.',
   'oauth_scope', 0),
  ('perm_tt_user_info_stats', 'plat_tiktok', 'user.info.stats',
   'Authorized-user statistics, subject to TikTok app review and scope approval.',
   'oauth_scope', 1),
  ('perm_tt_video_list', 'plat_tiktok', 'video.list',
   'List eligible public videos for the authorized user, subject to TikTok app review and scope approval.',
   'oauth_scope', 0);
