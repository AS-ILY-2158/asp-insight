
/* ============================================================
   ASP INSIGHT
   Application Routing System
   File: js/router.js
   Version: 1.0.0
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   1. ROUTER CLASS
------------------------------------------------------------ */

class ASPRouter {

  constructor() {

    this.routes = window.ASP_CONFIG.ROUTES;

    this.currentRoute = null;

    this.defaultRoute = window.ASP_CONFIG.DEFAULTS.ROUTE;

    this.initialContent = '';

    this.initialized = false;

    this.elements = {};

  }

/* ------------------------------------------------------------
   2. DOM ELEMENT REFERENCES
------------------------------------------------------------ */

  cacheElements() {

    this.elements = {

      pageTitle: document.getElementById('page-title'),

      pageDescription: document.getElementById('page-description'),

      pageContent: document.getElementById('page-content'),

      breadcrumb: document.getElementById('breadcrumb'),

      sidebar: document.getElementById('sidebar'),

      sidebarOverlay: document.getElementById('sidebar-overlay'),

      navigation: document.querySelector('.sidebar-navigation'),

      liveRegion: document.getElementById('live-region')

    };

  }

/* ------------------------------------------------------------
   3. ROUTE VALIDATION
------------------------------------------------------------ */

  getRoute(routeId) {

    return this.routes.find(route => {

      return route.ID === routeId;

    }) || null;

  }

  isValidRoute(routeId) {

    return Boolean(this.getRoute(routeId));

  }

  normalizeRoute(routeId) {

    if (!routeId || typeof routeId !== 'string') {

      return this.defaultRoute;

    }

    const normalized = routeId
      .replace(/^#\/?/, '')
      .trim()
      .toLowerCase();

    return this.isValidRoute(normalized)
      ? normalized
      : this.defaultRoute;

  }

/* ------------------------------------------------------------
   4. CURRENT URL ROUTE
------------------------------------------------------------ */

  getRouteFromURL() {

    const hash = window.location.hash;

    if (!hash || hash === '#') {

      return this.defaultRoute;

    }

    return this.normalizeRoute(hash);

  }

/* ------------------------------------------------------------
   5. NAVIGATE TO ROUTE
------------------------------------------------------------ */

  navigate(routeId, options = {}) {

    const normalizedRoute = this.normalizeRoute(routeId);

    const route = this.getRoute(normalizedRoute);

    if (!route) {

      return false;

    }

    const currentHash = `#${normalizedRoute}`;

    if (options.updateURL !== false) {

      if (window.location.hash !== currentHash) {

        if (options.replace === true) {

          window.history.replaceState(
            null,
            '',
            currentHash
          );

        } else {

          window.history.pushState(
            null,
            '',
            currentHash
          );

        }

      }

    }

    this.render(normalizedRoute, options);

    return true;

  }

/* ------------------------------------------------------------
   6. PAGE RENDERING
------------------------------------------------------------ */

  render(routeId, options = {}) {

    const route = this.getRoute(routeId);

    if (!route) return;

    const previousRoute = this.currentRoute;

    this.currentRoute = routeId;

    this.updatePageHeading(route);

    this.updateBreadcrumb(route);

    this.updateSidebar(routeId);

    this.updateDocumentTitle(route);

    this.updatePageContent(route, options);

    this.closeMobileNavigation();

    this.announceNavigation(route);

    this.saveLastRoute(routeId);

    window.dispatchEvent(

      new CustomEvent('asp:route-change', {

        detail: {

          routeId,

          route,

          previousRoute,

          timestamp: new Date().toISOString()

        }

      })

    );

  }

/* ------------------------------------------------------------
   7. PAGE HEADING
------------------------------------------------------------ */

  updatePageHeading(route) {

    if (this.elements.pageTitle) {

      this.elements.pageTitle.textContent = route.TITLE;

    }

    if (this.elements.pageDescription) {

      this.elements.pageDescription.textContent =
        route.DESCRIPTION;

    }

  }

/* ------------------------------------------------------------
   8. BREADCRUMB
------------------------------------------------------------ */

  updateBreadcrumb(route) {

    const breadcrumb = this.elements.breadcrumb;

    if (!breadcrumb) return;

    breadcrumb.replaceChildren();

    const workspace = document.createElement('span');

    workspace.textContent = 'Workspace';

    const separator = document.createElement('span');

    separator.className = 'breadcrumb-separator';

    separator.textContent = '/';

    const current = document.createElement('strong');

    current.textContent = route.TITLE;

    breadcrumb.append(
      workspace,
      separator,
      current
    );

  }

/* ------------------------------------------------------------
   9. SIDEBAR ACTIVE STATE
------------------------------------------------------------ */

  updateSidebar(routeId) {

    const navigation = this.elements.navigation;

    if (!navigation) return;

    const links = navigation.querySelectorAll(
      '.nav-item[data-route]'
    );

    links.forEach(link => {

      const isActive = link.dataset.route === routeId;

      link.classList.toggle('active', isActive);

      if (isActive) {

        link.setAttribute('aria-current', 'page');

      } else {

        link.removeAttribute('aria-current');

      }

    });

  }

/* ------------------------------------------------------------
   10. DOCUMENT TITLE
------------------------------------------------------------ */

  updateDocumentTitle(route) {

    document.title =
      `${route.TITLE} — ${window.ASP_CONFIG.APP.NAME}`;

  }

/* ------------------------------------------------------------
   11. PAGE CONTENT MANAGEMENT
------------------------------------------------------------ */

  updatePageContent(route, options = {}) {

    const container = this.elements.pageContent;

    if (!container) return;

    if (route.ID === this.defaultRoute) {

      this.restoreOverview();

      return;

    }

    this.renderPagePlaceholder(route);

  }

/* ------------------------------------------------------------
   12. RESTORE ORIGINAL OVERVIEW
------------------------------------------------------------ */

  restoreOverview() {

    const container = this.elements.pageContent;

    if (!container) return;

    if (this.initialContent) {

      container.innerHTML = this.initialContent;

    }

  }

/* ------------------------------------------------------------
   13. EMPTY PAGE TEMPLATE
------------------------------------------------------------ */

  renderPagePlaceholder(route) {

    const container = this.elements.pageContent;

    if (!container) return;

    const section = document.createElement('section');

    section.className = 'dashboard-section route-placeholder';

    const card = document.createElement('div');

    card.className = 'card empty-state route-empty-state';

    const icon = document.createElement('div');

    icon.className = 'empty-state-icon';

    icon.innerHTML = '<span data-icon="layers"></span>';

    const title = document.createElement('h2');

    title.textContent = route.TITLE;

    const description = document.createElement('p');

    description.textContent =
      route.DESCRIPTION;

    const status = document.createElement('span');

    status.className = 'badge badge-neutral';

    status.textContent = 'MODULE INITIALIZATION PENDING';

    const explanation = document.createElement('p');

    explanation.className = 'route-placeholder-description';

    explanation.textContent =
      'This module is registered in ASP INSIGHT. Its dedicated interface and data operations will be initialized as the application modules are implemented.';

    card.append(
      icon,
      title,
      description,
      status,
      explanation
    );

    section.appendChild(card);

    container.replaceChildren(section);

    this.refreshIcons();

  }

/* ------------------------------------------------------------
   14. ICON REFRESH
------------------------------------------------------------ */

  refreshIcons() {

    if (
      window.lucide &&
      typeof window.lucide.createIcons === 'function'
    ) {

      window.lucide.createIcons();

    }

  }

/* ------------------------------------------------------------
   15. MOBILE NAVIGATION
------------------------------------------------------------ */

  closeMobileNavigation() {

    const sidebar = this.elements.sidebar;

    const overlay = this.elements.sidebarOverlay;

    if (sidebar) {

      sidebar.classList.remove('mobile-open');

    }

    if (overlay) {

      overlay.classList.remove('active');

      overlay.setAttribute('aria-hidden', 'true');

    }

    document.body.classList.remove('sidebar-open');

  }

/* ------------------------------------------------------------
   16. ACCESSIBILITY ANNOUNCEMENT
------------------------------------------------------------ */

  announceNavigation(route) {

    const liveRegion = this.elements.liveRegion;

    if (!liveRegion) return;

    liveRegion.textContent =
      `Navigated to ${route.TITLE}.`;

  }

/* ------------------------------------------------------------
   17. SAVE LAST ROUTE
------------------------------------------------------------ */

  saveLastRoute(routeId) {

    try {

      sessionStorage.setItem(
        window.ASP_CONFIG.STORAGE.LAST_ROUTE,
        routeId
      );

    } catch (error) {

      console.warn(
        '[ASP INSIGHT] Unable to save last route.',
        error.message
      );

    }

  }

/* ------------------------------------------------------------
   18. RESTORE LAST ROUTE
------------------------------------------------------------ */

  getLastRoute() {

    try {

      const savedRoute = sessionStorage.getItem(
        window.ASP_CONFIG.STORAGE.LAST_ROUTE
      );

      if (this.isValidRoute(savedRoute)) {

        return savedRoute;

      }

    } catch (error) {

      console.warn(
        '[ASP INSIGHT] Unable to restore last route.',
        error.message
      );

    }

    return this.defaultRoute;

  }

/* ------------------------------------------------------------
   19. NAVIGATION EVENT LISTENERS
------------------------------------------------------------ */

  bindEvents() {

    window.addEventListener('hashchange', () => {

      const routeId = this.getRouteFromURL();

      this.navigate(routeId, {
        updateURL: false
      });

    });

    window.addEventListener('popstate', () => {

      const routeId = this.getRouteFromURL();

      this.navigate(routeId, {
        updateURL: false
      });

    });

    document.addEventListener('click', event => {

      const link = event.target.closest('a[href^="#"]');

      if (!link) return;

      if (
        link.target === '_blank' ||
        link.hasAttribute('download')
      ) {

        return;

      }

      const href = link.getAttribute('href');

      if (!href || href === '#') return;

      const routeId = this.normalizeRoute(href);

      if (!this.isValidRoute(routeId)) return;

      event.preventDefault();

      this.navigate(routeId);

    });

  }

/* ------------------------------------------------------------
   20. INITIALIZE ROUTER
------------------------------------------------------------ */

  init() {

    if (this.initialized) return;

    this.cacheElements();

    if (!this.elements.pageContent) {

      console.error(
        '[ASP INSIGHT] Router initialization failed: page-content not found.'
      );

      return;

    }

    this.initialContent =
      this.elements.pageContent.innerHTML;

    this.bindEvents();

    this.initialized = true;

    const initialRoute = this.getRouteFromURL();

    this.navigate(initialRoute, {
      updateURL: false
    });

    console.info(
      '[ASP INSIGHT] Router initialized successfully.',
      {
        routes: this.routes.length,
        currentRoute: this.currentRoute
      }
    );

  }

/* ------------------------------------------------------------
   21. ROUTER INFORMATION
------------------------------------------------------------ */

  getCurrentRoute() {

    return this.getRoute(this.currentRoute);

  }

  getAllRoutes() {

    return [...this.routes];

  }

  getRouteCount() {

    return this.routes.length;

  }

}

/* ------------------------------------------------------------
   22. GLOBAL ROUTER INSTANCE
------------------------------------------------------------ */

window.ASPRouter = ASPRouter;

window.ASP_ROUTER = new ASPRouter();

/* ------------------------------------------------------------
   23. ROUTER INITIALIZATION
------------------------------------------------------------ */

console.info(
  '[ASP INSIGHT] Routing system loaded.'
);
