
/* ============================================================
   ASP INSIGHT
   User Interface Components
   File: js/components.js
   Version: 1.0.0
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   1. COMPONENT MANAGER
------------------------------------------------------------ */

class ASPComponents {

  constructor() {

    this.initialized = false;

    this.elements = {};

    this.toastCounter = 0;

    this.searchIndex = [];

    this.notifications = [];

    this.currentDialog = null;

    this.searchTimer = null;

  }

/* ------------------------------------------------------------
   2. DOM ELEMENT CACHE
------------------------------------------------------------ */

  cacheElements() {

    const ids = [

      'sidebar',
      'sidebar-overlay',
      'sidebar-collapse',
      'mobile-menu',

      'theme-toggle',

      'global-search-trigger',
      'command-dialog',
      'command-search',
      'command-results',

      'app-dialog',
      'dialog-title',
      'dialog-body',
      'dialog-footer',

      'notification-trigger',
      'notification-drawer',
      'close-notifications',
      'notification-list',

      'toast-container',
      'live-region',

      'filter-platform',
      'filter-account',
      'filter-content-type',
      'filter-date-range',
      'apply-filters',
      'reset-filters',

      'refresh-data',
      'export-page',
      'profile-trigger',
      'current-year'

    ];

    ids.forEach(id => {

      this.elements[id] = document.getElementById(id);

    });

  }

/* ------------------------------------------------------------
   3. ICON RENDERING
------------------------------------------------------------ */

  refreshIcons(container = document) {

    if (
      window.lucide &&
      typeof window.lucide.createIcons === 'function'
    ) {

      window.lucide.createIcons({
        root: container
      });

    }

  }

/* ------------------------------------------------------------
   4. ACCESSIBILITY ANNOUNCEMENT
------------------------------------------------------------ */

  announce(message) {

    const region = this.elements['live-region'];

    if (!region) return;

    region.textContent = '';

    requestAnimationFrame(() => {

      region.textContent = String(message);

    });

  }

/* ------------------------------------------------------------
   5. TOAST NOTIFICATIONS
------------------------------------------------------------ */

  toast(message, type = 'info', duration = 4000) {

    const container = this.elements['toast-container'];

    if (!container) return null;

    const allowedTypes = [
      'success',
      'error',
      'warning',
      'info'
    ];

    const safeType = allowedTypes.includes(type)
      ? type
      : 'info';

    this.toastCounter += 1;

    const toast = document.createElement('div');

    toast.className = `toast toast-${safeType}`;

    toast.dataset.toastId = String(this.toastCounter);

    toast.setAttribute('role', 'status');

    const icon = document.createElement('span');

    icon.className = 'toast-icon';

    const iconNames = {
      success: 'check-circle',
      error: 'alert-circle',
      warning: 'alert-triangle',
      info: 'info'
    };

    icon.dataset.icon = iconNames[safeType];

    const content = document.createElement('div');

    content.className = 'toast-content';

    content.textContent = String(message);

    const close = document.createElement('button');

    close.type = 'button';

    close.className = 'toast-close';

    close.setAttribute('aria-label', 'Dismiss notification');

    close.dataset.icon = 'x';

    close.addEventListener('click', () => {

      toast.remove();

    });

    toast.append(icon, content, close);

    container.appendChild(toast);

    this.refreshIcons(toast);

    this.announce(message);

    const timeout = Math.max(1000, Number(duration) || 4000);

    window.setTimeout(() => {

      toast.remove();

    }, timeout);

    return toast;

  }

/* ------------------------------------------------------------
   6. DIALOG MANAGEMENT
------------------------------------------------------------ */

  openDialog(options = {}) {

    const dialog = this.elements['app-dialog'];

    if (!dialog) {

      this.toast('Dialog component is unavailable.', 'error');

      return false;

    }

    const title = this.elements['dialog-title'];

    const body = this.elements['dialog-body'];

    const footer = this.elements['dialog-footer'];

    if (title) {

      title.textContent = options.title || 'ASP INSIGHT';

    }

    if (body) {

      body.replaceChildren();

      if (options.content instanceof Node) {

        body.appendChild(options.content);

      } else if (options.html) {

        body.innerHTML = String(options.html);

      } else {

        const paragraph = document.createElement('p');

        paragraph.textContent = options.message || '';

        body.appendChild(paragraph);

      }

    }

    if (footer) {

      footer.replaceChildren();

      if (options.footer instanceof Node) {

        footer.appendChild(options.footer);

      }

    }

    this.currentDialog = dialog;

    if (!dialog.open) {

      dialog.showModal();

    }

    this.refreshIcons(dialog);

    return true;

  }

  closeDialog() {

    const dialog = this.elements['app-dialog'];

    if (!dialog || !dialog.open) return;

    dialog.close();

    this.currentDialog = null;

  }

/* ------------------------------------------------------------
   7. COMMAND PALETTE / GLOBAL SEARCH
------------------------------------------------------------ */

  buildSearchIndex() {

    this.searchIndex = window.ASP_CONFIG.ROUTES.map(route => ({

      id: route.ID,

      title: route.TITLE,

      description: route.DESCRIPTION,

      group: route.GROUP

    }));

  }

  openSearch() {

    const dialog = this.elements['command-dialog'];

    const input = this.elements['command-search'];

    if (!dialog) return;

    if (!dialog.open) {

      dialog.showModal();

    }

    if (input) {

      input.value = '';

      this.renderSearchResults('');

      window.setTimeout(() => input.focus(), 50);

    }

  }

  closeSearch() {

    const dialog = this.elements['command-dialog'];

    if (dialog && dialog.open) {

      dialog.close();

    }

  }

  renderSearchResults(query) {

    const container = this.elements['command-results'];

    if (!container) return;

    container.replaceChildren();

    const normalized = String(query)
      .trim()
      .toLowerCase();

    if (!normalized) {

      const empty = document.createElement('span');

      empty.className = 'command-empty';

      empty.textContent = 'Search across ASP INSIGHT.';

      container.appendChild(empty);

      return;

    }

    const results = this.searchIndex.filter(item => {

      return [

        item.title,
        item.description,
        item.group,
        item.id

      ].some(value => {

        return value.toLowerCase().includes(normalized);

      });

    }).slice(0, 12);

    if (!results.length) {

      const empty = document.createElement('div');

      empty.className = 'command-empty';

      empty.textContent = 'No matching pages found.';

      container.appendChild(empty);

      return;

    }

    results.forEach(route => {

      const button = document.createElement('button');

      button.type = 'button';

      button.className = 'command-result';

      button.dataset.route = route.id;

      const heading = document.createElement('strong');

      heading.textContent = route.title;

      const description = document.createElement('small');

      description.textContent = route.group;

      button.append(heading, description);

      button.addEventListener('click', () => {

        window.ASP_ROUTER.navigate(route.id);

        this.closeSearch();

      });

      container.appendChild(button);

    });

  }

/* ------------------------------------------------------------
   8. THEME MANAGEMENT
------------------------------------------------------------ */

  getSavedTheme() {

    try {

      const saved = localStorage.getItem(
        window.ASP_CONFIG.STORAGE.THEME
      );

      if (saved === 'light' || saved === 'dark') {

        return saved;

      }

    } catch (error) {

      console.warn(
        '[ASP INSIGHT] Theme storage unavailable.',
        error.message
      );

    }

    return window.ASP_CONFIG.DEFAULTS.THEME;

  }

  applyTheme(theme, save = true) {

    const safeTheme = theme === 'light'
      ? 'light'
      : 'dark';

    document.documentElement.dataset.theme = safeTheme;

    document.documentElement.style.colorScheme = safeTheme;

    if (save) {

      try {

        localStorage.setItem(
          window.ASP_CONFIG.STORAGE.THEME,
          safeTheme
        );

      } catch (error) {

        console.warn(
          '[ASP INSIGHT] Unable to save theme.',
          error.message
        );

      }

    }

    const button = this.elements['theme-toggle'];

    if (button) {

      button.setAttribute(
        'aria-label',
        safeTheme === 'dark'
          ? 'Switch to light theme'
          : 'Switch to dark theme'
      );

      button.title = safeTheme === 'dark'
        ? 'Switch to light theme'
        : 'Switch to dark theme';

    }

    window.dispatchEvent(

      new CustomEvent('asp:theme-change', {

        detail: {
          theme: safeTheme
        }

      })

    );

    return safeTheme;

  }

  toggleTheme() {

    const current =
      document.documentElement.dataset.theme || 'dark';

    const next = current === 'dark'
      ? 'light'
      : 'dark';

    this.applyTheme(next);

    this.toast(
      `Theme changed to ${next}.`,
      'success',
      2000
    );

    return next;

  }

/* ------------------------------------------------------------
   9. SIDEBAR MANAGEMENT
------------------------------------------------------------ */

  openSidebar() {

    const sidebar = this.elements['sidebar'];

    const overlay = this.elements['sidebar-overlay'];

    if (!sidebar) return;

    sidebar.classList.add('mobile-open');

    if (overlay) {

      overlay.classList.add('active');

      overlay.setAttribute('aria-hidden', 'false');

    }

    document.body.classList.add('sidebar-open');

  }

  closeSidebar() {

    const sidebar = this.elements['sidebar'];

    const overlay = this.elements['sidebar-overlay'];

    if (sidebar) {

      sidebar.classList.remove('mobile-open');

    }

    if (overlay) {

      overlay.classList.remove('active');

      overlay.setAttribute('aria-hidden', 'true');

    }

    document.body.classList.remove('sidebar-open');

  }

  toggleSidebarCollapse() {

    const sidebar = this.elements['sidebar'];

    if (!sidebar) return;

    const collapsed = sidebar.classList.toggle('collapsed');

    try {

      localStorage.setItem(
        window.ASP_CONFIG.STORAGE.SIDEBAR,
        collapsed ? 'collapsed' : 'expanded'
      );

    } catch (error) {

      console.warn(
        '[ASP INSIGHT] Sidebar preference unavailable.',
        error.message
      );

    }

    this.announce(
      collapsed ? 'Sidebar collapsed.' : 'Sidebar expanded.'
    );

  }

  restoreSidebarState() {

    try {

      const state = localStorage.getItem(
        window.ASP_CONFIG.STORAGE.SIDEBAR
      );

      if (state === 'collapsed') {

        this.elements['sidebar']?.classList.add('collapsed');

      }

    } catch (error) {

      console.warn(
        '[ASP INSIGHT] Unable to restore sidebar state.',
        error.message
      );

    }

  }

/* ------------------------------------------------------------
   10. NOTIFICATION DRAWER
------------------------------------------------------------ */

  openNotifications() {

    const drawer = this.elements['notification-drawer'];

    if (!drawer) return;

    drawer.classList.add('open');

    drawer.setAttribute('aria-hidden', 'false');

  }

  closeNotifications() {

    const drawer = this.elements['notification-drawer'];

    if (!drawer) return;

    drawer.classList.remove('open');

    drawer.setAttribute('aria-hidden', 'true');

  }

  addNotification(notification = {}) {

    const item = {

      id: `notification-${Date.now()}-${this.notifications.length}`,

      title: String(notification.title || 'Notification'),

      message: String(notification.message || ''),

      type: String(notification.type || 'info'),

      timestamp: new Date().toISOString(),

      read: false

    };

    this.notifications.unshift(item);

    this.renderNotifications();

    window.dispatchEvent(

      new CustomEvent('asp:notification', {

        detail: item

      })

    );

    return item;

  }

  renderNotifications() {

    const container = this.elements['notification-list'];

    if (!container) return;

    container.replaceChildren();

    if (!this.notifications.length) {

      const empty = document.createElement('div');

      empty.className = 'notification-empty';

      const title = document.createElement('strong');

      title.textContent = 'No notifications';

      const description = document.createElement('p');

      description.textContent =
        'Your workspace notifications will appear here.';

      empty.append(title, description);

      container.appendChild(empty);

      return;

    }

    this.notifications.forEach(item => {

      const article = document.createElement('article');

      article.className = 'notification-item';

      if (!item.read) {

        article.classList.add('unread');

      }

      const title = document.createElement('strong');

      title.textContent = item.title;

      const message = document.createElement('p');

      message.textContent = item.message;

      const time = document.createElement('small');

      time.textContent = new Date(
        item.timestamp
      ).toLocaleString();

      article.append(title, message, time);

      article.addEventListener('click', () => {

        item.read = true;

        this.renderNotifications();

      });

      container.appendChild(article);

    });

  }

/* ------------------------------------------------------------
   11. GLOBAL FILTER MANAGEMENT
------------------------------------------------------------ */

  getFilters() {

    return {

      platform:
        this.elements['filter-platform']?.value || 'all',

      account:
        this.elements['filter-account']?.value || 'all',

      contentType:
        this.elements['filter-content-type']?.value || 'all',

      dateRange:
        this.elements['filter-date-range']?.value || '30d'

    };

  }

  applyFilters() {

    const filters = this.getFilters();

    window.dispatchEvent(

      new CustomEvent('asp:filters-change', {

        detail: filters

      })

    );

    this.toast(
      'Global filters applied.',
      'success',
      2000
    );

    return filters;

  }

  resetFilters() {

    const defaults = window.ASP_CONFIG.DEFAULTS;

    if (this.elements['filter-platform']) {

      this.elements['filter-platform'].value =
        defaults.PLATFORM;

    }

    if (this.elements['filter-account']) {

      this.elements['filter-account'].value =
        defaults.ACCOUNT;

    }

    if (this.elements['filter-content-type']) {

      this.elements['filter-content-type'].value =
        defaults.CONTENT_TYPE;

    }

    if (this.elements['filter-date-range']) {

      this.elements['filter-date-range'].value =
        defaults.DATE_RANGE;

    }

    this.applyFilters();

    this.toast(
      'Filters have been reset.',
      'success',
      2000
    );

  }

/* ------------------------------------------------------------
   12. PROFILE MENU
------------------------------------------------------------ */

  toggleProfileMenu() {

    const existing = document.getElementById(
      'asp-profile-menu'
    );

    if (existing) {

      existing.remove();

      return;

    }

    const trigger = this.elements['profile-trigger'];

    if (!trigger) return;

    const menu = document.createElement('div');

    menu.id = 'asp-profile-menu';

    menu.className = 'profile-menu';

    menu.setAttribute('role', 'menu');

    const options = [

      {
        label: 'Administrator',
        action: () => {

          this.toast(
            'Administrator profile is currently displayed.',
            'info'
          );

        }

      },

      {
        label: 'Settings',
        action: () => {

          window.ASP_ROUTER.navigate('settings');

        }

      }

    ];

    options.forEach(option => {

      const button = document.createElement('button');

      button.type = 'button';

      button.textContent = option.label;

      button.setAttribute('role', 'menuitem');

      button.addEventListener('click', () => {

        option.action();

        menu.remove();

      });

      menu.appendChild(button);

    });

    trigger.parentElement?.appendChild(menu);

  }

/* ------------------------------------------------------------
   13. KEYBOARD SHORTCUTS
------------------------------------------------------------ */

  bindKeyboardShortcuts() {

    document.addEventListener('keydown', event => {

      const key = event.key.toLowerCase();

      if (
        (event.ctrlKey || event.metaKey) &&
        key === 'k'
      ) {

        event.preventDefault();

        this.openSearch();

      }

      if (key === 'escape') {

        this.closeSidebar();

        this.closeNotifications();

        document.getElementById('asp-profile-menu')?.remove();

      }

    });

  }

/* ------------------------------------------------------------
   14. GLOBAL CLICK EVENTS
------------------------------------------------------------ */

  bindGlobalEvents() {

    document.addEventListener('click', event => {

      const closeButton = event.target.closest(
        '[data-close-dialog]'
      );

      if (closeButton) {

        this.closeDialog();

      }

      const profileMenu = document.getElementById(
        'asp-profile-menu'
      );

      const profileTrigger = this.elements['profile-trigger'];

      if (
        profileMenu &&
        !profileMenu.contains(event.target) &&
        !profileTrigger?.contains(event.target)
      ) {

        profileMenu.remove();

      }

    });

  }

/* ------------------------------------------------------------
   15. BUTTON EVENT BINDINGS
------------------------------------------------------------ */

  bindControls() {

    this.elements['mobile-menu']?.addEventListener(
      'click',
      () => this.openSidebar()
    );

    this.elements['sidebar-overlay']?.addEventListener(
      'click',
      () => this.closeSidebar()
    );

    this.elements['sidebar-collapse']?.addEventListener(
      'click',
      () => this.toggleSidebarCollapse()
    );

    this.elements['theme-toggle']?.addEventListener(
      'click',
      () => this.toggleTheme()
    );

    this.elements['global-search-trigger']?.addEventListener(
      'click',
      () => this.openSearch()
    );

    this.elements['notification-trigger']?.addEventListener(
      'click',
      () => this.openNotifications()
    );

    this.elements['close-notifications']?.addEventListener(
      'click',
      () => this.closeNotifications()
    );

    this.elements['profile-trigger']?.addEventListener(
      'click',
      () => this.toggleProfileMenu()
    );

    this.elements['apply-filters']?.addEventListener(
      'click',
      () => this.applyFilters()
    );

    this.elements['reset-filters']?.addEventListener(
      'click',
      () => this.resetFilters()
    );

    this.elements['command-search']?.addEventListener(
      'input',
      event => {

        clearTimeout(this.searchTimer);

        this.searchTimer = window.setTimeout(() => {

          this.renderSearchResults(event.target.value);

        }, window.ASP_CONFIG.UI.SEARCH_DEBOUNCE);

      }
    );

    this.elements['command-search']?.addEventListener(
      'keydown',
      event => {

        if (event.key === 'Escape') {

          this.closeSearch();

        }

      }
    );

    this.elements['command-dialog']?.addEventListener(
      'click',
      event => {

        if (event.target === event.currentTarget) {

          this.closeSearch();

        }

      }
    );

    this.elements['app-dialog']?.addEventListener(
      'click',
      event => {

        if (event.target === event.currentTarget) {

          this.closeDialog();

        }

      }
    );

  }

/* ------------------------------------------------------------
   16. APPLICATION INITIALIZATION
------------------------------------------------------------ */

  init() {

    if (this.initialized) return;

    this.cacheElements();

    this.buildSearchIndex();

    this.applyTheme(this.getSavedTheme(), false);

    this.restoreSidebarState();

    this.bindControls();

    this.bindKeyboardShortcuts();

    this.bindGlobalEvents();

    this.renderNotifications();

    this.refreshIcons();

    this.updateCurrentYear();

    this.initialized = true;

    console.info(
      '[ASP INSIGHT] UI components initialized successfully.'
    );

  }

/* ------------------------------------------------------------
   17. FOOTER YEAR
------------------------------------------------------------ */

  updateCurrentYear() {

    const element = this.elements['current-year'];

    if (!element) return;

    element.textContent = String(
      new Date().getFullYear()
    );

  }

/* ------------------------------------------------------------
   18. COMPONENT DIAGNOSTICS
------------------------------------------------------------ */

  getDiagnostics() {

    return {

      initialized: this.initialized,

      searchPages: this.searchIndex.length,

      notifications: this.notifications.length,

      activeToasts: this.elements['toast-container']
        ?.children.length || 0,

      dialogOpen: Boolean(
        this.elements['app-dialog']?.open
      ),

      searchOpen: Boolean(
        this.elements['command-dialog']?.open
      ),

      timestamp: new Date().toISOString()

    };

  }

}

/* ------------------------------------------------------------
   19. GLOBAL COMPONENT INSTANCE
------------------------------------------------------------ */

window.ASPComponents = ASPComponents;

window.ASP_COMPONENTS = new ASPComponents();

/* ------------------------------------------------------------
   20. INITIALIZATION NOTICE
------------------------------------------------------------ */

console.info(
  '[ASP INSIGHT] Component system loaded.'
);
