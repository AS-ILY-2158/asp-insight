
/* ============================================================
   ASP INSIGHT
   Charts Engine
   File: js/charts.js
   Version: 1.0.0
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   1. CHART ENGINE
------------------------------------------------------------ */

class ASPCharts {

  constructor() {

    this.initialized = false;

    this.instances = new Map();

    this.defaults = {

      height: 280,

      padding: {
        top: 20,
        right: 20,
        bottom: 42,
        left: 48
      },

      gridLines: 4,

      fontFamily: 'Manrope, sans-serif',

      colors: [
        '#C8A96B',
        '#7C91B5',
        '#6DAB91',
        '#B58BC7',
        '#D18B78',
        '#7FA8B9'
      ]

    };

  }

/* ------------------------------------------------------------
   2. UTILITIES
------------------------------------------------------------ */

  getElement(target) {

    if (typeof target === 'string') {

      return document.querySelector(target);

    }

    if (target instanceof Element) {

      return target;

    }

    return null;

  }

  createSVG(width, height) {

    const svg = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'svg'
    );

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

    svg.setAttribute('width', '100%');

    svg.setAttribute('height', '100%');

    svg.setAttribute('role', 'img');

    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    return svg;

  }

  element(name, attributes = {}) {

    const node = document.createElementNS(
      'http://www.w3.org/2000/svg',
      name
    );

    Object.entries(attributes).forEach(([key, value]) => {

      if (value !== undefined && value !== null) {

        node.setAttribute(key, String(value));

      }

    });

    return node;

  }

  addText(svg, x, y, value, options = {}) {

    const text = this.element('text', {

      x,
      y,

      fill: options.color || 'currentColor',

      'font-size': options.size || 10,

      'font-family': this.defaults.fontFamily,

      'text-anchor': options.anchor || 'middle',

      'font-weight': options.weight || 500

    });

    text.textContent = String(value);

    svg.appendChild(text);

    return text;

  }

  getColors(options = {}) {

    return options.colors || this.defaults.colors;

  }

  getThemeColors() {

    const styles = getComputedStyle(
      document.documentElement
    );

    return {

      text: styles.getPropertyValue('--text-secondary').trim()
        || '#999999',

      grid: styles.getPropertyValue('--border-subtle').trim()
        || '#343434',

      background: styles.getPropertyValue('--surface-card').trim()
        || '#202020'

    };

  }

  validateData(data) {

    return Array.isArray(data) &&
      data.length > 0 &&
      data.every(item => {

        return item &&
          typeof item === 'object' &&
          Number.isFinite(Number(item.value));

      });

  }

  showEmpty(container, message = 'No chart data available') {

    container.replaceChildren();

    const empty = document.createElement('div');

    empty.className = 'chart-empty-state';

    empty.textContent = message;

    container.appendChild(empty);

  }

  prepare(container, width, height) {

    container.replaceChildren();

    container.classList.add('asp-chart-container');

    const svg = this.createSVG(width, height);

    container.appendChild(svg);

    return svg;

  }

  register(id, type, container, data) {

    this.instances.set(id, {

      id,

      type,

      container,

      data,

      updatedAt: new Date().toISOString()

    });

  }

/* ------------------------------------------------------------
   3. BAR CHART
------------------------------------------------------------ */

  renderBarChart(target, data, options = {}) {

    const container = this.getElement(target);

    if (!container) return null;

    if (!this.validateData(data)) {

      this.showEmpty(container);

      return null;

    }

    const width = options.width || 640;

    const height = options.height || this.defaults.height;

    const padding = {
      ...this.defaults.padding,
      ...(options.padding || {})
    };

    const plotWidth = width - padding.left - padding.right;

    const plotHeight = height - padding.top - padding.bottom;

    const maxValue = Math.max(
      1,
      ...data.map(item => Number(item.value))
    );

    const svg = this.prepare(container, width, height);

    const theme = this.getThemeColors();

    const colors = this.getColors(options);

    const slotWidth = plotWidth / data.length;

    const barWidth = Math.min(
      options.barWidth || 38,
      slotWidth * 0.65
    );

    const scaleMax = maxValue * 1.15;

    for (let i = 0; i <= this.defaults.gridLines; i++) {

      const y = padding.top +
        plotHeight * (i / this.defaults.gridLines);

      const line = this.element('line', {

        x1: padding.left,

        y1: y,

        x2: width - padding.right,

        y2: y,

        stroke: theme.grid,

        'stroke-width': 1

      });

      svg.appendChild(line);

      const value = scaleMax *
        (1 - i / this.defaults.gridLines);

      this.addText(
        svg,
        padding.left - 8,
        y + 3,
        this.formatValue(value),
        {
          anchor: 'end',
          color: theme.text,
          size: 9
        }
      );

    }

    data.forEach((item, index) => {

      const value = Number(item.value);

      const barHeight = (value / scaleMax) * plotHeight;

      const x = padding.left +
        slotWidth * index +
        (slotWidth - barWidth) / 2;

      const y = padding.top +
        plotHeight -
        barHeight;

      const rect = this.element('rect', {

        x,

        y,

        width: barWidth,

        height: Math.max(0, barHeight),

        rx: 5,

        fill: item.color || colors[index % colors.length]

      });

      const title = this.element('title');

      title.textContent =
        `${item.label || 'Item'}: ${this.formatValue(value)}`;

      rect.appendChild(title);

      svg.appendChild(rect);

      this.addText(
        svg,
        x + barWidth / 2,
        height - 15,
        item.label || '',
        {
          color: theme.text,
          size: 9
        }
      );

      if (options.showValues !== false) {

        this.addText(
          svg,
          x + barWidth / 2,
          Math.max(12, y - 7),
          this.formatValue(value),
          {
            color: theme.text,
            size: 9,
            weight: 600
          }
        );

      }

    });

    const id = options.id || `bar-${Date.now()}`;

    this.register(id, 'bar', container, data);

    return svg;

  }

/* ------------------------------------------------------------
   4. LINE CHART
------------------------------------------------------------ */

  renderLineChart(target, data, options = {}) {

    const container = this.getElement(target);

    if (!container) return null;

    if (!this.validateData(data)) {

      this.showEmpty(container);

      return null;

    }

    const width = options.width || 640;

    const height = options.height || this.defaults.height;

    const padding = {
      ...this.defaults.padding,
      ...(options.padding || {})
    };

    const plotWidth = width - padding.left - padding.right;

    const plotHeight = height - padding.top - padding.bottom;

    const values = data.map(item => Number(item.value));

    const maxValue = Math.max(1, ...values);

    const minValue = Math.min(0, ...values);

    const range = Math.max(1, maxValue - minValue);

    const svg = this.prepare(container, width, height);

    const theme = this.getThemeColors();

    const color = options.color || this.defaults.colors[0];

    for (let i = 0; i <= this.defaults.gridLines; i++) {

      const y = padding.top +
        plotHeight * (i / this.defaults.gridLines);

      svg.appendChild(this.element('line', {

        x1: padding.left,

        y1: y,

        x2: width - padding.right,

        y2: y,

        stroke: theme.grid,

        'stroke-width': 1

      }));

      const value = maxValue -
        range * (i / this.defaults.gridLines);

      this.addText(
        svg,
        padding.left - 8,
        y + 3,
        this.formatValue(value),
        {
          anchor: 'end',
          color: theme.text,
          size: 9
        }
      );

    }

    const points = data.map((item, index) => {

      const x = data.length === 1
        ? padding.left + plotWidth / 2
        : padding.left +
          (index / (data.length - 1)) * plotWidth;

      const y = padding.top +
        plotHeight -
        ((Number(item.value) - minValue) / range) * plotHeight;

      return {
        x,
        y,
        item
      };

    });

    const pathData = points.map((point, index) => {

      return `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`;

    }).join(' ');

    const path = this.element('path', {

      d: pathData,

      fill: 'none',

      stroke: color,

      'stroke-width': 2.5,

      'stroke-linecap': 'round',

      'stroke-linejoin': 'round'

    });

    svg.appendChild(path);

    points.forEach(point => {

      const circle = this.element('circle', {

        cx: point.x,

        cy: point.y,

        r: 4,

        fill: color,

        stroke: theme.background,

        'stroke-width': 2

      });

      const title = this.element('title');

      title.textContent =
        `${point.item.label || 'Point'}: ${this.formatValue(point.item.value)}`;

      circle.appendChild(title);

      svg.appendChild(circle);

      this.addText(
        svg,
        point.x,
        height - 15,
        point.item.label || '',
        {
          color: theme.text,
          size: 9
        }
      );

    });

    const id = options.id || `line-${Date.now()}`;

    this.register(id, 'line', container, data);

    return svg;

  }

/* ------------------------------------------------------------
   5. DONUT CHART
------------------------------------------------------------ */

  renderDonutChart(target, data, options = {}) {

    const container = this.getElement(target);

    if (!container) return null;

    if (!this.validateData(data)) {

      this.showEmpty(container);

      return null;

    }

    const total = data.reduce((sum, item) => {

      return sum + Math.max(0, Number(item.value));

    }, 0);

    if (total <= 0) {

      this.showEmpty(container);

      return null;

    }

    const width = options.width || 320;

    const height = options.height || 280;

    const centerX = width / 2;

    const centerY = height / 2;

    const radius = Math.min(width, height) * 0.31;

    const strokeWidth = options.strokeWidth || 24;

    const circumference = 2 * Math.PI * radius;

    const svg = this.prepare(container, width, height);

    const colors = this.getColors(options);

    const theme = this.getThemeColors();

    let offset = 0;

    data.forEach((item, index) => {

      const value = Math.max(0, Number(item.value));

      const percentage = value / total;

      const dash = percentage * circumference;

      const circle = this.element('circle', {

        cx: centerX,

        cy: centerY,

        r: radius,

        fill: 'none',

        stroke: item.color || colors[index % colors.length],

        'stroke-width': strokeWidth,

        'stroke-dasharray': `${dash} ${circumference - dash}`,

        'stroke-dashoffset': -offset,

        transform: `rotate(-90 ${centerX} ${centerY})`

      });

      const title = this.element('title');

      title.textContent =
        `${item.label || 'Item'}: ${this.formatValue(value)} (${(percentage * 100).toFixed(1)}%)`;

      circle.appendChild(title);

      svg.appendChild(circle);

      offset += dash;

    });

    this.addText(
      svg,
      centerX,
      centerY - 3,
      this.formatValue(total),
      {
        size: 23,
        color: theme.text,
        weight: 700
      }
    );

    this.addText(
      svg,
      centerX,
      centerY + 17,
      options.centerLabel || 'Total',
      {
        size: 10,
        color: theme.text
      }
    );

    const legendY = height - 25;

    const legendItems = Math.min(data.length, 4);

    const legendWidth = width / legendItems;

    data.slice(0, legendItems).forEach((item, index) => {

      const x = legendWidth * index + 8;

      svg.appendChild(this.element('rect', {

        x,

        y: legendY - 7,

        width: 7,

        height: 7,

        rx: 2,

        fill: item.color || colors[index % colors.length]

      }));

      this.addText(
        svg,
        x + 13,
        legendY,
        item.label || '',
        {
          anchor: 'start',
          size: 8,
          color: theme.text
        }
      );

    });

    const id = options.id || `donut-${Date.now()}`;

    this.register(id, 'donut', container, data);

    return svg;

  }

/* ------------------------------------------------------------
   6. VALUE FORMATTING
------------------------------------------------------------ */

  formatValue(value) {

    const number = Number(value);

    if (!Number.isFinite(number)) return '0';

    return new Intl.NumberFormat('en-US', {

      notation: Math.abs(number) >= 100000
        ? 'compact'
        : 'standard',

      maximumFractionDigits: 1

    }).format(number);

  }

/* ------------------------------------------------------------
   7. CHART UPDATE
------------------------------------------------------------ */

  updateChart(id, data, options = {}) {

    const instance = this.instances.get(id);

    if (!instance) {

      console.warn(
        `[ASP INSIGHT] Chart not found: ${id}`
      );

      return null;

    }

    const methods = {

      bar: this.renderBarChart.bind(this),

      line: this.renderLineChart.bind(this),

      donut: this.renderDonutChart.bind(this)

    };

    const render = methods[instance.type];

    if (!render) return null;

    return render(
      instance.container,
      data,
      {
        ...options,
        id
      }
    );

  }

/* ------------------------------------------------------------
   8. REMOVE CHART
------------------------------------------------------------ */

  removeChart(id) {

    const instance = this.instances.get(id);

    if (!instance) return false;

    instance.container.replaceChildren();

    instance.container.classList.remove(
      'asp-chart-container'
    );

    this.instances.delete(id);

    return true;

  }

/* ------------------------------------------------------------
   9. CLEAR ALL CHARTS
------------------------------------------------------------ */

  clearAll() {

    this.instances.forEach(instance => {

      instance.container.replaceChildren();

    });

    this.instances.clear();

  }

/* ------------------------------------------------------------
   10. CHART DIAGNOSTICS
------------------------------------------------------------ */

  getDiagnostics() {

    return {

      initialized: this.initialized,

      totalCharts: this.instances.size,

      chartTypes: Array.from(
        this.instances.values()
      ).map(chart => chart.type),

      timestamp: new Date().toISOString()

    };

  }

/* ------------------------------------------------------------
   11. INITIALIZATION
------------------------------------------------------------ */

  init() {

    if (this.initialized) return;

    this.initialized = true;

    console.info(
      '[ASP INSIGHT] Charts engine initialized.'
    );

  }

}

/* ------------------------------------------------------------
   12. GLOBAL INSTANCE
------------------------------------------------------------ */

window.ASPCharts = ASPCharts;

window.ASP_CHARTS = new ASPCharts();

console.info(
  '[ASP INSIGHT] Charts engine loaded.'
);
