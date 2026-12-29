
/* =========================================================
   ASP INSIGHT — UI COMPONENTS ENGINE
   File: js/components.js
   Version: 1.0.0
========================================================= */

"use strict";


/* ---------------------------------------------------------
   1. COMPONENT ENGINE
--------------------------------------------------------- */

class ASPComponents {

    constructor() {

        this.activeModals = new Map();

        this.activeDropdowns = new Set();

        this.toastQueue = [];

        this.toastContainer = null;

        this.modalContainer = null;

        this.initialized = false;

    }


    /* -----------------------------------------------------
       2. HTML ESCAPING
    ----------------------------------------------------- */

    escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );

    }


    /* -----------------------------------------------------
       3. ELEMENT SELECTOR
    ----------------------------------------------------- */

    $(selector, parent = document) {

        return parent.querySelector(selector);

    }


    $$(selector, parent = document) {

        return Array.from(
            parent.querySelectorAll(selector)
        );

    }


    /* -----------------------------------------------------
       4. ELEMENT CREATOR
    ----------------------------------------------------- */

    createElement(tag, options = {}) {

        const element =
            document.createElement(tag);

        if (options.className) {
            element.className = options.className;
        }

        if (options.id) {
            element.id = options.id;
        }

        if (options.text !== undefined) {
            element.textContent = options.text;
        }

        if (options.attributes) {

            Object.entries(options.attributes).forEach(
                ([name, value]) => {

                    if (value !== null && value !== undefined) {

                        element.setAttribute(
                            name,
                            String(value)
                        );

                    }

                }
            );

        }

        if (options.children) {

            options.children.forEach(child => {

                if (child instanceof Node) {
                    element.appendChild(child);
                }

            });

        }

        return element;

    }


    /* -----------------------------------------------------
       5. INITIALIZATION
    ----------------------------------------------------- */

    init() {

        if (this.initialized) {
            return;
        }

        this.createToastContainer();

        this.createModalContainer();

        this.bindGlobalEvents();

        this.initialized = true;

        console.info(
            "ASP INSIGHT Components Engine Initialized"
        );

    }


    /* -----------------------------------------------------
       6. TOAST CONTAINER
    ----------------------------------------------------- */

    createToastContainer() {

        let container = this.$(
            "#asp-toast-container"
        );

        if (!container) {

            container = this.createElement(
                "div",
                {
                    id: "asp-toast-container",
                    className: "toast-container",
                    attributes: {
                        "aria-live": "polite",
                        "aria-atomic": "false"
                    }
                }
            );

            document.body.appendChild(container);

        }

        this.toastContainer = container;

    }


    /* -----------------------------------------------------
       7. TOAST NOTIFICATIONS
    ----------------------------------------------------- */

    toast(message, type = "info", duration = 4500) {

        if (!this.toastContainer) {
            this.createToastContainer();
        }

        const allowedTypes = [
            "success",
            "error",
            "warning",
            "info"
        ];

        if (!allowedTypes.includes(type)) {
            type = "info";
        }

        const icons = {
            success: "✓",
            error: "×",
            warning: "!",
            info: "i"
        };

        const toast = this.createElement(
            "div",
            {
                className: `toast toast-${type}`,
                attributes: {
                    role: type === "error"
                        ? "alert"
                        : "status"
                }
            }
        );

        const icon = this.createElement(
            "span",
            {
                className: "toast-icon",
                text: icons[type]
            }
        );

        const content = this.createElement(
            "div",
            {
                className: "toast-content",
                text: message
            }
        );

        const close = this.createElement(
            "button",
            {
                className: "toast-close",
                text: "×",
                attributes: {
                    type: "button",
                    "aria-label": "Close notification"
                }
            }
        );

        close.addEventListener(
            "click",
            () => this.removeToast(toast)
        );

        toast.append(
            icon,
            content,
            close
        );

        this.toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add("show");
        });

        const timeout = Math.max(
            0,
            Number(duration) || 0
        );

        if (timeout > 0) {

            toast._timeout = setTimeout(
                () => this.removeToast(toast),
                timeout
            );

        }

        return toast;

    }


    removeToast(toast) {

        if (!toast || !toast.isConnected) {
            return;
        }

        clearTimeout(toast._timeout);

        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 250);

    }


    success(message, duration) {
        return this.toast(message, "success", duration);
    }


    error(message, duration) {
        return this.toast(message, "error", duration);
    }


    warning(message, duration) {
        return this.toast(message, "warning", duration);
    }


    info(message, duration) {
        return this.toast(message, "info", duration);
    }


    /* -----------------------------------------------------
       8. MODAL CONTAINER
    ----------------------------------------------------- */

    createModalContainer() {

        let container = this.$(
            "#asp-modal-container"
        );

        if (!container) {

            container = this.createElement(
                "div",
                {
                    id: "asp-modal-container",
                    className: "modal-container"
                }
            );

            document.body.appendChild(container);

        }

        this.modalContainer = container;

    }


    /* -----------------------------------------------------
       9. OPEN MODAL
    ----------------------------------------------------- */

    openModal(options = {}) {

        if (!this.modalContainer) {
            this.createModalContainer();
        }

        const id = options.id ||
            `modal-${Date.now()}-${Math.random()
                .toString(36)
                .slice(2, 8)}`;

        if (this.activeModals.has(id)) {
            return this.activeModals.get(id);
        }

        const overlay = this.createElement(
            "div",
            {
                className: "modal-overlay"
            }
        );

        const modal = this.createElement(
            "section",
            {
                className: `modal ${options.size || "medium"}`,
                attributes: {
                    role: "dialog",
                    "aria-modal": "true",
                    "aria-labelledby": `${id}-title`
                }
            }
        );

        const header = this.createElement(
            "header",
            {
                className: "modal-header"
            }
        );

        const title = this.createElement(
            "h2",
            {
                className: "modal-title",
                id: `${id}-title`,
                text: options.title || "Dialog"
            }
        );

        const closeButton = this.createElement(
            "button",
            {
                className: "modal-close",
                text: "×",
                attributes: {
                    type: "button",
                    "aria-label": "Close dialog"
                }
            }
        );

        const body = this.createElement(
            "div",
            {
                className: "modal-body"
            }
        );

        const footer = this.createElement(
            "footer",
            {
                className: "modal-footer"
            }
        );

        if (options.content instanceof Node) {

            body.appendChild(options.content);

        } else if (options.content !== undefined) {

            body.textContent = String(options.content);

        }

        if (Array.isArray(options.actions)) {

            options.actions.forEach(action => {

                const button = this.button({
                    label: action.label,
                    variant: action.variant || "secondary",
                    onClick: () => {

                        if (typeof action.onClick === "function") {
                            action.onClick();
                        }

                        if (action.close !== false) {
                            this.closeModal(id);
                        }

                    }
                });

                footer.appendChild(button);

            });

        }

        header.append(
            title,
            closeButton
        );

        modal.append(
            header,
            body
        );

        if (options.actions?.length) {
            modal.appendChild(footer);
        }

        overlay.appendChild(modal);

        this.modalContainer.appendChild(overlay);

        const close = () => this.closeModal(id);

        closeButton.addEventListener("click", close);

        if (options.closeOnBackdrop !== false) {

            overlay.addEventListener("click", event => {

                if (event.target === overlay) {
                    close();
                }

            });

        }

        this.activeModals.set(id, {
            overlay,
            modal,
            close,
            previousFocus: document.activeElement
        });

        requestAnimationFrame(() => {
            overlay.classList.add("show");
            modal.classList.add("show");
            closeButton.focus();
        });

        return {
            id,
            overlay,
            modal,
            body,
            footer,
            close
        };

    }


    /* -----------------------------------------------------
       10. CLOSE MODAL
    ----------------------------------------------------- */

    closeModal(id) {

        const instance =
            this.activeModals.get(id);

        if (!instance) {
            return;
        }

        instance.overlay.classList.remove("show");

        instance.modal.classList.remove("show");

        setTimeout(() => {

            instance.overlay.remove();

            if (instance.previousFocus?.isConnected) {
                instance.previousFocus.focus();
            }

        }, 250);

        this.activeModals.delete(id);

    }


    closeAllModals() {

        Array.from(
            this.activeModals.keys()
        ).forEach(id => {
            this.closeModal(id);
        });

    }


    /* -----------------------------------------------------
       11. BUTTON COMPONENT
    ----------------------------------------------------- */

    button(options = {}) {

        const button = this.createElement(
            "button",
            {
                className: [
                    "btn",
                    `btn-${options.variant || "primary"}`,
                    options.size ? `btn-${options.size}` : "",
                    options.className || ""
                ].filter(Boolean).join(" ")
            }
        );

        button.type = options.type || "button";

        button.disabled = Boolean(options.disabled);

        if (options.icon) {

            const icon = this.createElement(
                "span",
                {
                    className: "btn-icon",
                    text: options.icon
                }
            );

            button.appendChild(icon);

        }

        const label = this.createElement(
            "span",
            {
                className: "btn-label",
                text: options.label || "Button"
            }
        );

        button.appendChild(label);

        if (typeof options.onClick === "function") {

            button.addEventListener(
                "click",
                options.onClick
            );

        }

        return button;

    }


    /* -----------------------------------------------------
       12. BADGE COMPONENT
    ----------------------------------------------------- */

    badge(label, type = "default") {

        const allowed = [
            "default",
            "success",
            "danger",
            "warning",
            "info",
            "gold"
        ];

        if (!allowed.includes(type)) {
            type = "default";
        }

        return this.createElement(
            "span",
            {
                className: `badge badge-${type}`,
                text: label
            }
        );

    }


    /* -----------------------------------------------------
       13. CARD COMPONENT
    ----------------------------------------------------- */

    card(options = {}) {

        const card = this.createElement(
            "section",
            {
                className: [
                    "card",
                    options.className || ""
                ].filter(Boolean).join(" ")
            }
        );

        if (options.title || options.subtitle) {

            const header = this.createElement(
                "header",
                {
                    className: "card-header"
                }
            );

            const heading = this.createElement(
                "div",
                {
                    className: "card-heading"
                }
            );

            if (options.title) {

                heading.appendChild(
                    this.createElement("h3", {
                        className: "card-title",
                        text: options.title
                    })
                );

            }

            if (options.subtitle) {

                heading.appendChild(
                    this.createElement("p", {
                        className: "card-subtitle",
                        text: options.subtitle
                    })
                );

            }

            header.appendChild(heading);

            if (options.headerAction instanceof Node) {
                header.appendChild(options.headerAction);
            }

            card.appendChild(header);

        }

        const body = this.createElement(
            "div",
            {
                className: "card-body"
            }
        );

        if (options.content instanceof Node) {
            body.appendChild(options.content);
        }

        card.appendChild(body);

        return card;

    }


    /* -----------------------------------------------------
       14. EMPTY STATE
    ----------------------------------------------------- */

    emptyState(options = {}) {

        const container = this.createElement(
            "div",
            {
                className: "empty-state"
            }
        );

        const icon = this.createElement(
            "div",
            {
                className: "empty-state-icon",
                text: options.icon || "◇"
            }
        );

        const title = this.createElement(
            "h3",
            {
                className: "empty-state-title",
                text: options.title || "No Data Available"
            }
        );

        const description = this.createElement(
            "p",
            {
                className: "empty-state-description",
                text: options.description ||
                    "There is currently no information to display."
            }
        );

        container.append(
            icon,
            title,
            description
        );

        if (options.action) {

            container.appendChild(
                this.button(options.action)
            );

        }

        return container;

    }


    /* -----------------------------------------------------
       15. LOADING INDICATOR
    ----------------------------------------------------- */

    loader(options = {}) {

        const container = this.createElement(
            "div",
            {
                className: `loading-state ${options.className || ""}`
            }
        );

        const spinner = this.createElement(
            "div",
            {
                className: "loading-spinner",
                attributes: {
                    role: "status",
                    "aria-label": "Loading"
                }
            }
        );

        container.appendChild(spinner);

        if (options.message) {

            container.appendChild(
                this.createElement("p", {
                    className: "loading-message",
                    text: options.message
                })
            );

        }

        return container;

    }


    /* -----------------------------------------------------
       16. SKELETON LOADER
    ----------------------------------------------------- */

    skeleton(options = {}) {

        const count = Math.max(
            1,
            Math.min(
                Number(options.count) || 1,
                30
            )
        );

        const container = this.createElement(
            "div",
            {
                className: options.className ||
                    "skeleton-container"
            }
        );

        for (let index = 0; index < count; index++) {

            container.appendChild(
                this.createElement(
                    "div",
                    {
                        className: `skeleton skeleton-${options.type || "text"}`
                    }
                )
            );

        }

        return container;

    }


    /* -----------------------------------------------------
       17. PROGRESS BAR
    ----------------------------------------------------- */

    progress(options = {}) {

        const value = Math.max(
            0,
            Math.min(
                Number(options.value) || 0,
                100
            )
        );

        const container = this.createElement(
            "div",
            {
                className: "progress-container"
            }
        );

        const track = this.createElement(
            "div",
            {
                className: "progress-track",
                attributes: {
                    role: "progressbar",
                    "aria-valuemin": "0",
                    "aria-valuemax": "100",
                    "aria-valuenow": String(value)
                }
            }
        );

        const fill = this.createElement(
            "div",
            {
                className: `progress-fill ${options.color || ""}`
            }
        );

        fill.style.width = `${value}%`;

        track.appendChild(fill);

        container.appendChild(track);

        if (options.showValue) {

            container.appendChild(
                this.createElement("span", {
                    className: "progress-value",
                    text: `${value}%`
                })
            );

        }

        return container;

    }


    /* -----------------------------------------------------
       18. DROPDOWN COMPONENT
    ----------------------------------------------------- */

    dropdown(options = {}) {

        const container = this.createElement(
            "div",
            {
                className: "dropdown"
            }
        );

        const trigger = this.button({
            label: options.label || "Options",
            variant: "secondary",
            className: "dropdown-trigger"
        });

        const menu = this.createElement(
            "div",
            {
                className: "dropdown-menu",
                attributes: {
                    role: "menu"
                }
            }
        );

        (options.items || []).forEach(item => {

            const button = this.createElement(
                "button",
                {
                    className: "dropdown-item",
                    text: item.label,
                    attributes: {
                        type: "button",
                        role: "menuitem"
                    }
                }
            );

            if (item.disabled) {
                button.disabled = true;
            }

            button.addEventListener("click", () => {

                if (typeof item.onClick === "function") {
                    item.onClick();
                }

                menu.classList.remove("open");

                container.classList.remove("active");

            });

            menu.appendChild(button);

        });

        trigger.addEventListener("click", event => {

            event.stopPropagation();

            const isOpen =
                menu.classList.contains("open");

            this.closeAllDropdowns();

            if (!isOpen) {

                menu.classList.add("open");

                container.classList.add("active");

                this.activeDropdowns.add(menu);

            }

        });

        container.append(
            trigger,
            menu
        );

        return container;

    }


    closeAllDropdowns() {

        this.activeDropdowns.forEach(menu => {
            menu.classList.remove("open");
        });

        this.activeDropdowns.clear();

        this.$$(".dropdown.active").forEach(dropdown => {
            dropdown.classList.remove("active");
        });

    }


    /* -----------------------------------------------------
       19. TABS COMPONENT
    ----------------------------------------------------- */

    tabs(options = {}) {

        const container = this.createElement(
            "div",
            {
                className: "tabs-component"
            }
        );

        const navigation = this.createElement(
            "div",
            {
                className: "tabs-navigation",
                attributes: {
                    role: "tablist"
                }
            }
        );

        const content = this.createElement(
            "div",
            {
                className: "tabs-content"
            }
        );

        const items = options.items || [];

        const initialIndex = Math.max(
            0,
            items.findIndex(
                item => item.id === options.active
            )
        );

        const panels = [];

        const activate = index => {

            items.forEach((item, currentIndex) => {

                const active =
                    currentIndex === index;

                const tab = navigation.children[currentIndex];

                tab.classList.toggle("active", active);

                tab.setAttribute(
                    "aria-selected",
                    String(active)
                );

                panels[currentIndex].hidden = !active;

            });

            if (typeof options.onChange === "function") {
                options.onChange(items[index], index);
            }

        };

        items.forEach((item, index) => {

            const tab = this.createElement(
                "button",
                {
                    className: "tab-button",
                    text: item.label,
                    attributes: {
                        type: "button",
                        role: "tab",
                        "aria-selected": "false"
                    }
                }
            );

            const panel = this.createElement(
                "div",
                {
                    className: "tab-panel",
                    attributes: {
                        role: "tabpanel"
                    }
                }
            );

            if (item.content instanceof Node) {
                panel.appendChild(item.content);
            }

            tab.addEventListener(
                "click",
                () => activate(index)
            );

            navigation.appendChild(tab);

            content.appendChild(panel);

            panels.push(panel);

        });

        container.append(
            navigation,
            content
        );

        if (items.length) {
            activate(initialIndex);
        }

        return container;

    }


    /* -----------------------------------------------------
       20. TABLE COMPONENT
    ----------------------------------------------------- */

    table(options = {}) {

        const wrapper = this.createElement(
            "div",
            {
                className: "table-wrapper"
            }
        );

        const table = this.createElement(
            "table",
            {
                className: "data-table"
            }
        );

        const thead = this.createElement("thead");

        const headerRow = this.createElement("tr");

        (options.columns || []).forEach(column => {

            const th = this.createElement(
                "th",
                {
                    text: column.label || column.key
                }
            );

            if (column.align) {
                th.style.textAlign = column.align;
            }

            headerRow.appendChild(th);

        });

        thead.appendChild(headerRow);

        const tbody = this.createElement("tbody");

        const rows = options.data || [];

        rows.forEach(row => {

            const tr = this.createElement("tr");

            (options.columns || []).forEach(column => {

                const td = this.createElement("td");

                const value = row[column.key];

                if (typeof column.render === "function") {

                    const rendered = column.render(
                        value,
                        row
                    );

                    if (rendered instanceof Node) {
                        td.appendChild(rendered);
                    } else {
                        td.textContent = String(rendered ?? "");
                    }

                } else {

                    td.textContent = String(value ?? "");

                }

                tr.appendChild(td);

            });

            tbody.appendChild(tr);

        });

        if (!rows.length) {

            const tr = this.createElement("tr");

            const td = this.createElement(
                "td",
                {
                    text: options.emptyMessage ||
                        "No records found."
                }
            );

            td.colSpan = Math.max(
                1,
                options.columns?.length || 1
            );

            tr.appendChild(td);

            tbody.appendChild(tr);

        }

        table.append(
            thead,
            tbody
        );

        wrapper.appendChild(table);

        return wrapper;

    }


    /* -----------------------------------------------------
       21. PAGINATION
    ----------------------------------------------------- */

    pagination(options = {}) {

        const total = Math.max(
            0,
            Number(options.total) || 0
        );

        const pageSize = Math.max(
            1,
            Number(options.pageSize) || 25
        );

        const totalPages = Math.max(
            1,
            Math.ceil(total / pageSize)
        );

        let currentPage = Math.min(
            totalPages,
            Math.max(
                1,
                Number(options.page) || 1
            )
        );

        const container = this.createElement(
            "div",
            {
                className: "pagination"
            }
        );

        const info = this.createElement(
            "span",
            {
                className: "pagination-info"
            }
        );

        const controls = this.createElement(
            "div",
            {
                className: "pagination-controls"
            }
        );

        const update = () => {

            const start = total
                ? (currentPage - 1) * pageSize + 1
                : 0;

            const end = Math.min(
                currentPage * pageSize,
                total
            );

            info.textContent =
                `${start}-${end} of ${total}`;

            controls.replaceChildren();

            const previous = this.button({
                label: "Previous",
                variant: "secondary",
                size: "small",
                disabled: currentPage <= 1,
                onClick: () => {
                    changePage(currentPage - 1);
                }
            });

            const next = this.button({
                label: "Next",
                variant: "secondary",
                size: "small",
                disabled: currentPage >= totalPages,
                onClick: () => {
                    changePage(currentPage + 1);
                }
            });

            const pageLabel = this.createElement(
                "span",
                {
                    className: "pagination-current",
                    text: `${currentPage} / ${totalPages}`
                }
            );

            controls.append(
                previous,
                pageLabel,
                next
            );

        };

        const changePage = page => {

            currentPage = Math.min(
                totalPages,
                Math.max(1, page)
            );

            update();

            if (typeof options.onChange === "function") {
                options.onChange(currentPage);
            }

        };

        container.append(
            info,
            controls
        );

        update();

        return container;

    }


    /* -----------------------------------------------------
       22. GLOBAL EVENTS
    ----------------------------------------------------- */

    bindGlobalEvents() {

        document.addEventListener(
            "click",
            event => {

                if (!event.target.closest(".dropdown")) {
                    this.closeAllDropdowns();
                }

            }
        );

        document.addEventListener(
            "keydown",
            event => {

                if (event.key === "Escape") {

                    const modalIds = Array.from(
                        this.activeModals.keys()
                    );

                    if (modalIds.length) {
                        this.closeModal(
                            modalIds[modalIds.length - 1]
                        );
                    }

                    this.closeAllDropdowns();

                }

            }
        );

    }


    /* -----------------------------------------------------
       23. DESTROY COMPONENT ENGINE
    ----------------------------------------------------- */

    destroy() {

        this.closeAllModals();

        this.closeAllDropdowns();

        this.toastContainer?.remove();

        this.modalContainer?.remove();

        this.activeModals.clear();

        this.initialized = false;

    }

}


/* ---------------------------------------------------------
   24. GLOBAL COMPONENT INSTANCE
--------------------------------------------------------- */

window.ASP_COMPONENTS = new ASPComponents();


/* ---------------------------------------------------------
   25. INITIALIZATION
--------------------------------------------------------- */

console.info(
    "ASP INSIGHT UI Components Engine Loaded"
);
