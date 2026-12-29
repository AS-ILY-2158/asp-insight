
/* ============================================================
   ASP INSIGHT
   Core Application Configuration
   File: js/config.js
   Version: 1.0.0
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   1. APPLICATION IDENTITY
------------------------------------------------------------ */

window.ASP_CONFIG = Object.freeze({

  APP: Object.freeze({
    NAME: 'ASP INSIGHT',
    FULL_NAME: 'ASP INSIGHT — Research, Analysis & Intelligence',
    VERSION: '1.0.0',
    ORGANIZATION: 'ASP GROUP',
    DEVELOPER: 'ABDULLAH SHAH PARACHA',
    TAGLINE: 'THE WORLD MAY END, BUT KNOWLEDGE NEVER ENDS.',
    ENVIRONMENT: 'production',
    DEFAULT_LANGUAGE: 'en',
    DEFAULT_THEME: 'dark'
  }),

/* ------------------------------------------------------------
   2. API CONFIGURATION
------------------------------------------------------------ */

  API: Object.freeze({
    BASE_URL: 'https://asp-insight.abdullahshahparacha.workers.dev',
    PREFIX: '/api',
    HEALTH: '/health',
    REQUEST_TIMEOUT: 30000,
    RETRY_ATTEMPTS: 2,
    RETRY_DELAY: 1000,
    CREDENTIALS: 'same-origin'
  }),

/* ------------------------------------------------------------
   3. DATABASE CONFIGURATION
------------------------------------------------------------ */

  DATABASE: Object.freeze({
    NAME: 'aspinsight',
    TYPE: 'D1',
    EXPECTED_BINDING: 'DB',
    REQUIRE_HEALTH_CHECK: true
  }),

/* ------------------------------------------------------------
   4. SUPPORTED PLATFORMS
------------------------------------------------------------ */

  PLATFORMS: Object.freeze({

    FACEBOOK: Object.freeze({
      ID: 'facebook',
      NAME: 'Facebook',
      COLOR: '#1877F2',
      CONTENT_TYPES: [
        'post',
        'image',
        'video',
        'reel',
        'story',
        'live'
      ],
      ACTIVE: true
    }),

    INSTAGRAM: Object.freeze({
      ID: 'instagram',
      NAME: 'Instagram',
      COLOR: '#E4405F',
      CONTENT_TYPES: [
        'post',
        'image',
        'reel',
        'story',
        'carousel',
        'live'
      ],
      ACTIVE: true
    }),

    YOUTUBE: Object.freeze({
      ID: 'youtube',
      NAME: 'YouTube',
      COLOR: '#FF0033',
      CONTENT_TYPES: [
        'video',
        'short',
        'live'
      ],
      ACTIVE: true
    }),

    TIKTOK: Object.freeze({
      ID: 'tiktok',
      NAME: 'TikTok',
      COLOR: '#25F4EE',
      CONTENT_TYPES: [
        'video',
        'live'
      ],
      ACTIVE: true
    })

  }),

/* ------------------------------------------------------------
   5. DATE RANGE OPTIONS
------------------------------------------------------------ */

  DATE_RANGES: Object.freeze([

    { ID: '7d', LABEL: 'Last 7 Days', DAYS: 7 },
    { ID: '30d', LABEL: 'Last 30 Days', DAYS: 30 },
    { ID: '90d', LABEL: 'Last 90 Days', DAYS: 90 },
    { ID: 'this-month', LABEL: 'This Month', TYPE: 'calendar-month' },
    { ID: 'last-month', LABEL: 'Last Month', TYPE: 'previous-month' },
    { ID: 'this-year', LABEL: 'This Year', TYPE: 'calendar-year' },
    { ID: 'custom', LABEL: 'Custom Range', TYPE: 'custom' }

  ]),

/* ------------------------------------------------------------
   6. CONTENT TYPES
------------------------------------------------------------ */

  CONTENT_TYPES: Object.freeze([

    { ID: 'video', LABEL: 'Videos' },
    { ID: 'short', LABEL: 'Shorts' },
    { ID: 'reel', LABEL: 'Reels' },
    { ID: 'story', LABEL: 'Stories' },
    { ID: 'image', LABEL: 'Images' },
    { ID: 'live', LABEL: 'Live' },
    { ID: 'carousel', LABEL: 'Carousels' },
    { ID: 'post', LABEL: 'Posts' }

  ]),

/* ------------------------------------------------------------
   7. ROUTES
------------------------------------------------------------ */

  ROUTES: Object.freeze([

    {
      ID: 'overview',
      TITLE: 'Executive Overview',
      DESCRIPTION: 'A consolidated view of your social media performance and intelligence.',
      GROUP: 'Overview'
    },

    {
      ID: 'cross-platform',
      TITLE: 'Cross-Platform Analytics',
      DESCRIPTION: 'Compare performance across all connected platforms.',
      GROUP: 'Overview'
    },

    {
      ID: 'performance',
      TITLE: 'Performance Center',
      DESCRIPTION: 'Analyze platform and content performance.',
      GROUP: 'Overview'
    },

    {
      ID: 'insights',
      TITLE: 'Intelligence Insights',
      DESCRIPTION: 'Explore evidence-based performance insights.',
      GROUP: 'Overview'
    },

    {
      ID: 'facebook',
      TITLE: 'Facebook',
      DESCRIPTION: 'Facebook account and performance intelligence.',
      GROUP: 'Platforms'
    },

    {
      ID: 'instagram',
      TITLE: 'Instagram',
      DESCRIPTION: 'Instagram account and performance intelligence.',
      GROUP: 'Platforms'
    },

    {
      ID: 'youtube',
      TITLE: 'YouTube',
      DESCRIPTION: 'YouTube channel and performance intelligence.',
      GROUP: 'Platforms'
    },

    {
      ID: 'tiktok',
      TITLE: 'TikTok',
      DESCRIPTION: 'TikTok account and performance intelligence.',
      GROUP: 'Platforms'
    },

    {
      ID: 'content-library',
      TITLE: 'Content Library',
      DESCRIPTION: 'Manage and explore published content.',
      GROUP: 'Content Intelligence'
    },

    {
      ID: 'content-performance',
      TITLE: 'Content Performance',
      DESCRIPTION: 'Evaluate individual content performance.',
      GROUP: 'Content Intelligence'
    },

    {
      ID: 'content-comparison',
      TITLE: 'Content Comparison',
      DESCRIPTION: 'Compare content across different periods and platforms.',
      GROUP: 'Content Intelligence'
    },

    {
      ID: 'content-calendar',
      TITLE: 'Publishing Calendar',
      DESCRIPTION: 'Review publishing activity and content schedules.',
      GROUP: 'Content Intelligence'
    },

    {
      ID: 'topics',
      TITLE: 'Topics & Categories',
      DESCRIPTION: 'Analyze content topics and categories.',
      GROUP: 'Content Intelligence'
    },

    {
      ID: 'audience-overview',
      TITLE: 'Audience Overview',
      DESCRIPTION: 'Understand your overall audience.',
      GROUP: 'Audience Intelligence'
    },

    {
      ID: 'demographics',
      TITLE: 'Demographics',
      DESCRIPTION: 'Explore available audience demographic data.',
      GROUP: 'Audience Intelligence'
    },

    {
      ID: 'geography',
      TITLE: 'Geographic Analysis',
      DESCRIPTION: 'Analyze audience geographic distribution.',
      GROUP: 'Audience Intelligence'
    },

    {
      ID: 'audience-activity',
      TITLE: 'Audience Activity',
      DESCRIPTION: 'Explore audience activity patterns.',
      GROUP: 'Audience Intelligence'
    },

    {
      ID: 'posting-intelligence',
      TITLE: 'Posting Intelligence',
      DESCRIPTION: 'Analyze publishing patterns and timing.',
      GROUP: 'Strategy & Research'
    },

    {
      ID: 'trend-analysis',
      TITLE: 'Trend Analysis',
      DESCRIPTION: 'Identify measurable content and performance trends.',
      GROUP: 'Strategy & Research'
    },

    {
      ID: 'growth-analysis',
      TITLE: 'Growth Analysis',
      DESCRIPTION: 'Evaluate audience and account growth.',
      GROUP: 'Strategy & Research'
    },

    {
      ID: 'recommendations',
      TITLE: 'Recommendations',
      DESCRIPTION: 'Review data-supported strategic recommendations.',
      GROUP: 'Strategy & Research'
    },

    {
      ID: 'experiments',
      TITLE: 'Experiments',
      DESCRIPTION: 'Manage and evaluate performance experiments.',
      GROUP: 'Strategy & Research'
    },

    {
      ID: 'reports',
      TITLE: 'Reports Center',
      DESCRIPTION: 'Generate and manage analytical reports.',
      GROUP: 'Reporting & Data'
    },

    {
      ID: 'data-import',
      TITLE: 'Data Import',
      DESCRIPTION: 'Import historical analytics data.',
      GROUP: 'Reporting & Data'
    },

    {
      ID: 'data-export',
      TITLE: 'Data Export',
      DESCRIPTION: 'Export available platform and analytics data.',
      GROUP: 'Reporting & Data'
    },

    {
      ID: 'data-quality',
      TITLE: 'Data Quality',
      DESCRIPTION: 'Monitor data completeness and reliability.',
      GROUP: 'Reporting & Data'
    },

    {
      ID: 'backup',
      TITLE: 'Backup & Recovery',
      DESCRIPTION: 'Manage backup and recovery operations.',
      GROUP: 'Reporting & Data'
    },

    {
      ID: 'connections',
      TITLE: 'Account Connections',
      DESCRIPTION: 'Manage supported social platform connections.',
      GROUP: 'System Management'
    },

    {
      ID: 'notifications',
      TITLE: 'Notifications & Alerts',
      DESCRIPTION: 'Review workspace notifications and alerts.',
      GROUP: 'System Management'
    },

    {
      ID: 'system-health',
      TITLE: 'System Health',
      DESCRIPTION: 'Monitor application and database health.',
      GROUP: 'System Management'
    },

    {
      ID: 'activity-logs',
      TITLE: 'Activity Logs',
      DESCRIPTION: 'Review recorded system activity.',
      GROUP: 'System Management'
    },

    {
      ID: 'security',
      TITLE: 'Security Center',
      DESCRIPTION: 'Review application security settings.',
      GROUP: 'System Management'
    },

    {
      ID: 'users',
      TITLE: 'Users & Permissions',
      DESCRIPTION: 'Manage users and access permissions.',
      GROUP: 'System Management'
    },

    {
      ID: 'settings',
      TITLE: 'Settings',
      DESCRIPTION: 'Configure application preferences.',
      GROUP: 'System Management'
    }

  ]),

/* ------------------------------------------------------------
   8. APPLICATION DEFAULTS
------------------------------------------------------------ */

  DEFAULTS: Object.freeze({

    ROUTE: 'overview',
    PLATFORM: 'all',
    ACCOUNT: 'all',
    CONTENT_TYPE: 'all',
    DATE_RANGE: '30d',
    THEME: 'dark',
    PAGE_SIZE: 25,
    MAX_PAGE_SIZE: 100

  }),

/* ------------------------------------------------------------
   9. STORAGE KEYS
------------------------------------------------------------ */

  STORAGE: Object.freeze({

    THEME: 'asp_insight_theme',
    LAST_ROUTE: 'asp_insight_last_route',
    FILTERS: 'asp_insight_filters',
    SIDEBAR: 'asp_insight_sidebar',
    LANGUAGE: 'asp_insight_language'

  }),

/* ------------------------------------------------------------
   10. UI CONFIGURATION
------------------------------------------------------------ */

  UI: Object.freeze({

    MOBILE_BREAKPOINT: 768,
    TABLET_BREAKPOINT: 1024,
    DESKTOP_BREAKPOINT: 1280,

    TOAST_DURATION: 4000,
    ANIMATION_DURATION: 300,

    SEARCH_MIN_LENGTH: 1,
    SEARCH_DEBOUNCE: 250,

    MODAL_CLOSE_ON_ESCAPE: true,
    SIDEBAR_CLOSE_ON_OUTSIDE_CLICK: true

  }),

/* ------------------------------------------------------------
   11. SYSTEM STATUS DEFINITIONS
------------------------------------------------------------ */

  STATUS: Object.freeze({

    CONNECTED: 'connected',
    DISCONNECTED: 'disconnected',
    PENDING: 'pending',
    ERROR: 'error',
    LOADING: 'loading',
    AVAILABLE: 'available',
    UNAVAILABLE: 'unavailable',
    VERIFIED: 'verified',
    PARTIAL: 'partial'

  }),

/* ------------------------------------------------------------
   12. SECURITY DEFAULTS
------------------------------------------------------------ */

  SECURITY: Object.freeze({

    REQUIRE_HTTPS: true,
    ALLOW_UNVERIFIED_DATA: false,
    EXPOSE_SERVER_SECRETS: false,
    STORE_ACCESS_TOKENS_IN_BROWSER: false

  }),

/* ------------------------------------------------------------
   13. FEATURE FLAGS
------------------------------------------------------------ */

  FEATURES: Object.freeze({

    GLOBAL_SEARCH: true,
    THEME_SWITCHING: true,
    RESPONSIVE_NAVIGATION: true,
    DATA_EXPORT: true,
    DATA_IMPORT: true,
    NOTIFICATIONS: true,
    ANALYTICS_DASHBOARD: true,
    PLATFORM_CONNECTIONS: true,
    DEMO_ANALYTICS: false

  })

});

/* ------------------------------------------------------------
   14. CONFIGURATION HELPERS
------------------------------------------------------------ */

window.ASP_UTILS = Object.freeze({

  getPlatform(platformId) {

    if (!platformId) return null;

    return Object.values(window.ASP_CONFIG.PLATFORMS)
      .find(platform => platform.ID === platformId) || null;

  },

  getRoute(routeId) {

    return window.ASP_CONFIG.ROUTES
      .find(route => route.ID === routeId) || null;

  },

  getRouteTitle(routeId) {

    const route = this.getRoute(routeId);

    return route ? route.TITLE : 'Executive Overview';

  },

  getApiUrl(endpoint = '') {

    const config = window.ASP_CONFIG.API;

    const base = config.BASE_URL.replace(/\/+$/, '');
    const prefix = config.PREFIX.replace(/\/+$/, '');
    const path = String(endpoint).replace(/^\/+/, '');

    return path
      ? `${base}${prefix}/${path}`
      : `${base}${prefix}`;

  },

  getCurrentDate() {

    return new Date().toISOString().split('T')[0];

  },

  formatNumber(value) {

    const number = Number(value);

    if (!Number.isFinite(number)) return '—';

    return new Intl.NumberFormat('en-US').format(number);

  },

  isValidRoute(routeId) {

    return window.ASP_CONFIG.ROUTES
      .some(route => route.ID === routeId);

  }

});

/* ------------------------------------------------------------
   15. INITIALIZATION CHECK
------------------------------------------------------------ */

console.info(
  `[${window.ASP_CONFIG.APP.NAME}] Configuration loaded successfully.`,
  {
    version: window.ASP_CONFIG.APP.VERSION,
    environment: window.ASP_CONFIG.APP.ENVIRONMENT,
    platforms: Object.keys(window.ASP_CONFIG.PLATFORMS).length,
    routes: window.ASP_CONFIG.ROUTES.length
  }
);
