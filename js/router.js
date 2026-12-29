/* =========================================================
   ASP INSIGHT — APPLICATION ROUTER
   File: js/router.js
   Version: 1.0.0
========================================================= */

"use strict";


/* ---------------------------------------------------------
   1. ROUTER CLASS
--------------------------------------------------------- */

class ASPRouter {

    constructor() {

        this.routes = new Map();

        this.currentRoute = null;

        this.previousRoute = null;

        this.listeners = new Set();

        this.initialized = false;

        this.basePath = "";

        this.defaultRoute = "/overview";

        this.notFoundRoute = "/404";

    }


    /* -----------------------------------------------------
       2. ROUTE REGISTRATION
    ----------------------------------------------------- */

    register(path, configuration = {}) {

        const normalizedPath =
            this.normalizePath(path);

        this.routes.set(
            normalizedPath,
            {
                path: normalizedPath,

                title:
                    configuration.title || "ASP INSIGHT",

                component:
                    configuration.component || null,

                permission:
                    configuration.permission || null,

                requiresAuth:
                    configuration.requiresAuth ?? true,

                metadata:
                    configuration.metadata || {}
            }
        );

        return this;

    }


    /* -----------------------------------------------------
       3. REGISTER MULTIPLE ROUTES
    ----------------------------------------------------- */

    registerMany(routes = []) {

        routes.forEach(route => {

            this.register(
                route.path,
                route
            );

        });

        return this;

    }


    /* -----------------------------------------------------
       4. PATH NORMALIZATION
    ----------------------------------------------------- */

    normalizePath(path) {

        if (!path || typeof path !== "string") {
            return "/";
        }

        let normalized = path.trim();

        if (!normalized.startsWith("/")) {
            normalized = "/" + normalized;
        }

        normalized = normalized.replace(
            /\/+/g,
            "/"
        );

        if (
            normalized.length > 1 &&
            normalized.endsWith("/")
        ) {
            normalized = normalized.slice(0, -1);
        }

        return normalized;

    }


    /* -----------------------------------------------------
       5. GET CURRENT PATH
    ----------------------------------------------------- */

    getCurrentPath() {

        return this.normalizePath(
            window.location.pathname
        );

    }


    /* -----------------------------------------------------
       6. FIND ROUTE
    ----------------------------------------------------- */

    resolve(path) {

        const normalizedPath =
            this.normalizePath(path);

        const exactMatch =
            this.routes.get(normalizedPath);

        if (exactMatch) {
            return exactMatch;
        }

        for (const route of this.routes.values()) {

            const match = this.matchDynamicRoute(
                route.path,
                normalizedPath
            );

            if (match) {

                return {
                    ...route,
                    params: match
                };

            }

        }

        return null;

    }


    /* -----------------------------------------------------
       7. DYNAMIC ROUTE MATCHING
    ----------------------------------------------------- */

    matchDynamicRoute(routePath, currentPath) {

        const routeParts =
            routePath.split("/").filter(Boolean);

        const currentParts =
            currentPath.split("/").filter(Boolean);

        if (routeParts.length !== currentParts.length) {
            return null;
        }

        const params = {};

        for (
            let index = 0;
            index < routeParts.length;
            index++
        ) {

            const routePart = routeParts[index];

            const currentPart = currentParts[index];

            if (routePart.startsWith(":")) {

                const parameterName =
                    routePart.slice(1);

                params[parameterName] =
                    decodeURIComponent(currentPart);

                continue;

            }

            if (routePart !== currentPart) {
                return null;
            }

        }

        return params;

    }


    /* -----------------------------------------------------
       8. NAVIGATE
    ----------------------------------------------------- */

    async navigate(path, options = {}) {

        const normalizedPath =
            this.normalizePath(path);

        const route =
            this.resolve(normalizedPath);

        if (!route) {

            if (normalizedPath !== this.notFoundRoute) {

                return this.navigate(
                    this.notFoundRoute,
                    {
                        replace: true
                    }
                );

            }

            return false;

        }

        const allowed =
            await this.checkAccess(route);

        if (!allowed) {

            this.emit("access-denied", {
                route
            });

            return false;

        }

        if (options.replace) {

            window.history.replaceState(
                {},
                "",
                normalizedPath
            );

        } else {

            window.history.pushState(
                {},
                "",
                normalizedPath
            );

        }

        await this.activate(route, options);

        return true;

    }


    /* -----------------------------------------------------
       9. ACTIVATE ROUTE
    ----------------------------------------------------- */

    async activate(route, options = {}) {

        this.previousRoute =
            this.currentRoute;

        this.currentRoute = route;

        document.title =
            `${route.title} | ASP INSIGHT`;

        this.updateActiveNavigation(
            route.path
        );

        this.emit("route-change", {

            current: route,

            previous: this.previousRoute,

            options

        });

        if (typeof route.component === "function") {

            const result =
                await route.component({
                    route,
                    params: route.params || {},
                    router: this
                });

            this.emit("route-rendered", {
                route,
                result
            });

        }

    }


    /* -----------------------------------------------------
       10. ACCESS CONTROL HOOK
    ----------------------------------------------------- */

    async checkAccess(route) {

        if (!route.requiresAuth) {
            return true;
        }

        if (typeof window.ASP_AUTH === "undefined") {

            /*
             * Authentication service will be connected
             * in a later development stage.
             */

            return true;

        }

        if (
            typeof window.ASP_AUTH.isAuthenticated ===
            "function"
        ) {

            const authenticated =
                await window.ASP_AUTH.isAuthenticated();

            if (!authenticated) {
                return false;
            }

        }

        if (
            route.permission &&
            typeof window.ASP_AUTH.hasPermission ===
            "function"
        ) {

            return await window.ASP_AUTH.hasPermission(
                route.permission
            );

        }

        return true;

    }


    /* -----------------------------------------------------
       11. ACTIVE NAVIGATION
    ----------------------------------------------------- */

    updateActiveNavigation(path) {

        const links = document.querySelectorAll(
            "[data-route]"
        );

        links.forEach(link => {

            const linkPath =
                this.normalizePath(
                    link.getAttribute("data-route")
                );

            const isActive =
                linkPath === path;

            link.classList.toggle(
                "active",
                isActive
            );

            if (isActive) {

                link.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                link.removeAttribute(
                    "aria-current"
                );

            }

        });

    }


    /* -----------------------------------------------------
       12. ROUTE EVENT SYSTEM
    ----------------------------------------------------- */

    on(eventName, callback) {

        if (typeof callback !== "function") {
            return () => {};
        }

        const listener = {
            eventName,
            callback
        };

        this.listeners.add(listener);

        return () => {
            this.listeners.delete(listener);
        };

    }


    emit(eventName, payload = {}) {

        this.listeners.forEach(listener => {

            if (listener.eventName === eventName) {

                try {

                    listener.callback(payload);

                } catch (error) {

                    console.error(
                        "Router listener error:",
                        error
                    );

                }

            }

        });

    }


    /* -----------------------------------------------------
       13. BROWSER BACK / FORWARD
    ----------------------------------------------------- */

    handlePopState = async () => {

        const path =
            this.getCurrentPath();

        const route =
            this.resolve(path);

        if (route) {

            const allowed =
                await this.checkAccess(route);

            if (allowed) {

                await this.activate(route, {
                    browserNavigation: true
                });

                return;

            }

        }

        await this.navigate(
            this.defaultRoute,
            {
                replace: true
            }
        );

    };


    /* -----------------------------------------------------
       14. LINK INTERCEPTION
    ----------------------------------------------------- */

    handleDocumentClick = event => {

        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        const link =
            event.target.closest("a[data-link]");

        if (!link) {
            return;
        }

        const href =
            link.getAttribute("href");

        if (
            !href ||
            href.startsWith("#") ||
            link.hasAttribute("download") ||
            link.target === "_blank"
        ) {
            return;
        }

        const destination =
            new URL(href, window.location.origin);

        if (
            destination.origin !== window.location.origin
        ) {
            return;
        }

        event.preventDefault();

        this.navigate(
            destination.pathname +
            destination.search +
            destination.hash
        );

    };


    /* -----------------------------------------------------
       15. INITIALIZE ROUTER
    ----------------------------------------------------- */

    async init() {

        if (this.initialized) {
            return;
        }

        window.addEventListener(
            "popstate",
            this.handlePopState
        );

        document.addEventListener(
            "click",
            this.handleDocumentClick
        );

        this.initialized = true;

        const currentPath =
            this.getCurrentPath();

        const route =
            this.resolve(currentPath);

        if (route) {

            const allowed =
                await this.checkAccess(route);

            if (allowed) {

                await this.activate(route, {
                    initialLoad: true
                });

                return;

            }

        }

        await this.navigate(
            this.defaultRoute,
            {
                replace: true
            }
        );

    }


    /* -----------------------------------------------------
       16. DESTROY ROUTER
    ----------------------------------------------------- */

    destroy() {

        window.removeEventListener(
            "popstate",
            this.handlePopState
        );

        document.removeEventListener(
            "click",
            this.handleDocumentClick
        );

        this.listeners.clear();

        this.initialized = false;

    }


    /* -----------------------------------------------------
       17. ROUTE INFORMATION
    ----------------------------------------------------- */

    getCurrentRoute() {

        return this.currentRoute;

    }


    getPreviousRoute() {

        return this.previousRoute;

    }


    getAllRoutes() {

        return Array.from(
            this.routes.values()
        );

    }

}


/* ---------------------------------------------------------
   18. GLOBAL ROUTER INSTANCE
--------------------------------------------------------- */

window.ASP_ROUTER = new ASPRouter();


/* ---------------------------------------------------------
   19. INITIALIZATION MESSAGE
--------------------------------------------------------- */

console.info(
    "ASP INSIGHT Application Router Initialized"
);
