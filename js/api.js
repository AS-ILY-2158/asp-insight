
/* ============================================================
   ASP INSIGHT
   Main Application Controller
   File: js/app.js
   Version: 1.0.0
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   1. APPLICATION CONTROLLER
------------------------------------------------------------ */

class ASPApplication {

  constructor() {

    this.initialized = false;

    this.startedAt = null;

    this.health = {

      checked: false,

      connected: false,

      database: 'unknown',

      application: 'ASP INSIGHT',

      lastChecked: null,

      error: null

    };

    this.activeFilters = {};

    this.refreshing = false;

  }

/* ------------------------------------------------------------
   2. SYSTEM VALIDATION
------------------------------------------------------------ */

  validateDependencies() {

    const required = [

      'ASP_CONFIG',
      'ASP_API',
      'ASP_ROUTER',
      'ASP_COMPONENTS',
      'ASP_CHARTS'

    ];

    const missing = required.filter(name => {

      return !window[name];

    });

    if (missing.length) {

      console.error(
        '[ASP INSIGHT] Missing dependencies:',
        missing
      );

      return false;

    }

    return true;

  }

/* ------------------------------------------------------------
   3. APPLICATION STARTUP
------------------------------------------------------------ */

  async init() {

    if (this.initialized) return;

    console.info(
      '[ASP INSIGHT] Starting application...'
    );

    this.startedAt = new Date().toISOString();

    if (!this.validateDependencies()) {

      this.showStartupError();

      return;

    }

    try {

      this.initializeComponents();

      this.initializeCharts();

      this.initializeRouter();

      this.bindApplicationEvents();

      this.initializePageMetadata();

      this.initialized = true;

      console.info(
        '[ASP INSIGHT] Application initialized.'
      );

      window.dispatchEvent(

        new CustomEvent('asp:app-ready', {

          detail: {

            application: 'ASP INSIGHT',

            timestamp: this.startedAt

          }

        })

      );

      await this.checkSystemHealth();

    } catch (error) {

      console.error(
        '[ASP INSIGHT] Startup error:',
        error
      );

      window.ASP_COMPONENTS?.toast(
        'Application startup encountered an error.',
        'error'
      );

    }

  }

/* ------------------------------------------------------------
   4. COMPONENT INITIALIZATION
------------------------------------------------------------ */

  initializeComponents() {

    window.ASP_COMPONENTS.init();

    console.info(
      '[ASP INSIGHT] Components ready.'
    );

  }

/* ------------------------------------------------------------
   5. CHART INITIALIZATION
------------------------------------------------------------ */

  initializeCharts() {

    window.ASP_CHARTS.init();

    console.info(
      '[ASP INSIGHT] Charts ready.'
    );

  }

/* ------------------------------------------------------------
   6. ROUTER INITIALIZATION
------------------------------------------------------------ */

  initializeRouter() {

    window.ASP_ROUTER.init();

    console.info(
      '[ASP INSIGHT] Router ready.'
    );

  }

/* ------------------------------------------------------------
   7. PAGE METADATA
------------------------------------------------------------ */

  initializePageMetadata() {

    document.title =
      `${window.ASP_CONFIG.APP.NAME} | ${window.ASP_CONFIG.APP.TAGLINE}`;

    const year = document.getElementById('current-year');

    if (year) {

      year.textContent = String(
        new Date().getFullYear()
      );

    }

    const appName = document.querySelectorAll(
      '[data-app-name]'
    );

    appName.forEach(element => {

      element.textContent =
        window.ASP_CONFIG.APP.NAME;

    });

  }

/* ------------------------------------------------------------
   8. APPLICATION EVENTS
------------------------------------------------------------ */

  bindApplicationEvents() {

    window.addEventListener(
      'asp:filters-change',
      event => {

        this.activeFilters = event.detail || {};

        this.onFiltersChanged(this.activeFilters);

      }
    );

    window.addEventListener(
      'asp:theme-change',
      event => {

        this.onThemeChanged(event.detail);

      }
    );

    window.addEventListener(
      'asp:notification',
      event => {

        console.info(
          '[ASP INSIGHT] Notification:',
          event.detail
        );

      }
    );

    window.addEventListener(
      'online',
      () => {

        window.ASP_COMPONENTS.toast(
          'Internet connection restored.',
          'success'
        );

        this.checkSystemHealth();

      }
    );

    window.addEventListener(
      'offline',
      () => {

        window.ASP_COMPONENTS.toast(
          'Internet connection unavailable.',
          'warning'
        );

        this.updateConnectionStatus(false);

      }
    );

    document.addEventListener(
      'visibilitychange',
      () => {

        if (!document.hidden) {

          this.updateConnectionIndicator();

        }

      }
    );

  }

/* ------------------------------------------------------------
   9. FILTER EVENT HANDLER
------------------------------------------------------------ */

  onFiltersChanged(filters) {

    console.info(
      '[ASP INSIGHT] Active filters:',
      filters
    );

    window.dispatchEvent(

      new CustomEvent('asp:data-refresh-requested', {

        detail: {

          filters,

          source: 'global-filter'

        }

      })

    );

  }

/* ------------------------------------------------------------
   10. THEME EVENT HANDLER
------------------------------------------------------------ */

  onThemeChanged(detail) {

    console.info(
      '[ASP INSIGHT] Theme updated:',
      detail?.theme
    );

    window.dispatchEvent(

      new CustomEvent('asp:charts-theme-refresh', {

        detail

      })

    );

  }

/* ------------------------------------------------------------
   11. API HEALTH CHECK
------------------------------------------------------------ */

  async checkSystemHealth() {

    if (!window.ASP_API) {

      this.health.error = 'API client unavailable';

      this.updateConnectionStatus(false);

      return this.health;

    }

    try {

      const result = await window.ASP_API.checkHealth();

      this.health.checked = true;

      this.health.connected =
        result.success === true &&
        result.database === 'connected';

      this.health.database =
        result.database || 'unknown';

      this.health.application =
        result.application || 'ASP INSIGHT';

      this.health.lastChecked =
        new Date().toISOString();

      this.health.error = null;

      this.updateConnectionStatus(
        this.health.connected
      );

      console.info(
        '[ASP INSIGHT] Health check:',
        this.health
      );

      window.dispatchEvent(

        new CustomEvent('asp:health-update', {

          detail: this.getHealth()

        })

      );

      return this.health;

    } catch (error) {

      this.health.checked = true;

      this.health.connected = false;

      this.health.database = 'unavailable';

      this.health.lastChecked =
        new Date().toISOString();

      this.health.error =
        error.message || 'Health check failed';

      this.updateConnectionStatus(false);

      console.error(
        '[ASP INSIGHT] Health check failed:',
        error
      );

      window.dispatchEvent(

        new CustomEvent('asp:health-update', {

          detail: this.getHealth()

        })

      );

      return this.health;

    }

  }

/* ------------------------------------------------------------
   12. CONNECTION STATUS
------------------------------------------------------------ */

  updateConnectionStatus(connected) {

    const selectors = [

      '[data-system-status]',

      '#system-status',

      '.system-status-label'

    ];

    selectors.forEach(selector => {

      document.querySelectorAll(selector).forEach(element => {

        element.textContent = connected
          ? 'System Connected'
          : 'Connection Unavailable';

        element.dataset.status = connected
          ? 'connected'
          : 'disconnected';

      });

    });

    document.querySelectorAll(
      '[data-system-indicator]'
    ).forEach(element => {

      element.classList.toggle(
        'is-connected',
        connected
      );

      element.classList.toggle(
        'is-disconnected',
        !connected
      );

    });

    document.querySelectorAll(
      '[data-database-status]'
    ).forEach(element => {

      element.textContent = connected
        ? 'Connected'
        : 'Unavailable';

    });

    window.dispatchEvent(

      new CustomEvent('asp:connection-change', {

        detail: {

          connected,

          database: this.health.database,

          timestamp: new Date().toISOString()

        }

      })

    );

  }

/* ------------------------------------------------------------
   13. CONNECTION INDICATOR
------------------------------------------------------------ */

  updateConnectionIndicator() {

    if (!navigator.onLine) {

      this.updateConnectionStatus(false);

      return;

    }

    if (this.health.checked) {

      this.updateConnectionStatus(
        this.health.connected
      );

    }

  }

/* ------------------------------------------------------------
   14. MANUAL DATA REFRESH
------------------------------------------------------------ */

  async refreshData() {

    if (this.refreshing) {

      return false;

    }

    this.refreshing = true;

    const button = document.getElementById(
      'refresh-data'
    );

    if (button) {

      button.disabled = true;

      button.classList.add('is-loading');

    }

    try {

      await this.checkSystemHealth();

      if (this.health.connected) {

        window.ASP_COMPONENTS.toast(
          'System connection verified.',
          'success'
        );

      } else {

        window.ASP_COMPONENTS.toast(
          'Unable to verify the server connection.',
          'error'
        );

      }

      window.dispatchEvent(

        new CustomEvent('asp:manual-refresh', {

          detail: {

            health: this.getHealth(),

            filters: this.activeFilters,

            timestamp: new Date().toISOString()

          }

        })

      );

      return this.health.connected;

    } finally {

      this.refreshing = false;

      if (button) {

        button.disabled = false;

        button.classList.remove('is-loading');

      }

    }

  }

/* ------------------------------------------------------------
   15. EXPORT PLACEHOLDER
------------------------------------------------------------ */

  exportCurrentPage() {

    window.ASP_COMPONENTS.toast(

      'Page export is not available yet.',

      'info',

      3500

    );

    console.info(
      '[ASP INSIGHT] Export functionality is pending.'
    );

    return false;

  }

/* ------------------------------------------------------------
   16. APPLICATION BUTTONS
------------------------------------------------------------ */

  bindActionButtons() {

    const refreshButton = document.getElementById(
      'refresh-data'
    );

    const exportButton = document.getElementById(
      'export-page'
    );

    refreshButton?.addEventListener(
      'click',
      () => this.refreshData()
    );

    exportButton?.addEventListener(
      'click',
      () => this.exportCurrentPage()
    );

  }

/* ------------------------------------------------------------
   17. SYSTEM DIAGNOSTICS
------------------------------------------------------------ */

  getHealth() {

    return {

      ...this.health,

      browserOnline: navigator.onLine,

      timestamp: new Date().toISOString()

    };

  }

  getDiagnostics() {

    return {

      application: 'ASP INSIGHT',

      initialized: this.initialized,

      startedAt: this.startedAt,

      browserOnline: navigator.onLine,

      health: this.getHealth(),

      components:
        window.ASP_COMPONENTS?.getDiagnostics() || null,

      charts:
        window.ASP_CHARTS?.getDiagnostics() || null,

      api:
        window.ASP_API?.getDiagnostics?.() || null,

      timestamp: new Date().toISOString()

    };

  }

/* ------------------------------------------------------------
   18. STARTUP ERROR
------------------------------------------------------------ */

  showStartupError() {

    const message = document.createElement('div');

    message.className = 'app-startup-error';

    message.setAttribute('role', 'alert');

    message.textContent =
      'ASP INSIGHT could not initialize. Please check the application dependencies.';

    document.body.prepend(message);

  }

/* ------------------------------------------------------------
   19. DESTROY
------------------------------------------------------------ */

  destroy() {

    window.ASP_CHARTS?.clearAll();

    this.initialized = false;

    console.info(
      '[ASP INSIGHT] Application instance destroyed.'
    );

  }

}

/* ------------------------------------------------------------
   20. GLOBAL APPLICATION INSTANCE
------------------------------------------------------------ */

window.ASPApplication = ASPApplication;

window.ASP_APP = new ASPApplication();

/* ------------------------------------------------------------
   21. DOM READY
------------------------------------------------------------ */

if (document.readyState === 'loading') {

  document.addEventListener(
    'DOMContentLoaded',
    () => {

      window.ASP_APP.init();

    },
    { once: true }
  );

} else {

  window.ASP_APP.init();

}

console.info(
  '[ASP INSIGHT] Main application controller loaded.'
);
