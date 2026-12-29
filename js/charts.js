
/* =========================================================
   ASP INSIGHT — DATA VISUALIZATION ENGINE
   File: js/charts.js
   Version: 1.0.0
========================================================= */

"use strict";


class ASPCharts {

    constructor() {

        this.instances = new Map();

        this.palette = [
            "#C8A96B",
            "#2B2B2B",
            "#8A8A8A",
            "#1877F2",
            "#E1306C",
            "#16A085",
            "#8B5CF6"
        ];

        this.defaults = {
            height: 280,
            padding: 38,
            animation: true,
            showGrid: true,
            showLegend: true,
            showTooltip: true
        };

    }


    /* -----------------------------------------------------
       1. FORMATTERS
    ----------------------------------------------------- */

    formatNumber(value) {

        return new Intl.NumberFormat("en-US", {
            maximumFractionDigits: 2
        }).format(Number(value) || 0);

    }


    formatCompact(value) {

        return new Intl.NumberFormat("en-US", {
            notation: "compact",
            maximumFractionDigits: 1
        }).format(Number(value) || 0);

    }


    formatPercent(value) {

        return `${(Number(value) || 0).toFixed(1)}%`;

    }


    formatCurrency(value, currency = "PKR") {

        return new Intl.NumberFormat("en-PK", {
            style: "currency",
            currency,
            maximumFractionDigits: 0
        }).format(Number(value) || 0);

    }


    /* -----------------------------------------------------
       2. SVG UTILITIES
    ----------------------------------------------------- */

    createSVG(tag, attributes = {}) {

        const element = document.createElementNS(
            "http://www.w3.org/2000/svg",
            tag
        );

        Object.entries(attributes).forEach(
            ([key, value]) => {
                element.setAttribute(key, String(value));
            }
        );

        return element;

    }


    addText(svg, x, y, text, options = {}) {

        const element = this.createSVG("text", {
            x,
            y,
            fill: options.color || "#8A8A8A",
            "font-size": options.size || 11,
            "font-family": "Manrope, sans-serif",
            "text-anchor": options.anchor || "middle"
        });

        element.textContent = String(text ?? "");

        svg.appendChild(element);

        return element;

    }


    /* -----------------------------------------------------
       3. CHART CONTAINER
    ----------------------------------------------------- */

    createContainer(target, options = {}) {

        const element = typeof target === "string"
            ? document.querySelector(target)
            : target;

        if (!element) {
            throw new Error("Chart container not found.");
        }

        element.replaceChildren();

        const wrapper = document.createElement("div");

        wrapper.className = "asp-chart-wrapper";

        const svg = this.createSVG("svg", {
            viewBox: `0 0 800 ${options.height || this.defaults.height}`,
            width: "100%",
            height: options.height || this.defaults.height,
            role: "img",
            "aria-label": options.label || "Analytics chart"
        });

        svg.style.overflow = "visible";

        wrapper.appendChild(svg);

        element.appendChild(wrapper);

        this.instances.set(element, {
            wrapper,
            svg,
            type: options.type || "chart"
        });

        return {
            element,
            wrapper,
            svg
        };

    }


    /* -----------------------------------------------------
       4. GRID
    ----------------------------------------------------- */

    drawGrid(svg, options = {}) {

        if (options.showGrid === false) {
            return;
        }

        const width = 800;

        const height = options.height || 280;

        const padding = options.padding || 38;

        const count = options.lines || 5;

        for (let i = 0; i <= count; i++) {

            const y =
                padding +
                ((height - padding * 2) / count) * i;

            svg.appendChild(
                this.createSVG("line", {
                    x1: padding,
                    y1: y,
                    x2: width - padding,
                    y2: y,
                    stroke: "#E8E4DC",
                    "stroke-width": 1,
                    "stroke-dasharray": "4 5"
                })
            );

        }

    }


    /* -----------------------------------------------------
       5. LINE CHART
    ----------------------------------------------------- */

    line(target, datasets = [], options = {}) {

        const config = {
            ...this.defaults,
            ...options
        };

        const { svg } = this.createContainer(
            target,
            {
                ...config,
                type: "line"
            }
        );

        const width = 800;

        const height = config.height;

        const padding = config.padding;

        this.drawGrid(svg, config);

        const allValues = datasets.flatMap(
            dataset => dataset.data.map(
                point => Number(point.value) || 0
            )
        );

        const max = Math.max(1, ...allValues);

        const min = Math.min(0, ...allValues);

        const range = max - min || 1;

        const plotWidth = width - padding * 2;

        const plotHeight = height - padding * 2;

        datasets.forEach((dataset, datasetIndex) => {

            const color =
                dataset.color ||
                this.palette[
                    datasetIndex % this.palette.length
                ];

            const points = dataset.data.map(
                (point, index) => {

                    const x = padding +
                        (
                            index /
                            Math.max(1, dataset.data.length - 1)
                        ) * plotWidth;

                    const y = padding +
                        (
                            (max - Number(point.value)) /
                            range
                        ) * plotHeight;

                    return {
                        x,
                        y,
                        label: point.label,
                        value: Number(point.value) || 0
                    };

                }
            );

            if (!points.length) {
                return;
            }

            const path = points.map(
                (point, index) => {

                    return `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`;

                }
            ).join(" ");

            svg.appendChild(
                this.createSVG("path", {
                    d: path,
                    fill: "none",
                    stroke: color,
                    "stroke-width": 3,
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                })
            );

            points.forEach(point => {

                const circle = this.createSVG("circle", {
                    cx: point.x,
                    cy: point.y,
                    r: 4,
                    fill: color,
                    stroke: "#F7F7F5",
                    "stroke-width": 2
                });

                circle.appendChild(
                    this.createSVG("title")
                );

                circle.firstChild.textContent =
                    `${point.label}: ${this.formatNumber(point.value)}`;

                svg.appendChild(circle);

            });

            if (config.showLegend !== false) {

                this.addText(
                    svg,
                    width - padding - 60,
                    18 + datasetIndex * 18,
                    dataset.label || `Series ${datasetIndex + 1}`,
                    {
                        color,
                        size: 11
                    }
                );

            }

            points.forEach(point => {

                this.addText(
                    svg,
                    point.x,
                    height - 10,
                    point.label || "",
                    {
                        size: 10
                    }
                );

            });

        });

        return svg;

    }


    /* -----------------------------------------------------
       6. BAR CHART
    ----------------------------------------------------- */

    bar(target, data = [], options = {}) {

        const config = {
            ...this.defaults,
            ...options
        };

        const { svg } = this.createContainer(
            target,
            {
                ...config,
                type: "bar"
            }
        );

        const width = 800;

        const height = config.height;

        const padding = config.padding;

        this.drawGrid(svg, config);

        const max = Math.max(
            1,
            ...data.map(item => Number(item.value) || 0)
        );

        const plotWidth = width - padding * 2;

        const plotHeight = height - padding * 2;

        const slotWidth =
            plotWidth / Math.max(1, data.length);

        const barWidth = Math.min(
            42,
            slotWidth * 0.58
        );

        data.forEach((item, index) => {

            const value = Math.max(
                0,
                Number(item.value) || 0
            );

            const barHeight =
                (value / max) * plotHeight;

            const x =
                padding +
                index * slotWidth +
                (slotWidth - barWidth) / 2;

            const y =
                height - padding - barHeight;

            const color =
                item.color ||
                config.color ||
                this.palette[0];

            const rect = this.createSVG("rect", {
                x,
                y,
                width: barWidth,
                height: barHeight,
                rx: 5,
                fill: color
            });

            const title = this.createSVG("title");

            title.textContent =
                `${item.label}: ${this.formatNumber(value)}`;

            rect.appendChild(title);

            svg.appendChild(rect);

            this.addText(
                svg,
                x + barWidth / 2,
                height - 10,
                item.label || "",
                {
                    size: 10
                }
            );

            if (config.showValues) {

                this.addText(
                    svg,
                    x + barWidth / 2,
                    Math.max(12, y - 8),
                    this.formatCompact(value),
                    {
                        size: 10,
                        color: "#2B2B2B"
                    }
                );

            }

        });

        return svg;

    }


    /* -----------------------------------------------------
       7. DONUT CHART
    ----------------------------------------------------- */

    donut(target, data = [], options = {}) {

        const config = {
            ...this.defaults,
            ...options
        };

        const { svg } = this.createContainer(
            target,
            {
                ...config,
                type: "donut"
            }
        );

        const centerX = 400;

        const centerY = config.height / 2;

        const radius = Math.min(
            115,
            config.height * 0.36
        );

        const thickness = 24;

        const total = data.reduce(
            (sum, item) =>
                sum + Math.max(0, Number(item.value) || 0),
            0
        );

        if (!total) {

            this.addText(
                svg,
                centerX,
                centerY,
                "No Data",
                {
                    color: "#8A8A8A",
                    size: 15
                }
            );

            return svg;

        }

        let currentAngle = -Math.PI / 2;

        data.forEach((item, index) => {

            const value = Math.max(
                0,
                Number(item.value) || 0
            );

            const angle =
                (value / total) * Math.PI * 2;

            const endAngle =
                currentAngle + angle;

            const x1 =
                centerX + radius * Math.cos(currentAngle);

            const y1 =
                centerY + radius * Math.sin(currentAngle);

            const x2 =
                centerX + radius * Math.cos(endAngle);

            const y2 =
                centerY + radius * Math.sin(endAngle);

            const largeArc =
                angle > Math.PI ? 1 : 0;

            const path = [
                `M ${x1} ${y1}`,
                `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`
            ].join(" ");

            svg.appendChild(
                this.createSVG("path", {
                    d: path,
                    fill: "none",
                    stroke:
                        item.color ||
                        this.palette[index % this.palette.length],
                    "stroke-width": thickness,
                    "stroke-linecap": "butt"
                })
            );

            currentAngle = endAngle;

        });

        this.addText(
            svg,
            centerX,
            centerY - 5,
            this.formatCompact(total),
            {
                color: "#2B2B2B",
                size: 23
            }
        );

        this.addText(
            svg,
            centerX,
            centerY + 17,
            options.centerLabel || "Total",
            {
                size: 11
            }
        );

        return svg;

    }


    /* -----------------------------------------------------
       8. AREA CHART
    ----------------------------------------------------- */

    area(target, data = [], options = {}) {

        const config = {
            ...this.defaults,
            ...options
        };

        const { svg } = this.createContainer(
            target,
            {
                ...config,
                type: "area"
            }
        );

        const width = 800;

        const height = config.height;

        const padding = config.padding;

        this.drawGrid(svg, config);

        if (!data.length) {
            return svg;
        }

        const max = Math.max(
            1,
            ...data.map(item => Number(item.value) || 0)
        );

        const plotWidth = width - padding * 2;

        const plotHeight = height - padding * 2;

        const points = data.map((item, index) => {

            return {
                x: padding +
                    index /
                    Math.max(1, data.length - 1) *
                    plotWidth,

                y: padding +
                    (1 - Number(item.value) / max) *
                    plotHeight,

                label: item.label,
                value: Number(item.value) || 0
            };

        });

        const linePath = points.map(
            (point, index) =>
                `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        ).join(" ");

        const areaPath = [
            linePath,
            `L ${points[points.length - 1].x} ${height - padding}`,
            `L ${points[0].x} ${height - padding}`,
            "Z"
        ].join(" ");

        svg.appendChild(
            this.createSVG("path", {
                d: areaPath,
                fill: config.fillColor || "#C8A96B",
                opacity: 0.15
            })
        );

        svg.appendChild(
            this.createSVG("path", {
                d: linePath,
                fill: "none",
                stroke: config.color || "#C8A96B",
                "stroke-width": 3
            })
        );

        return svg;

    }


    /* -----------------------------------------------------
       9. SPARKLINE
    ----------------------------------------------------- */

    sparkline(target, values = [], options = {}) {

        const element = typeof target === "string"
            ? document.querySelector(target)
            : target;

        if (!element) {
            throw new Error("Sparkline container not found.");
        }

        const width = options.width || 120;

        const height = options.height || 38;

        const svg = this.createSVG("svg", {
            viewBox: `0 0 ${width} ${height}`,
            width: "100%",
            height
        });

        const max = Math.max(1, ...values);

        const min = Math.min(0, ...values);

        const range = max - min || 1;

        const points = values.map((value, index) => {

            return {
                x: index /
                    Math.max(1, values.length - 1) *
                    width,

                y: height -
                    ((value - min) / range) *
                    (height - 6) - 3
            };

        });

        const path = points.map(
            (point, index) =>
                `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        ).join(" ");

        svg.appendChild(
            this.createSVG("path", {
                d: path,
                fill: "none",
                stroke: options.color || "#C8A96B",
                "stroke-width": 2.5,
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
            })
        );

        element.replaceChildren(svg);

        return svg;

    }


    /* -----------------------------------------------------
       10. GAUGE CHART
    ----------------------------------------------------- */

    gauge(target, value, options = {}) {

        const config = {
            min: 0,
            max: 100,
            height: 200,
            color: "#C8A96B",
            ...options
        };

        const { svg } = this.createContainer(
            target,
            {
                height: config.height,
                type: "gauge"
            }
        );

        const centerX = 400;

        const centerY = config.height * 0.72;

        const radius = 85;

        const normalized = Math.max(
            0,
            Math.min(
                1,
                (value - config.min) /
                (config.max - config.min)
            )
        );

        const start = Math.PI;

        const end = Math.PI +
            normalized * Math.PI;

        const arc = (angle1, angle2) => {

            const x1 =
                centerX + radius * Math.cos(angle1);

            const y1 =
                centerY + radius * Math.sin(angle1);

            const x2 =
                centerX + radius * Math.cos(angle2);

            const y2 =
                centerY + radius * Math.sin(angle2);

            return [
                `M ${x1} ${y1}`,
                `A ${radius} ${radius} 0 0 1 ${x2} ${y2}`
            ].join(" ");

        };

        svg.appendChild(
            this.createSVG("path", {
                d: arc(start, Math.PI * 2),
                fill: "none",
                stroke: "#E8E4DC",
                "stroke-width": 15,
                "stroke-linecap": "round"
            })
        );

        svg.appendChild(
            this.createSVG("path", {
                d: arc(start, end),
                fill: "none",
                stroke: config.color,
                "stroke-width": 15,
                "stroke-linecap": "round"
            })
        );

        this.addText(
            svg,
            centerX,
            centerY - 15,
            `${Number(value).toFixed(1)}%`,
            {
                color: "#2B2B2B",
                size: 25
            }
        );

        this.addText(
            svg,
            centerX,
            centerY + 12,
            config.label || "Performance",
            {
                size: 12
            }
        );

        return svg;

    }


    /* -----------------------------------------------------
       11. DESTROY CHART
    ----------------------------------------------------- */

    destroy(target) {

        const element = typeof target === "string"
            ? document.querySelector(target)
            : target;

        if (!element) {
            return;
        }

        this.instances.delete(element);

        element.replaceChildren();

    }


    /* -----------------------------------------------------
       12. DESTROY ALL CHARTS
    ----------------------------------------------------- */

    destroyAll() {

        this.instances.forEach(instance => {
            instance.wrapper.remove();
        });

        this.instances.clear();

    }

}


/* ---------------------------------------------------------
   13. GLOBAL CHART INSTANCE
--------------------------------------------------------- */

window.ASP_CHARTS = new ASPCharts();


/* ---------------------------------------------------------
   14. INITIALIZATION
--------------------------------------------------------- */

console.info(
    "ASP INSIGHT Data Visualization Engine Loaded"
);
