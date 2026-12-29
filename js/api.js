
/* ============================================================
   ASP INSIGHT
   API Communication Layer
   File: js/api.js
   Version: 1.0.0
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   1. API ERROR CLASS
------------------------------------------------------------ */

class ASPAPIError extends Error {

  constructor(message, options = {}) {

    super(message);

    this.name = 'ASPAPIError';
    this.status = options.status || 0;
    this.code = options.code || 'API_ERROR';
    this.data = options.data ?? null;
    this.endpoint = options.endpoint || '';
  }

}

/* ------------------------------------------------------------
   2. API CLIENT
------------------------------------------------------------ */

class ASPAPIClient {

  constructor() {

    this.config = window.ASP_CONFIG.API;

    this.activeRequests = new Map();

    this.requestCounter = 0;

    this.healthStatus = {
      checked: false,
      connected: false,
      database: 'unknown',
      lastChecked: null,
      error: null
    };

  }

/* ------------------------------------------------------------
   3. URL BUILDER
------------------------------------------------------------ */

  buildURL(endpoint, params = {}) {

    const url = new URL(
      window.ASP_UTILS.getApiUrl(endpoint)
    );

    Object.entries(params).forEach(([key, value]) => {

      if (value === undefined || value === null || value === '') {
        return;
      }

      if (Array.isArray(value)) {

        value.forEach(item => {
          url.searchParams.append(key, String(item));
        });

        return;
      }

      url.searchParams.set(key, String(value));

    });

    return url.toString();

  }

/* ------------------------------------------------------------
   4. REQUEST ID
------------------------------------------------------------ */

  createRequestId() {

    this.requestCounter += 1;

    return `asp-request-${Date.now()}-${this.requestCounter}`;

  }

/* ------------------------------------------------------------
   5. RESPONSE PARSER
------------------------------------------------------------ */

  async parseResponse(response) {

    const contentType = response.headers.get('content-type') || '';

    if (response.status === 204) {
      return null;
    }

    if (contentType.includes('application/json')) {

      try {
        return await response.json();
      } catch {
        return null;
      }

    }

    const text = await response.text();

    return text || null;

  }

/* ------------------------------------------------------------
   6. ERROR HANDLER
------------------------------------------------------------ */

  createError(response, data, endpoint) {

    let message = 'The server request failed.';
    let code = 'API_ERROR';

    if (data && typeof data === 'object') {

      message =
        data.message ||
        data.error ||
        data.detail ||
        message;

      code = data.code || code;

    } else if (typeof data === 'string' && data.trim()) {

      message = data;

    }

    if (response.status === 401) {
      message = 'Authentication is required.';
      code = 'UNAUTHORIZED';
    }

    if (response.status === 403) {
      message = 'You do not have permission to perform this action.';
      code = 'FORBIDDEN';
    }

    if (response.status === 404) {
      message = 'The requested API endpoint was not found.';
      code = 'NOT_FOUND';
    }

    if (response.status >= 500) {
      message = 'The server encountered an internal error.';
      code = 'SERVER_ERROR';
    }

    return new ASPAPIError(message, {
      status: response.status,
      code,
      data,
      endpoint
    });

  }

/* ------------------------------------------------------------
   7. CORE REQUEST METHOD
------------------------------------------------------------ */

  async request(endpoint, options = {}) {

    const method = (options.method || 'GET').toUpperCase();

    const params = options.params || {};
    const body = options.body;
    const headers = options.headers || {};

    const url = this.buildURL(endpoint, params);

    const requestId = this.createRequestId();

    const controller = new AbortController();

    const timeout = Number(
      options.timeout || this.config.REQUEST_TIMEOUT
    );

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, timeout);

    const requestOptions = {

      method,

      headers: {
        Accept: 'application/json',
        'X-Request-ID': requestId,
        ...headers
      },

      signal: controller.signal,

      credentials: this.config.CREDENTIALS

    };

    if (body !== undefined && body !== null) {

      if (body instanceof FormData) {

        requestOptions.body = body;

      } else {

        requestOptions.headers['Content-Type'] = 'application/json';

        requestOptions.body = JSON.stringify(body);

      }

    }

    this.activeRequests.set(requestId, {
      endpoint,
      method,
      startedAt: Date.now(),
      controller
    });

    try {

      const response = await fetch(url, requestOptions);

      const data = await this.parseResponse(response);

      if (!response.ok) {

        throw this.createError(response, data, endpoint);

      }

      return data;

    } catch (error) {

      if (error instanceof ASPAPIError) {
        throw error;
      }

      if (error.name === 'AbortError') {

        throw new ASPAPIError(
          'The request timed out or was cancelled.',
          {
            code: 'REQUEST_TIMEOUT',
            endpoint
          }
        );

      }

      throw new ASPAPIError(
        'Unable to communicate with the ASP INSIGHT server.',
        {
          code: 'NETWORK_ERROR',
          endpoint,
          data: error.message
        }
      );

    } finally {

      clearTimeout(timeoutId);

      this.activeRequests.delete(requestId);

    }

  }

/* ------------------------------------------------------------
   8. HTTP METHODS
------------------------------------------------------------ */

  get(endpoint, params = {}, options = {}) {

    return this.request(endpoint, {
      ...options,
      method: 'GET',
      params
    });

  }

  post(endpoint, body = {}, options = {}) {

    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body
    });

  }

  put(endpoint, body = {}, options = {}) {

    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body
    });

  }

  patch(endpoint, body = {}, options = {}) {

    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body
    });

  }

  delete(endpoint, options = {}) {

    return this.request(endpoint, {
      ...options,
      method: 'DELETE'
    });

  }

/* ------------------------------------------------------------
   9. SERVER HEALTH CHECK
------------------------------------------------------------ */

  async checkHealth() {

    try {

      const result = await this.get(
        this.config.HEALTH
      );

      const success =
        result &&
        result.success === true;

      const databaseConnected =
        result &&
        result.database === 'connected';

      this.healthStatus = {

        checked: true,

        connected: success,

        database: databaseConnected
          ? 'connected'
          : 'unknown',

        lastChecked: new Date().toISOString(),

        error: null,

        response: result

      };

      return this.healthStatus;

    } catch (error) {

      this.healthStatus = {

        checked: true,

        connected: false,

        database: 'unknown',

        lastChecked: new Date().toISOString(),

        error: {
          message: error.message,
          code: error.code
        }

      };

      throw error;

    }

  }

/* ------------------------------------------------------------
   10. CONNECTION STATUS
------------------------------------------------------------ */

  getHealthStatus() {

    return {
      ...this.healthStatus
    };

  }

  isConnected() {

    return this.healthStatus.connected === true;

  }

/* ------------------------------------------------------------
   11. REQUEST MANAGEMENT
------------------------------------------------------------ */

  getActiveRequests() {

    return Array.from(this.activeRequests.entries())
      .map(([id, request]) => ({

        id,
        endpoint: request.endpoint,
        method: request.method,
        startedAt: request.startedAt

      }));

  }

  cancelRequest(requestId) {

    const request = this.activeRequests.get(requestId);

    if (!request) {
      return false;
    }

    request.controller.abort();

    return true;

  }

  cancelAllRequests() {

    this.activeRequests.forEach(request => {

      request.controller.abort();

    });

  }

/* ------------------------------------------------------------
   12. CONNECTION DIAGNOSTICS
------------------------------------------------------------ */

  getDiagnostics() {

    return {

      application: window.ASP_CONFIG.APP.NAME,

      apiBase: this.config.BASE_URL,

      apiPrefix: this.config.PREFIX,

      healthEndpoint: this.config.HEALTH,

      healthStatus: this.getHealthStatus(),

      activeRequests: this.activeRequests.size,

      timestamp: new Date().toISOString()

    };

  }

}

/* ------------------------------------------------------------
   13. GLOBAL API INSTANCE
------------------------------------------------------------ */

window.ASP_API = new ASPAPIClient();

window.ASPAPIError = ASPAPIError;

/* ------------------------------------------------------------
   14. INITIALIZATION
------------------------------------------------------------ */

console.info(
  '[ASP INSIGHT] API communication layer initialized.'
);
