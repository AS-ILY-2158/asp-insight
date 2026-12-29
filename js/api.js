/* =========================================================
   ASP INSIGHT — API SERVICE
   File: js/api.js
   Version: 1.0.0
========================================================= */

"use strict";


/* ---------------------------------------------------------
   1. API SERVICE CLASS
--------------------------------------------------------- */

class ASPApiService {

    constructor() {

        this.config = window.ASP_INSIGHT.API;

        this.baseURL =
            this.config.baseURL + this.config.prefix;

        this.defaultHeaders =
            this.config.headers;

        this.timeout =
            this.config.timeout;

        this.retryAttempts =
            this.config.retryAttempts;
    }


    /* -----------------------------------------------------
       2. REQUEST BUILDER
    ----------------------------------------------------- */

    async request(endpoint, options = {}) {

        const method = (
            options.method || "GET"
        ).toUpperCase();

        const headers = {
            ...this.defaultHeaders,
            ...(options.headers || {})
        };

        const controller = new AbortController();

        const timeoutId = setTimeout(
            () => controller.abort(),
            this.timeout
        );

        const requestOptions = {
            method,
            headers,
            signal: controller.signal
        };

        if (
            options.body !== undefined &&
            method !== "GET" &&
            method !== "HEAD"
        ) {
            requestOptions.body =
                JSON.stringify(options.body);
        }

        try {

            const response = await fetch(
                this.baseURL + endpoint,
                requestOptions
            );

            const contentType =
                response.headers.get("content-type") || "";

            let data;

            if (contentType.includes("application/json")) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {

                throw this.createError(
                    response.status,
                    data
                );
            }

            return {
                success: true,
                status: response.status,
                data
            };

        } catch (error) {

            if (error.name === "AbortError") {

                throw new Error(
                    this.config.timeout + "ms request timeout."
                );
            }

            throw error;

        } finally {

            clearTimeout(timeoutId);

        }
    }


    /* -----------------------------------------------------
       3. ERROR HANDLER
    ----------------------------------------------------- */

    createError(status, data) {

        const error = new Error(
            data?.message ||
            data?.error ||
            `API request failed: ${status}`
        );

        error.status = status;
        error.data = data;

        return error;
    }


    /* -----------------------------------------------------
       4. RETRY MANAGEMENT
    ----------------------------------------------------- */

    async requestWithRetry(endpoint, options = {}) {

        let attempt = 0;

        while (attempt <= this.retryAttempts) {

            try {

                return await this.request(
                    endpoint,
                    options
                );

            } catch (error) {

                const retryable =
                    !error.status ||
                    error.status >= 500;

                if (
                    !retryable ||
                    attempt >= this.retryAttempts
                ) {
                    throw error;
                }

                attempt++;

                await new Promise(resolve => {

                    setTimeout(
                        resolve,
                        this.config.retryDelay * attempt
                    );

                });

            }
        }
    }


    /* -----------------------------------------------------
       5. HTTP METHODS
    ----------------------------------------------------- */

    get(endpoint, options = {}) {

        return this.requestWithRetry(
            endpoint,
            {
                ...options,
                method: "GET"
            }
        );
    }


    post(endpoint, body, options = {}) {

        return this.request(
            endpoint,
            {
                ...options,
                method: "POST",
                body
            }
        );
    }


    put(endpoint, body, options = {}) {

        return this.request(
            endpoint,
            {
                ...options,
                method: "PUT",
                body
            }
        );
    }


    patch(endpoint, body, options = {}) {

        return this.request(
            endpoint,
            {
                ...options,
                method: "PATCH",
                body
            }
        );
    }


    delete(endpoint, options = {}) {

        return this.request(
            endpoint,
            {
                ...options,
                method: "DELETE"
            }
        );
    }


    /* -----------------------------------------------------
       6. API HEALTH CHECK
    ----------------------------------------------------- */

    async healthCheck() {

        return this.get(
            this.config.endpoints.health
        );
    }


    /* -----------------------------------------------------
       7. DASHBOARD API
    ----------------------------------------------------- */

    async getDashboard(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.dashboard +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    /* -----------------------------------------------------
       8. PLATFORM API
    ----------------------------------------------------- */

    async getPlatforms() {

        return this.get(
            this.config.endpoints.platforms
        );
    }


    /* -----------------------------------------------------
       9. ACCOUNT API
    ----------------------------------------------------- */

    async getAccounts(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.accounts +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    /* -----------------------------------------------------
       10. CONTENT API
    ----------------------------------------------------- */

    async getContent(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.content +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    async createContent(content) {

        return this.post(
            this.config.endpoints.content,
            content
        );
    }


    async updateContent(id, content) {

        return this.patch(
            `${this.config.endpoints.content}/${encodeURIComponent(id)}`,
            content
        );
    }


    async deleteContent(id) {

        return this.delete(
            `${this.config.endpoints.content}/${encodeURIComponent(id)}`
        );
    }


    /* -----------------------------------------------------
       11. ANALYTICS API
    ----------------------------------------------------- */

    async getAnalytics(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.analytics +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    async getMetrics(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.metrics +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    /* -----------------------------------------------------
       12. AUDIENCE API
    ----------------------------------------------------- */

    async getAudience(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.audience +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    /* -----------------------------------------------------
       13. REPORT API
    ----------------------------------------------------- */

    async getReports(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.reports +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    /* -----------------------------------------------------
       14. ALERT API
    ----------------------------------------------------- */

    async getAlerts(params = {}) {

        const query = new URLSearchParams(params);

        const endpoint =
            this.config.endpoints.alerts +
            (query.toString() ? `?${query}` : "");

        return this.get(endpoint);
    }


    /* -----------------------------------------------------
       15. SETTINGS API
    ----------------------------------------------------- */

    async getSettings() {

        return this.get(
            this.config.endpoints.settings
        );
    }


    async updateSettings(settings) {

        return this.patch(
            this.config.endpoints.settings,
            settings
        );
    }


    /* -----------------------------------------------------
       16. SYSTEM HEALTH API
    ----------------------------------------------------- */

    async getSystemHealth() {

        return this.get(
            this.config.endpoints.systemHealth
        );
    }

}


/* ---------------------------------------------------------
   17. GLOBAL API INSTANCE
--------------------------------------------------------- */

window.ASP_API = new ASPApiService();


/* ---------------------------------------------------------
   18. INITIALIZATION
--------------------------------------------------------- */

console.info(
    "ASP INSIGHT API Service Initialized"
);
