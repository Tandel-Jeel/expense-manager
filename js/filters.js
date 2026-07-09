/* ============================================
   FILTERS MODULE - Filter, Sort & Search
   Handles date range, category, payment method,
   amount sorting, and text search for expenses.
   Used by the dashboard to display filtered data.
   ============================================ */

const Filters = (() => {

  /**
   * Get a date range based on a preset key.
   * @param {string} period - 'today' | 'week' | 'month' | 'year' | 'all'
   * @returns {{ start: Date, end: Date }}
   */
  const getDateRange = (period) => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    switch (period) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;

      case 'week':
        const dayOfWeek = now.getDay();
        const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday start
        start.setDate(now.getDate() - diff);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;

      case 'month':
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        end.setMonth(now.getMonth() + 1, 0);
        end.setHours(23, 59, 59, 999);
        break;

      case 'year':
        start.setMonth(0, 1);
        start.setHours(0, 0, 0, 0);
        end.setMonth(11, 31);
        end.setHours(23, 59, 59, 999);
        break;

      default: // 'all'
        return { start: new Date(0), end: new Date(8640000000000000) };
    }

    return { start, end };
  };

  /**
   * Apply all filters to an array of transactions (expenses or incomes).
   * @param {Array} items
   * @param {Object} opts
   * @param {string} [opts.period] - 'today'|'week'|'month'|'year'|'all'|'custom'
   * @param {Date} [opts.from] - custom start date
   * @param {Date} [opts.to] - custom end date
   * @param {string} [opts.category] - category to filter by
   * @param {string} [opts.payment] - payment method to filter by
   * @param {string} [opts.search] - text search (name, notes)
   * @param {string} [opts.sort] - 'newest'|'oldest'|'amount-high'|'amount-low'
   * @returns {Array}
   */
  const apply = (items, opts = {}) => {
    let result = [...items];

    // Date range filter
    if (opts.period && opts.period !== 'all') {
      let start, end;
      if (opts.period === 'custom' && opts.from && opts.to) {
        start = new Date(opts.from);
        start.setHours(0, 0, 0, 0);
        end = new Date(opts.to);
        end.setHours(23, 59, 59, 999);
      } else {
        const range = getDateRange(opts.period);
        start = range.start;
        end = range.end;
      }

      result = result.filter((item) => {
        const d = new Date(item.date);
        return d >= start && d <= end;
      });
    }

    // Category filter
    if (opts.category && opts.category !== 'all') {
      result = result.filter((item) => item.category === opts.category);
    }

    // Payment method filter
    if (opts.payment && opts.payment !== 'all') {
      result = result.filter((item) => item.payment === opts.payment);
    }

    // Text search
    if (opts.search && opts.search.trim()) {
      const q = opts.search.toLowerCase().trim();
      result = result.filter((item) => {
        const name = (item.name || '').toLowerCase();
        const notes = (item.notes || '').toLowerCase();
        return name.includes(q) || notes.includes(q);
      });
    }

    // Sorting
    if (opts.sort) {
      switch (opts.sort) {
        case 'newest':
          result.sort((a, b) => new Date(b.date) - new Date(a.date));
          break;
        case 'oldest':
          result.sort((a, b) => new Date(a.date) - new Date(b.date));
          break;
        case 'amount-high':
          result.sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));
          break;
        case 'amount-low':
          result.sort((a, b) => parseFloat(a.amount) - parseFloat(b.amount));
          break;
      }
    } else {
      // Default: newest first
      result.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    return result;
  };

  // ---- Public API ----
  return { apply, getDateRange };
})();
