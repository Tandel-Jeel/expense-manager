/* ============================================
   INCOME MODULE - Income CRUD Operations
   Mirrors the Expense module structure.
   ============================================ */

const Income = (() => {

  const getAll = () => {
    const user = Storage.getCurrentUser();
    if (!user) return [];
    return Storage.getIncomes(user.email);
  };

  const saveAll = (incomes) => {
    const user = Storage.getCurrentUser();
    if (!user) return;
    Storage.setIncomes(user.email, incomes);
  };

  /**
   * Add a new income entry.
   */
  const add = (incomeData) => {
    const incomes = getAll();
    const newIncome = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ...incomeData,
      createdAt: new Date().toISOString(),
    };
    incomes.push(newIncome);
    saveAll(incomes);
    return incomes;
  };

  /**
   * Update an existing income entry.
   */
  const update = (id, updates) => {
    let incomes = getAll();
    const idx = incomes.findIndex((inc) => inc.id === id);
    if (idx === -1) return incomes;
    incomes[idx] = { ...incomes[idx], ...updates };
    saveAll(incomes);
    return incomes;
  };

  /**
   * Delete an income entry by id.
   */
  const remove = (id) => {
    let incomes = getAll();
    incomes = incomes.filter((inc) => inc.id !== id);
    saveAll(incomes);
    return incomes;
  };

  /**
   * Get total income amount.
   */
  const getTotal = () => {
    return getAll().reduce((sum, inc) => sum + parseFloat(inc.amount), 0);
  };

  /**
   * Get monthly income totals (for charts).
   */
  const getMonthlyTotals = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    const monthly = months.map((m) => ({ month: m, amount: 0 }));

    getAll().forEach((inc) => {
      const d = new Date(inc.date);
      if (d.getFullYear() === currentYear) {
        monthly[d.getMonth()].amount += parseFloat(inc.amount);
      }
    });

    return monthly;
  };

  return { getAll, add, update, remove, getTotal, getMonthlyTotals };
})();
