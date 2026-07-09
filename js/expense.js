/* ============================================
   EXPENSE MODULE - Expense CRUD Operations
   Handles add, edit, delete, and rendering
   of expenses. All data persisted via Storage.
   ============================================ */

const Expense = (() => {

  /**
   * Get all expenses for the current user.
   */
  const getAll = () => {
    const user = Storage.getCurrentUser();
    if (!user) return [];
    return Storage.getExpenses(user.email);
  };

  /**
   * Save all expenses for the current user.
   * @param {Array} expenses
   */
  const saveAll = (expenses) => {
    const user = Storage.getCurrentUser();
    if (!user) return;
    Storage.setExpenses(user.email, expenses);
  };

  /**
   * Add a new expense.
   * @param {Object} expenseData
   * @returns {Array} updated expenses array
   */
  const add = (expenseData) => {
    const expenses = getAll();
    const newExpense = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ...expenseData,
      createdAt: new Date().toISOString(),
    };
    expenses.push(newExpense);
    saveAll(expenses);
    return expenses;
  };

  /**
   * Update an existing expense by id.
   * @param {string} id
   * @param {Object} updates
   * @returns {Array} updated expenses array
   */
  const update = (id, updates) => {
    let expenses = getAll();
    const idx = expenses.findIndex((e) => e.id === id);
    if (idx === -1) return expenses;
    expenses[idx] = { ...expenses[idx], ...updates };
    saveAll(expenses);
    return expenses;
  };

  /**
   * Delete an expense by id.
   * @param {string} id
   * @returns {Array} updated expenses array
   */
  const remove = (id) => {
    let expenses = getAll();
    expenses = expenses.filter((e) => e.id !== id);
    saveAll(expenses);
    return expenses;
  };

  /**
   * Get total expense amount.
   * @returns {number}
   */
  const getTotal = () => {
    return getAll().reduce((sum, e) => sum + parseFloat(e.amount), 0);
  };

  /**
   * Get expenses filtered by date range.
   * @param {Date} start
   * @param {Date} end
   * @returns {Array}
   */
  const getByDateRange = (start, end) => {
    return getAll().filter((e) => {
      const d = new Date(e.date);
      return d >= start && d <= end;
    });
  };

  /**
   * Get expenses grouped by category for charts.
   * @returns {Object} { categoryName: totalAmount }
   */
  const getCategoryTotals = () => {
    const expenses = getAll();
    const totals = {};
    expenses.forEach((e) => {
      totals[e.category] = (totals[e.category] || 0) + parseFloat(e.amount);
    });
    return totals;
  };

  /**
   * Get monthly expense totals for the current year.
   * @returns {Array} [{ month: 'Jan', amount: 0 }, ...]
   */
  const getMonthlyTotals = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const monthly = months.map((m) => ({ month: m, amount: 0 }));

    getAll().forEach((e) => {
      const d = new Date(e.date);
      if (d.getFullYear() === currentYear) {
        monthly[d.getMonth()].amount += parseFloat(e.amount);
      }
    });

    return monthly;
  };

  // ---- Public API ----
  return {
    getAll,
    add,
    update,
    remove,
    getTotal,
    getByDateRange,
    getCategoryTotals,
    getMonthlyTotals,
  };
})();
