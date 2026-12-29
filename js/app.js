
/* =========================================================
   ASP INSIGHT — MAIN APPLICATION CONTROLLER
   File: js/app.js
   Version: 1.0.0
========================================================= */

"use strict";


/* ---------------------------------------------------------
   1. MAIN APPLICATION CLASS
--------------------------------------------------------- */

class ASPInsightApp {

    constructor() {

        this.config = window.ASP_INSIGHT;

        this.api = window.ASP_API;

        this.router = window.ASP_ROUTER;

        this.components = window.ASP_COMPONENTS;

        this.charts = window.ASP_CHARTS;

        this.state = {
            initialized: false,
            loading: false,
            apiConnected: false,
            currentTheme: "light",
            currentPlatform: "all",
            dateRange: "30d",
            globalFilters: {},
            lastHealthCheck: null
        };

        this.healthCheckInterval = null;

    }


    /* -----------------------------------------------------
       2. APPLICATION INITIALIZATION
    ----------------------------------------------------- */

    async init() {

        if (this.state.initialized) {
            return;
        }

        try {

            this.state.loading = true;

            this.components.init();

            this.restorePreferences();

            this.bindGlobalEvents();

            this.registerRoutes();

            this.initializeTheme();

            await this.checkAPIConnection();

            await this.router.init();

            this.startHealthMonitoring();

            this.state.initialized = true;

            console.info(
                "ASP INSIGHT Application Initialized"
            );

        } catch (error) {

            console.error(
                "Application initialization failed:",
                error
            );

            this.components.error(
                "Application initialization failed."
            );

        } finally {

            this.state.loading = false;

        }

    }


    /* -----------------------------------------------------
       3. ROUTE REGISTRATION
    ----------------------------------------------------- */

    registerRoutes() {

        const navigation =
            this.config.NAVIGATION;

        const allGroups = [
            ...navigation.main,
            ...navigation.platforms,
            ...navigation.intelligence,
            ...navigation.management,
            ...navigation.administration
        ];

        allGroups.forEach(item => {

            this.router.register(
                item.route,
                {
                    title: item.label,
                    component: context =>
                        this.renderPage(context),
                    requiresAuth: false
                }
            );

        });

        this.router.register(
            "/404",
            {
                title: "Page Not Found",
                requiresAuth: false,
                component: () =>
                    this.renderNotFound()
            }
        );

    }


    /* -----------------------------------------------------
       4. PAGE RENDERING
    ----------------------------------------------------- */

    async renderPage(context) {

        const route = context.route;

        const pageContainer = document.querySelector(
            "#page-content"
        );

        if (!pageContainer) {
            console.error(
                "Page container #page-content not found."
            );
            return;
        }

        pageContainer.classList.add("page-loading");

        try {

            if (route.path === "/overview") {

                await this.renderDashboard(pageContainer);

            } else if (
                route.path === "/cross-platform"
            ) {

                this.renderComingSoon(
                    pageContainer,
                    "Cross-Platform Analytics"
                );

            } else {

                this.renderComingSoon(
                    pageContainer,
                    route.title
                );

            }

        } finally {

            pageContainer.classList.remove("page-loading");

        }

    }


    /* -----------------------------------------------------
       5. DASHBOARD RENDERING
    ----------------------------------------------------- */

    async renderDashboard(container) {

        container.replaceChildren();

        const heading = document.createElement("div");

        heading.className = "page-heading";

        const title = document.createElement("h1");

        title.textContent = "Overview";

        const subtitle = document.createElement("p");

        subtitle.textContent =
            "Your social media intelligence at a glance.";

        heading.append(
            title,
            subtitle
        );

        container.appendChild(heading);

        const dashboard = document.createElement("div");

        dashboard.className = "dashboard-content";

        const status = document.createElement("div");

        status.className = "dashboard-status";

        status.textContent = this.state.apiConnected
            ? "API Connected"
            : "API Connection Unavailable";

        dashboard.appendChild(status);

        const empty = this.components.emptyState({
            icon: "◇",
            title: "Analytics Data Not Available",
            description:
                "Connect a social media account or import historical analytics data to populate your dashboard."
        });

        dashboard.appendChild(empty);

        container.appendChild(dashboard);

        if (this.state.apiConnected) {

            try {

                const response =
                    await this.api.getDashboard({
                        range: this.state.dateRange
                    });

                if (
                    response.success &&
                    response.data
                ) {

                    this.emit(
                        "dashboard-data",
                        response.data
                    );

                }

            } catch (error) {

                console.error(
                    "Dashboard data request failed:",
                    error
                );

            }

        }

    }


    /* -----------------------------------------------------
       6. NOT FOUND PAGE
    ----------------------------------------------------- */

    renderNotFound() {

        const container = document.querySelector(
            "#page-content"
        );

        if (!container) {
            return;
        }

        container.replaceChildren();

        container.appendChild(
            this.components.emptyState({
                icon: "404",
                title: "Page Not Found",
                description:
                    "The requested page does not exist.",
                action: {
                    label: "Return to Overview",
                    onClick: () => {
                        this.router.navigate("/overview");
                    }
                }
            })
        );

    }


    /* -----------------------------------------------------
       7. COMING SOON PAGE
    ----------------------------------------------------- */

    renderComingSoon(container, title) {

        container.replaceChildren();

        const heading = document.createElement("div");

        heading.className = "page-heading";

        const pageTitle = document.createElement("h1");

        pageTitle.textContent = title;

        heading.appendChild(pageTitle);

        container.appendChild(heading);

        container.appendChild(
            this.components.emptyState({
                icon: "◇",
                title: "Module Initialization Pending",
                description:
                    "This module is registered. Its interface and data workflows will be implemented in the next development stages."
            })
        );

    }


    /* -----------------------------------------------------
       8. GLOBAL EVENT SYSTEM
    ----------------------------------------------------- */

    bindGlobalEvents() {

        this.router.on(
            "route-change",
            ({ current }) => {

                this.emit(
                    "navigation",
                    current
                );

            }
        );

        this.router.on(
            "access-denied",
            () => {

                this.components.warning(
                    "You do not have access to this page."
                );

            }
        );

        window.addEventListener(
            "online",
            () => {

                this.components.success(
                    "Internet connection restored."
                );

                this.checkAPIConnection();

            }
        );

        window.addEventListener(
            "offline",
            () => {

                this.components.warning(
                    "Internet connection unavailable."
                );

            }
        );

        window.addEventListener(
            "error",
            event => {

                console.error(
                    "Application error:",
                    event.error
                );

            }
        );

        window.addEventListener(
            "unhandledrejection",
            event => {

                console.error(
                    "Unhandled promise rejection:",
                    event.reason
                );

            }
        );

    }


    /* -----------------------------------------------------
       9. CUSTOM APPLICATION EVENTS
    ----------------------------------------------------- */

    emit(name, detail = {}) {

        window.dispatchEvent(
            new CustomEvent(
                `asp:${name}`,
                {
                    detail
                }
            )
        );

    }


    on(name, callback) {

        const eventName = `asp:${name}`;

        window.addEventListener(
            eventName,
            callback
        );

        return () => {

            window.removeEventListener(
                eventName,
                callback
            );

        };

    }


    /* -----------------------------------------------------
       10. API CONNECTION CHECK
    ----------------------------------------------------- */

    async checkAPIConnection() {

        try {

            const response =
                await this.api.healthCheck();

            this.state.apiConnected =
                response.success &&
                response.data?.success === true;

            this.state.lastHealthCheck =
                new Date().toISOString();

            this.emit(
                "api-status",
                {
                    connected: this.state.apiConnected,
                    checkedAt: this.state.lastHealthCheck
                }
            );

            return this.state.apiConnected;

        } catch (error) {

            this.state.apiConnected = false;

            console.error(
                "API health check failed:",
                error
            );

            return false;

        }

    }


    /* -----------------------------------------------------
       11. HEALTH MONITORING
    ----------------------------------------------------- */

    startHealthMonitoring() {

        this.stopHealthMonitoring();

        this.healthCheckInterval = setInterval(
            () => {

                this.checkAPIConnection();

            },
            60000
        );

    }


    stopHealthMonitoring() {

        if (this.healthCheckInterval) {

            clearInterval(
                this.healthCheckInterval
            );

            this.healthCheckInterval = null;

        }

    }


    /* -----------------------------------------------------
       12. THEME MANAGEMENT
    ----------------------------------------------------- */

    initializeTheme() {

        const savedTheme =
            this.state.currentTheme;

        this.setTheme(savedTheme, false);

    }


    setTheme(theme, save = true) {

        const allowedThemes = [
            "light",
            "dark"
        ];

        if (!allowedThemes.includes(theme)) {
            return;
        }

        this.state.currentTheme = theme;

        document.documentElement.setAttribute(
            "data-theme",
            theme
        );

        document.documentElement.classList.toggle(
            "dark-theme",
            theme === "dark"
        );

        if (save) {

            this.savePreference(
                this.config.STORAGE.keys.theme,
                theme
            );

        }

        this.emit(
            "theme-change",
            {
                theme
            }
        );

    }


    toggleTheme() {

        const nextTheme =
            this.state.currentTheme === "light"
                ? "dark"
                : "light";

        this.setTheme(nextTheme);

        return nextTheme;

    }


    /* -----------------------------------------------------
       13. SIDEBAR MANAGEMENT
    ----------------------------------------------------- */

    toggleSidebar() {

        const sidebar = document.querySelector(
            ".sidebar"
        );

        if (!sidebar) {
            return;
        }

        const collapsed =
            sidebar.classList.toggle("collapsed");

        document.body.classList.toggle(
            "sidebar-collapsed",
            collapsed
        );

        this.savePreference(
            this.config.STORAGE.keys.sidebar,
            collapsed
        );

    }


    restoreSidebar() {

        const collapsed = this.getPreference(
            this.config.STORAGE.keys.sidebar,
            false
        );

        const sidebar = document.querySelector(
            ".sidebar"
        );

        if (sidebar) {

            sidebar.classList.toggle(
                "collapsed",
                Boolean(collapsed)
            );

        }

    }


    /* -----------------------------------------------------
       14. GLOBAL FILTERS
    ----------------------------------------------------- */

    setFilter(name, value) {

        this.state.globalFilters[name] = value;

        this.emit(
            "filter-change",
            {
                filters: {
                    ...this.state.globalFilters
                }
            }
        );

    }


    getFilters() {

        return {
            ...this.state.globalFilters
        };

    }


    clearFilters() {

        this.state.globalFilters = {};

        this.emit(
            "filter-change",
            {
                filters: {}
            }
        );

    }


    /* -----------------------------------------------------
       15. DATE RANGE
    ----------------------------------------------------- */

    setDateRange(range) {

        const valid = this.config.DATE_RANGES.some(
            item => item.id === range
        );

        if (!valid) {
            return false;
        }

        this.state.dateRange = range;

        this.savePreference(
            this.config.STORAGE.keys.dateRange,
            range
        );

        this.emit(
            "date-range-change",
            {
                range
            }
        );

        return true;

    }


    /* -----------------------------------------------------
       16. PREFERENCE STORAGE
    ----------------------------------------------------- */

    savePreference(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

        } catch (error) {

            console.warn(
                "Preference could not be saved:",
                error
            );

        }

    }


    getPreference(key, fallback = null) {

        try {

            const value =
                localStorage.getItem(key);

            return value === null
                ? fallback
                : JSON.parse(value);

        } catch {

            return fallback;

        }

    }


    restorePreferences() {

        this.state.currentTheme =
            this.getPreference(
                this.config.STORAGE.keys.theme,
                "light"
            );

        this.state.dateRange =
            this.getPreference(
                this.config.STORAGE.keys.dateRange,
                "30d"
            );

        this.state.globalFilters =
            this.getPreference(
                this.config.STORAGE.keys.filters,
                {}
            );

    }


    /* -----------------------------------------------------
       17. APPLICATION REFRESH
    ----------------------------------------------------- */

    async refresh() {

        const route =
            this.router.getCurrentRoute();

        if (route) {

            await this.router.activate(
                route,
                {
                    refresh: true
                }
            );

        }

    }


    /* -----------------------------------------------------
       18. APPLICATION INFORMATION
    ----------------------------------------------------- */

    getStatus() {

        return {

            initialized: this.state.initialized,

            apiConnected: this.state.apiConnected,

            currentTheme: this.state.currentTheme,

            dateRange: this.state.dateRange,

            currentRoute:
                this.router.getCurrentRoute()?.path || null,

            lastHealthCheck:
                this.state.lastHealthCheck

        };

    }


    /* -----------------------------------------------------
       19. APPLICATION DESTRUCTION
    ----------------------------------------------------- */

    destroy() {

        this.stopHealthMonitoring();

        this.router.destroy();

        this.components.destroy();

        this.charts.destroyAll();

        this.state.initialized = false;

        console.info(
            "ASP INSIGHT Application Stopped"
        );

    }

}


/* ---------------------------------------------------------
   20. GLOBAL APPLICATION INSTANCE
--------------------------------------------------------- */

window.ASP_APP = new ASPInsightApp();


/* ---------------------------------------------------------
   21. START APPLICATION
--------------------------------------------------------- */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        window.ASP_APP.init();

    },
    {
        once: true
    }
);


console.info(
    "ASP INSIGHT Main Application Controller Loaded"
);

/* =========================================================
   ASP INSIGHT — MAIN APPLICATION CONTROLLER
   File: js/app.js
   Version: 1.0.0
========================================================= */

"use strict";


/* ---------------------------------------------------------
   1. MAIN APPLICATION CLASS
--------------------------------------------------------- */

class ASPInsightApp {

    constructor() {

        this.config = window.ASP_INSIGHT;

        this.api = window.ASP_API;

        this.router = window.ASP_ROUTER;

        this.components = window.ASP_COMPONENTS;

        this.charts = window.ASP_CHARTS;

        this.state = {
            initialized: false,
            loading: false,
            apiConnected: false,
            currentTheme: "light",
            currentPlatform: "all",
            dateRange: "30d",
            globalFilters: {},
            lastHealthCheck: null
        };

        this.healthCheckInterval = null;

    }


    /* -----------------------------------------------------
       2. APPLICATION INITIALIZATION
    ----------------------------------------------------- */

    async init() {

        if (this.state.initialized) {
            return;
        }

        try {

            this.state.loading = true;

            this.components.init();

            this.restorePreferences();

            this.bindGlobalEvents();

            this.registerRoutes();

            this.initializeTheme();

            await this.checkAPIConnection();

            await this.router.init();

            this.startHealthMonitoring();

            this.state.initialized = true;

            console.info(
                "ASP INSIGHT Application Initialized"
            );

        } catch (error) {

            console.error(
                "Application initialization failed:",
                error
            );

            this.components.error(
                "Application initialization failed."
            );

        } finally {

            this.state.loading = false;

        }

    }


    /* -----------------------------------------------------
       3. ROUTE REGISTRATION
    ----------------------------------------------------- */

    registerRoutes() {

        const navigation =
            this.config.NAVIGATION;

        const allGroups = [
            ...navigation.main,
            ...navigation.platforms,
            ...navigation.intelligence,
            ...navigation.management,
            ...navigation.administration
        ];

        allGroups.forEach(item => {

            this.router.register(
                item.route,
                {
                    title: item.label,
                    component: context =>
                        this.renderPage(context),
                    requiresAuth: false
                }
            );

        });

        this.router.register(
            "/404",
            {
                title: "Page Not Found",
                requiresAuth: false,
                component: () =>
                    this.renderNotFound()
            }
        );

    }


    /* -----------------------------------------------------
       4. PAGE RENDERING
    ----------------------------------------------------- */

    async renderPage(context) {

        const route = context.route;

        const pageContainer = document.querySelector(
            "#page-content"
        );

        if (!pageContainer) {
            console.error(
                "Page container #page-content not found."
            );
            return;
        }

        pageContainer.classList.add("page-loading");

        try {

            if (route.path === "/overview") {

                await this.renderDashboard(pageContainer);

            } else if (
                route.path === "/cross-platform"
            ) {

                this.renderComingSoon(
                    pageContainer,
                    "Cross-Platform Analytics"
                );

            } else {

                this.renderComingSoon(
                    pageContainer,
                    route.title
                );

            }

        } finally {

            pageContainer.classList.remove("page-loading");

        }

    }


    /* -----------------------------------------------------
       5. DASHBOARD RENDERING
    ----------------------------------------------------- */

    async renderDashboard(container) {

        container.replaceChildren();

        const heading = document.createElement("div");

        heading.className = "page-heading";

        const title = document.createElement("h1");

        title.textContent = "Overview";

        const subtitle = document.createElement("p");

        subtitle.textContent =
            "Your social media intelligence at a glance.";

        heading.append(
            title,
            subtitle
        );

        container.appendChild(heading);

        const dashboard = document.createElement("div");

        dashboard.className = "dashboard-content";

        const status = document.createElement("div");

        status.className = "dashboard-status";

        status.textContent = this.state.apiConnected
            ? "API Connected"
            : "API Connection Unavailable";

        dashboard.appendChild(status);

        const empty = this.components.emptyState({
            icon: "◇",
            title: "Analytics Data Not Available",
            description:
                "Connect a social media account or import historical analytics data to populate your dashboard."
        });

        dashboard.appendChild(empty);

        container.appendChild(dashboard);

        if (this.state.apiConnected) {

            try {

                const response =
                    await this.api.getDashboard({
                        range: this.state.dateRange
                    });

                if (
                    response.success &&
                    response.data
                ) {

                    this.emit(
                        "dashboard-data",
                        response.data
                    );

                }

            } catch (error) {

                console.error(
                    "Dashboard data request failed:",
                    error
                );

            }

        }

    }


    /* -----------------------------------------------------
       6. NOT FOUND PAGE
    ----------------------------------------------------- */

    renderNotFound() {

        const container = document.querySelector(
            "#page-content"
        );

        if (!container) {
            return;
        }

        container.replaceChildren();

        container.appendChild(
            this.components.emptyState({
                icon: "404",
                title: "Page Not Found",
                description:
                    "The requested page does not exist.",
                action: {
                    label: "Return to Overview",
                    onClick: () => {
                        this.router.navigate("/overview");
                    }
                }
            })
        );

    }


    /* -----------------------------------------------------
       7. COMING SOON PAGE
    ----------------------------------------------------- */

    renderComingSoon(container, title) {

        container.replaceChildren();

        const heading = document.createElement("div");

        heading.className = "page-heading";

        const pageTitle = document.createElement("h1");

        pageTitle.textContent = title;

        heading.appendChild(pageTitle);

        container.appendChild(heading);

        container.appendChild(
            this.components.emptyState({
                icon: "◇",
                title: "Module Initialization Pending",
                description:
                    "This module is registered. Its interface and data workflows will be implemented in the next development stages."
            })
        );

    }


    /* -----------------------------------------------------
       8. GLOBAL EVENT SYSTEM
    ----------------------------------------------------- */

    bindGlobalEvents() {

        this.router.on(
            "route-change",
            ({ current }) => {

                this.emit(
                    "navigation",
                    current
                );

            }
        );

        this.router.on(
            "access-denied",
            () => {

                this.components.warning(
                    "You do not have access to this page."
                );

            }
        );

        window.addEventListener(
            "online",
            () => {

                this.components.success(
                    "Internet connection restored."
                );

                this.checkAPIConnection();

            }
        );

        window.addEventListener(
            "offline",
            () => {

                this.components.warning(
                    "Internet connection unavailable."
                );

            }
        );

        window.addEventListener(
            "error",
            event => {

                console.error(
                    "Application error:",
                    event.error
                );

            }
        );

        window.addEventListener(
            "unhandledrejection",
            event => {

                console.error(
                    "Unhandled promise rejection:",
                    event.reason
                );

            }
        );

    }


    /* -----------------------------------------------------
       9. CUSTOM APPLICATION EVENTS
    ----------------------------------------------------- */

    emit(name, detail = {}) {

        window.dispatchEvent(
            new CustomEvent(
                `asp:${name}`,
                {
                    detail
                }
            )
        );

    }


    on(name, callback) {

        const eventName = `asp:${name}`;

        window.addEventListener(
            eventName,
            callback
        );

        return () => {

            window.removeEventListener(
                eventName,
                callback
            );

        };

    }


    /* -----------------------------------------------------
       10. API CONNECTION CHECK
    ----------------------------------------------------- */

    async checkAPIConnection() {

        try {

            const response =
                await this.api.healthCheck();

            this.state.apiConnected =
                response.success &&
                response.data?.success === true;

            this.state.lastHealthCheck =
                new Date().toISOString();

            this.emit(
                "api-status",
                {
                    connected: this.state.apiConnected,
                    checkedAt: this.state.lastHealthCheck
                }
            );

            return this.state.apiConnected;

        } catch (error) {

            this.state.apiConnected = false;

            console.error(
                "API health check failed:",
                error
            );

            return false;

        }

    }


    /* -----------------------------------------------------
       11. HEALTH MONITORING
    ----------------------------------------------------- */

    startHealthMonitoring() {

        this.stopHealthMonitoring();

        this.healthCheckInterval = setInterval(
            () => {

                this.checkAPIConnection();

            },
            60000
        );

    }


    stopHealthMonitoring() {

        if (this.healthCheckInterval) {

            clearInterval(
                this.healthCheckInterval
            );

            this.healthCheckInterval = null;

        }

    }


    /* -----------------------------------------------------
       12. THEME MANAGEMENT
    ----------------------------------------------------- */

    initializeTheme() {

        const savedTheme =
            this.state.currentTheme;

        this.setTheme(savedTheme, false);

    }


    setTheme(theme, save = true) {

        const allowedThemes = [
            "light",
            "dark"
        ];

        if (!allowedThemes.includes(theme)) {
            return;
        }

        this.state.currentTheme = theme;

        document.documentElement.setAttribute(
            "data-theme",
            theme
        );

        document.documentElement.classList.toggle(
            "dark-theme",
            theme === "dark"
        );

        if (save) {

            this.savePreference(
                this.config.STORAGE.keys.theme,
                theme
            );

        }

        this.emit(
            "theme-change",
            {
                theme
            }
        );

    }


    toggleTheme() {

        const nextTheme =
            this.state.currentTheme === "light"
                ? "dark"
                : "light";

        this.setTheme(nextTheme);

        return nextTheme;

    }


    /* -----------------------------------------------------
       13. SIDEBAR MANAGEMENT
    ----------------------------------------------------- */

    toggleSidebar() {

        const sidebar = document.querySelector(
            ".sidebar"
        );

        if (!sidebar) {
            return;
        }

        const collapsed =
            sidebar.classList.toggle("collapsed");

        document.body.classList.toggle(
            "sidebar-collapsed",
            collapsed
        );

        this.savePreference(
            this.config.STORAGE.keys.sidebar,
            collapsed
        );

    }


    restoreSidebar() {

        const collapsed = this.getPreference(
            this.config.STORAGE.keys.sidebar,
            false
        );

        const sidebar = document.querySelector(
            ".sidebar"
        );

        if (sidebar) {

            sidebar.classList.toggle(
                "collapsed",
                Boolean(collapsed)
            );

        }

    }


    /* -----------------------------------------------------
       14. GLOBAL FILTERS
    ----------------------------------------------------- */

    setFilter(name, value) {

        this.state.globalFilters[name] = value;

        this.emit(
            "filter-change",
            {
                filters: {
                    ...this.state.globalFilters
                }
            }
        );

    }


    getFilters() {

        return {
            ...this.state.globalFilters
        };

    }


    clearFilters() {

        this.state.globalFilters = {};

        this.emit(
            "filter-change",
            {
                filters: {}
            }
        );

    }


    /* -----------------------------------------------------
       15. DATE RANGE
    ----------------------------------------------------- */

    setDateRange(range) {

        const valid = this.config.DATE_RANGES.some(
            item => item.id === range
        );

        if (!valid) {
            return false;
        }

        this.state.dateRange = range;

        this.savePreference(
            this.config.STORAGE.keys.dateRange,
            range
        );

        this.emit(
            "date-range-change",
            {
                range
            }
        );

        return true;

    }


    /* -----------------------------------------------------
       16. PREFERENCE STORAGE
    ----------------------------------------------------- */

    savePreference(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

        } catch (error) {

            console.warn(
                "Preference could not be saved:",
                error
            );

        }

    }


    getPreference(key, fallback = null) {

        try {

            const value =
                localStorage.getItem(key);

            return value === null
                ? fallback
                : JSON.parse(value);

        } catch {

            return fallback;

        }

    }


    restorePreferences() {

        this.state.currentTheme =
            this.getPreference(
                this.config.STORAGE.keys.theme,
                "light"
            );

        this.state.dateRange =
            this.getPreference(
                this.config.STORAGE.keys.dateRange,
                "30d"
            );

        this.state.globalFilters =
            this.getPreference(
                this.config.STORAGE.keys.filters,
                {}
            );

    }


    /* -----------------------------------------------------
       17. APPLICATION REFRESH
    ----------------------------------------------------- */

    async refresh() {

        const route =
            this.router.getCurrentRoute();

        if (route) {

            await this.router.activate(
                route,
                {
                    refresh: true
                }
            );

        }

    }


    /* -----------------------------------------------------
       18. APPLICATION INFORMATION
    ----------------------------------------------------- */

    getStatus() {

        return {

            initialized: this.state.initialized,

            apiConnected: this.state.apiConnected,

            currentTheme: this.state.currentTheme,

            dateRange: this.state.dateRange,

            currentRoute:
                this.router.getCurrentRoute()?.path || null,

            lastHealthCheck:
                this.state.lastHealthCheck

        };

    }


    /* -----------------------------------------------------
       19. APPLICATION DESTRUCTION
    ----------------------------------------------------- */

    destroy() {

        this.stopHealthMonitoring();

        this.router.destroy();

        this.components.destroy();

        this.charts.destroyAll();

        this.state.initialized = false;

        console.info(
            "ASP INSIGHT Application Stopped"
        );

    }

}


/* ---------------------------------------------------------
   20. GLOBAL APPLICATION INSTANCE
--------------------------------------------------------- */

window.ASP_APP = new ASPInsightApp();


/* ---------------------------------------------------------
   21. START APPLICATION
--------------------------------------------------------- */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        window.ASP_APP.init();

    },
    {
        once: true
    }
);


console.info(
    "ASP INSIGHT Main Application Controller Loaded"
);
