/* ============================================
   CHART MODULE - Canvas-based Charts
   Renders pie, bar, and line charts using
   native Canvas API. No chart library needed.
   ============================================ */

const Charts = (() => {

  // ---- Color palette for chart segments ----
  const COLORS = [
    '#4F46E5', '#22C55E', '#EF4444', '#F59E0B',
    '#6366F1', '#06B6D4', '#EC4899', '#8B5CF6',
    '#F97316', '#14B8A6', '#A855F7', '#64748B',
  ];

  /**
   * Draw a donut/pie chart on a canvas.
   * @param {string} canvasId - canvas element id
   * @param {Object} data - { label: value } pairs
   */
  const drawPie = (canvasId, data) => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const size = Math.min(rect.width, rect.height) || 220;
    canvas.width = size * 2;
    canvas.height = size * 2;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.7;
    const innerRadius = radius * 0.55; // donut effect

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const entries = Object.entries(data).filter(([, val]) => val > 0);
    if (entries.length === 0) {
      drawEmptyChart(ctx, canvas, 'No data');
      return;
    }

    const total = entries.reduce((sum, [, val]) => sum + val, 0);
    let startAngle = -Math.PI / 2;
    const colorMap = {};

    entries.forEach(([label, value], i) => {
      const sliceAngle = (value / total) * Math.PI * 2;
      const color = COLORS[i % COLORS.length];
      colorMap[label] = color;

      // Draw slice
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      // Draw inner circle for donut
      ctx.beginPath();
      ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--bg-card').trim() || '#FFFFFF';
      ctx.fill();

      startAngle += sliceAngle;
    });

    // Center text
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--text').trim() || '#1E293B';
    ctx.font = `bold ${size * 0.08}px Poppins, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`₹${total.toFixed(0)}`, centerX, centerY);

    // Draw legend below
    drawLegend(ctx, canvas, entries, colorMap);
  };

  /**
   * Draw a bar chart on a canvas.
   * @param {string} canvasId
   * @param {Array} data - [{ label, amount }]
   */
  const drawBar = (canvasId, data) => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(rect.width, 300) * 2;
    const h = 220 * 2;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = (w / 2) + 'px';
    canvas.style.height = '220px';

    ctx.clearRect(0, 0, w, h);

    // If no data, show empty state
    if (!data || data.length === 0 || data.every((d) => d.amount === 0)) {
      drawEmptyChart(ctx, canvas, 'No data');
      return;
    }

    const padding = { top: 20, bottom: 40, left: 60, right: 20 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;
    const maxVal = Math.max(...data.map((d) => d.amount), 1);
    const barCount = data.length;
    const barGap = 8;
    const barW = Math.min((chartW - barGap * (barCount - 1)) / barCount, 40);
    const totalBarsW = barCount * barW + (barCount - 1) * barGap;
    const offsetX = padding.left + (chartW - totalBarsW) / 2;

    // Y axis lines
    ctx.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--border').trim() || '#E2E8F0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      const val = maxVal - (maxVal / 4) * i;
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-secondary').trim() || '#64748B';
      ctx.font = '11px Poppins, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`₹${val.toFixed(0)}`, padding.left - 8, y);
    }

    // Bars
    data.forEach((item, i) => {
      const barH = (item.amount / maxVal) * chartH;
      const x = offsetX + i * (barW + barGap);
      const y = padding.top + chartH - barH;

      // Rounded top bar
      const gradient = ctx.createLinearGradient(x, y, x, padding.top + chartH);
      gradient.addColorStop(0, COLORS[i % COLORS.length]);
      gradient.addColorStop(1, COLORS[(i + 2) % COLORS.length]);
      ctx.fillStyle = gradient;

      // Draw bar with rounded top corners
      const r = 4;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + barW, y, x + barW, y + r, r);
      ctx.lineTo(x + barW, y + barH);
      ctx.lineTo(x, y + barH);
      ctx.lineTo(x, y + r);
      ctx.arcTo(x, y, x + r, y, r);
      ctx.closePath();
      ctx.fill();

      // Label
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-secondary').trim() || '#64748B';
      ctx.font = '10px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(item.month || item.label, x + barW / 2, padding.top + chartH + 8);
    });
  };

  /**
   * Draw a line chart on a canvas.
   * @param {string} canvasId
   * @param {Array} data - [{ label, income, expense }]
   */
  const drawLine = (canvasId, data) => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(rect.width, 300) * 2;
    const h = 220 * 2;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = (w / 2) + 'px';
    canvas.style.height = '220px';

    ctx.clearRect(0, 0, w, h);

    if (!data || data.length === 0) {
      drawEmptyChart(ctx, canvas, 'No data');
      return;
    }

    const padding = { top: 20, bottom: 40, left: 60, right: 20 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;

    const allValues = data.flatMap((d) => [d.income || 0, d.expense || 0]);
    const maxVal = Math.max(...allValues, 1);

    const xStep = chartW / (data.length - 1 || 1);

    // Y axis lines
    ctx.strokeStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--border').trim() || '#E2E8F0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();

      const val = maxVal - (maxVal / 4) * i;
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-secondary').trim() || '#64748B';
      ctx.font = '11px Poppins, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`₹${val.toFixed(0)}`, padding.left - 8, y);
    }

    // Draw lines for income and expense
    const drawDataSet = (key, color) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';

      data.forEach((item, i) => {
        const x = padding.left + i * xStep;
        const y = padding.top + chartH - ((item[key] || 0) / maxVal) * chartH;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Fill area under line
      ctx.lineTo(padding.left + (data.length - 1) * xStep, padding.top + chartH);
      ctx.lineTo(padding.left, padding.top + chartH);
      ctx.closePath();
      ctx.fillStyle = color + '1A'; // 10% opacity
      ctx.fill();

      // Dots
      data.forEach((item, i) => {
        const x = padding.left + i * xStep;
        const y = padding.top + chartH - ((item[key] || 0) / maxVal) * chartH;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    };

    drawDataSet('income', '#22C55E');
    drawDataSet('expense', '#EF4444');

    // Labels
    const step = Math.max(1, Math.floor(data.length / 6));
    data.forEach((item, i) => {
      if (i % step !== 0 && i !== data.length - 1) return;
      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-secondary').trim() || '#64748B';
      ctx.font = '10px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(item.month || item.label, padding.left + i * xStep, padding.top + chartH + 8);
    });

    // Legend
    const legendY = 10;
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(padding.left, legendY, 12, 12);
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--text-secondary').trim() || '#64748B';
    ctx.font = '11px Poppins, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Income', padding.left + 18, legendY + 6);

    ctx.fillStyle = '#EF4444';
    ctx.fillRect(padding.left + 80, legendY, 12, 12);
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--text-secondary').trim() || '#64748B';
    ctx.fillText('Expense', padding.left + 98, legendY + 6);
  };

  // ---- Helpers ----

  /**
   * Draw an empty state message on the canvas.
   */
  const drawEmptyChart = (ctx, canvas, message) => {
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--text-secondary').trim() || '#94A3B8';
    ctx.font = '14px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(message, w / 2, h / 2);
  };

  /**
   * Draw a color-coded legend below the pie chart.
   */
  const drawLegend = (ctx, canvas, entries, colorMap) => {
    const w = canvas.width;
    const startY = canvas.height - 16;
    const itemW = Math.min(120, (w - 20) / entries.length);

    entries.forEach(([label], i) => {
      const x = 10 + i * itemW + itemW / 2;
      ctx.fillStyle = colorMap[label];
      ctx.beginPath();
      ctx.arc(x, startY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-secondary').trim() || '#64748B';
      ctx.font = '9px Poppins, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      // Truncate long labels
      const displayLabel = label.length > 10 ? label.slice(0, 10) + '..' : label;
      ctx.fillText(displayLabel, x, startY + 8);
    });
  };

  // ---- Public API ----
  return { drawPie, drawBar, drawLine };
})();
