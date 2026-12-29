/* =========================================================
   ASP INSIGHT — APPLICATION CONFIGURATION
   File: js/config.js
   Version: 1.0.0
========================================================= */

"use strict";

/* ---------------------------------------------------------
   1. APPLICATION INFORMATION
--------------------------------------------------------- */

const APP_CONFIG = Object.freeze({
    name: "ASP INSIGHT",
    fullName: "ASP Social Media Intelligence",
    version: "1.0.0",
    owner: "ASP Group of Businesses",
    developer: "Abdullah Shah Paracha",
    tagline: "Social Media Intelligence & Analytics",

    environment: "production",

    timezone: "Asia/Karachi",
    locale: "en-PK",
    currency: "PKR",

    dateFormat: "DD MMM YYYY",
    timeFormat: "12h"
});


/* ---------------------------------------------------------
   2. API CONFIGURATION
--------------------------------------------------------- */

const API_CONFIG = Object.freeze({

    baseURL:
        "https://asp-insight.abdullahshahparacha.workers.dev",

    prefix: "/api",

    timeout: 30000,

    retryAttempts: 2,

    retryDelay: 1500,

    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
    },

    endpoints: {
        health: "/health",
        dashboard: "/dashboard",

        platforms: "/platforms",
        accounts: "/accounts",

        content: "/content",
        publications: "/publications",

        analytics: "/analytics",
        metrics: "/metrics",
        audience: "/audience",

        reports: "/reports",
        imports: "/imports",
        exports: "/exports",

        alerts: "/alerts",
        notifications: "/notifications",

        settings: "/settings",
        users: "/users",
        roles: "/roles",

        auditLogs: "/audit-logs",
        systemHealth: "/system/health"
    }
});


/* ---------------------------------------------------------
   3. SOCIAL MEDIA PLATFORMS
--------------------------------------------------------- */

const PLATFORM_CONFIG = Object.freeze({

    facebook: {
        id: "facebook",
        name: "Facebook",
        shortName: "FB",
        color: "#1877F2",
        enabled: true,
        contentTypes: [
            "Posts",
            "Reels",
            "Stories",
            "Videos",
            "Live",
            "Images",
            "Carousels"
        ]
    },

    instagram: {
        id: "instagram",
        name: "Instagram",
        shortName: "IG",
        color: "#E1306C",
        enabled: true,
        contentTypes: [
            "Posts",
            "Reels",
            "Stories",
            "Videos",
            "Images",
            "Carousels",
            "Live"
        ]
    },

    youtube: {
        id: "youtube",
        name: "YouTube",
        shortName: "YT",
        color: "#FF0033",
        enabled: true,
        contentTypes: [
            "Videos",
            "Shorts",
            "Live",
            "Community Posts"
        ]
    },

    tiktok: {
        id: "tiktok",
        name: "TikTok",
        shortName: "TT",
        color: "#111111",
        enabled: true,
        contentTypes: [
            "Videos",
            "Stories",
            "Live",
            "Photo Posts"
        ]
    }
});


/* ---------------------------------------------------------
   4. NAVIGATION CONFIGURATION
--------------------------------------------------------- */

const NAVIGATION_CONFIG = Object.freeze({

    main: [
        {
            id: "overview",
            label: "Overview",
            icon: "layout-dashboard",
            route: "/overview"
        },
        {
            id: "cross-platform",
            label: "Cross-Platform Analytics",
            icon: "chart-no-axes-combined",
            route: "/cross-platform"
        }
    ],

    platforms: [
        {
            id: "facebook",
            label: "Facebook",
            icon: "facebook",
            route: "/facebook"
        },
        {
            id: "instagram",
            label: "Instagram",
            icon: "instagram",
            route: "/instagram"
        },
        {
            id: "youtube",
            label: "YouTube",
            icon: "youtube",
            route: "/youtube"
        },
        {
            id: "tiktok",
            label: "TikTok",
            icon: "video",
            route: "/tiktok"
        }
    ],

    intelligence: [
        {
            id: "content",
            label: "Content Library",
            icon: "library",
            route: "/content"
        },
        {
            id: "performance",
            label: "Content Performance",
            icon: "chart-line",
            route: "/performance"
        },
        {
            id: "audience",
            label: "Audience Intelligence",
            icon: "users",
            route: "/audience"
        },
        {
            id: "competitors",
            label: "Competitor Intelligence",
            icon: "target",
            route: "/competitors"
        },
        {
            id: "publishing",
            label: "Publishing Analysis",
            icon: "calendar-clock",
            route: "/publishing"
        },
        {
            id: "recommendations",
            label: "AI Recommendations",
            icon: "brain-circuit",
            route: "/recommendations"
        }
    ],

    management: [
        {
            id: "reports",
            label: "Reports",
            icon: "file-chart-column",
            route: "/reports"
        },
        {
            id: "imports",
            label: "Data Imports",
            icon: "file-up",
            route: "/imports"
        },
        {
            id: "exports",
            label: "Data Exports",
            icon: "file-down",
            route: "/exports"
        },
        {
            id: "alerts",
            label: "Alerts & Notifications",
            icon: "bell",
            route: "/alerts"
        }
    ],

    administration: [
        {
            id: "accounts",
            label: "Connected Accounts",
            icon: "link",
            route: "/accounts"
        },
        {
            id: "users",
            label: "User Management",
            icon: "user-cog",
            route: "/users"
        },
        {
            id: "permissions",
            label: "Roles & Permissions",
            icon: "shield-check",
            route: "/permissions"
        },
        {
            id: "audit",
            label: "Audit Logs",
            icon: "clipboard-list",
            route: "/audit"
        },
        {
            id: "settings",
            label: "Settings",
            icon: "settings",
            route: "/settings"
        },
        {
            id: "system",
            label: "System Health",
            icon: "activity",
            route: "/system"
        }
    ]
});


/* ---------------------------------------------------------
   5. DATE RANGE OPTIONS
--------------------------------------------------------- */

const DATE_RANGE_CONFIG = Object.freeze([

    {
        id: "today",
        label: "Today",
        days: 1
    },

    {
        id: "yesterday",
        label: "Yesterday",
        days: 1
    },

    {
        id: "7d",
        label: "Last 7 Days",
        days: 7
    },

    {
        id: "14d",
        label: "Last 14 Days",
        days: 14
    },

    {
        id: "30d",
        label: "Last 30 Days",
        days: 30
    },

    {
        id: "90d",
        label: "Last 90 Days",
        days: 90
    },

    {
        id: "this-month",
        label: "This Month",
        days: null
    },

    {
        id: "last-month",
        label: "Last Month",
        days: null
    },

    {
        id: "this-quarter",
        label: "This Quarter",
        days: null
    },

    {
        id: "this-year",
        label: "This Year",
        days: null
    },

    {
        id: "custom",
        label: "Custom Range",
        days: null
    }
]);


/* ---------------------------------------------------------
   6. METRIC CONFIGURATION
--------------------------------------------------------- */

const METRIC_CONFIG = Object.freeze({

    engagement: [
        "likes",
        "comments",
        "shares",
        "saves",
        "engagement_rate"
    ],

    reach: [
        "reach",
        "impressions",
        "unique_viewers"
    ],

    video: [
        "views",
        "watch_time",
        "average_view_duration",
        "completion_rate"
    ],

    audience: [
        "followers",
        "subscribers",
        "follower_growth",
        "audience_demographics"
    ],

    publishing: [
        "published_content",
        "posting_frequency",
        "best_posting_time"
    ]
});


/* ---------------------------------------------------------
   7. DATA AVAILABILITY STATUS
--------------------------------------------------------- */

const DATA_STATUS = Object.freeze({

    available: {
        id: "available",
        label: "Available"
    },

    noData: {
        id: "no_data",
        label: "No Data"
    },

    importRequired: {
        id: "import_required",
        label: "Import Required"
    },

    manualEntry: {
        id: "manual_entry",
        label: "Manual Entry Required"
    },

    permissionRequired: {
        id: "permission_required",
        label: "Permission Required"
    },

    notAvailable: {
        id: "not_available",
        label: "Not Available"
    },

    temporarilyFailed: {
        id: "temporarily_failed",
        label: "Temporarily Failed"
    }
});


/* ---------------------------------------------------------
   8. STORAGE CONFIGURATION
--------------------------------------------------------- */

const STORAGE_CONFIG = Object.freeze({

    prefix: "asp_insight_",

    keys: {
        theme: "asp_insight_theme",
        sidebar: "asp_insight_sidebar",
        dateRange: "asp_insight_date_range",
        filters: "asp_insight_filters",
        preferences: "asp_insight_preferences",
        dashboardLayout: "asp_insight_dashboard_layout"
    }

});


/* ---------------------------------------------------------
   9. USER INTERFACE DEFAULTS
--------------------------------------------------------- */

const UI_CONFIG = Object.freeze({

    theme: "light",

    sidebar: {
        expanded: true,
        width: 268,
        collapsedWidth: 76
    },

    topbar: {
        height: 72
    },

    pagination: {
        defaultPage: 1,
        defaultLimit: 25,
        maxLimit: 100
    },

    charts: {
        animation: true,
        showLegend: true,
        showGrid: true,
        responsive: true
    },

    notifications: {
        duration: 4500,
        position: "top-right"
    },

    loading: {
        minimumDuration: 300
    }
});


/* ---------------------------------------------------------
   10. FEATURE AVAILABILITY
--------------------------------------------------------- */

const FEATURE_CONFIG = Object.freeze({

    crossPlatformAnalytics: true,
    contentLibrary: true,
    audienceIntelligence: true,
    contentPerformance: true,
    publishingAnalysis: true,

    dataImports: true,
    dataExports: true,
    customReports: true,

    alerts: true,
    notifications: true,

    aiRecommendations: true,
    competitorIntelligence: false,

    multiUserManagement: true,
    roleBasedPermissions: true,
    auditLogs: true,

    offlineMode: false
});


/* ---------------------------------------------------------
   11. ERROR CONFIGURATION
--------------------------------------------------------- */

const ERROR_CONFIG = Object.freeze({

    messages: {
        network: "Network connection failed.",
        timeout: "The request timed out.",
        server: "Server error. Please try again.",
        unauthorized: "Authentication is required.",
        forbidden: "You do not have permission.",
        notFound: "Requested resource was not found.",
        validation: "Please check the submitted information.",
        unknown: "An unexpected error occurred."
    }

});


/* ---------------------------------------------------------
   12. GLOBAL APPLICATION CONSTANTS
--------------------------------------------------------- */

const APP_CONSTANTS = Object.freeze({

    platforms: Object.keys(PLATFORM_CONFIG),

    defaultPlatform: "facebook",

    defaultDateRange: "30d",

    defaultPageSize: 25,

    supportedImportFormats: [
        "csv",
        "xlsx",
        "json"
    ],

    supportedExportFormats: [
        "csv",
        "xlsx",
        "json",
        "pdf"
    ],

    maximumImportFileSize: 20 * 1024 * 1024,

    maximumExportRecords: 100000

});


/* ---------------------------------------------------------
   13. GLOBAL CONFIGURATION ACCESS
--------------------------------------------------------- */

window.ASP_INSIGHT = Object.freeze({

    APP: APP_CONFIG,

    API: API_CONFIG,

    PLATFORMS: PLATFORM_CONFIG,

    NAVIGATION: NAVIGATION_CONFIG,

    DATE_RANGES: DATE_RANGE_CONFIG,

    METRICS: METRIC_CONFIG,

    DATA_STATUS: DATA_STATUS,

    STORAGE: STORAGE_CONFIG,

    UI: UI_CONFIG,

    FEATURES: FEATURE_CONFIG,

    ERRORS: ERROR_CONFIG,

    CONSTANTS: APP_CONSTANTS

});


/* ---------------------------------------------------------
   CONFIGURATION INITIALIZED
--------------------------------------------------------- */

console.info(
    `${APP_CONFIG.name} v${APP_CONFIG.version} Configuration Loaded`
);
