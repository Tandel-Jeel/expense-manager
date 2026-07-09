/* ============================================
   DASHBOARD MODULE - Main Controller
   Initializes all dashboard components:
   navigation, modal CRUD, stats, tables,
   charts, filters, reports, toasts.
   ============================================ */

const Dashboard = (() => {

  // ---- State ----
  let currentSection = 'overview';
  let deleteTarget = null; // { type: 'expense'|'income', id: string }

  // ============================================
  // INIT
  // ============================================
  const init = () => {
    const user = Storage.getCurrentUser();
    if (!user) return; // auth.js handles redirect

    // Display user info
    displayUserInfo(user);

    // Setup sidebar navigation
    setupSidebar();

    // Setup mobile menu toggle
    setupMobileMenu();

    // Setup expense modal
    setupExpenseModal();

    // Setup income modal
    setupIncomeModal();

    // Setup delete modal
    setupDeleteModal();

    // Setup expense filters
    setupExpenseFilters();

    // Setup global search
    setupGlobalSearch();

    // Setup report cards
    setupReports();

    // View All button (recent transactions -> expenses section)
    const viewAllBtn = document.getElementById('viewAllBtn');
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', () => switchSection('expenses'));
    }

    // Load all data and render
    refreshAll();

    // Listen for theme changes (re-render charts)
    const observer = new MutationObserver(() => refreshCharts());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  };

  // ============================================
  // USER INFO
  // ============================================
  const displayUserInfo = (user) => {
    const name = user.name || user.email.split('@')[0];
    const initial = name.charAt(0).toUpperCase();

    document.getElementById('welcomeName').textContent = name;
    document.getElementById('userName').textContent = name;
    document.getElementById('userEmail').textContent = user.email;
    document.getElementById('userInitials').textContent = initial;

    // Current date
    const now = new Date();
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', opts);
  };

  // ============================================
  // SIDEBAR NAVIGATION
  // ============================================
  const setupSidebar = () => {
    const navItems = document.querySelectorAll('.nav-item[data-section]');
    navItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        switchSection(item.dataset.section);
      });
    });
  };

  // ============================================
  // MOBILE MENU
  // ============================================
  const setupMobileMenu = () => {
    const toggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const closeBtn = document.getElementById('sidebarClose');

    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });

    closeBtn.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  };

  // ============================================
  // SECTION SWITCHER
  // ============================================
  const switchSection = (section) => {
    document.querySelectorAll('.section-content').forEach((s) => s.classList.remove('active'));
    const target = document.getElementById(`section-${section}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item[data-section]').forEach((n) => {
      n.classList.toggle('active', n.dataset.section === section);
    });

    currentSection = section;

    if (section === 'analytics') refreshAnalyticsCharts();

    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
  };

  // ============================================
  // EXPENSE MODAL (Add / Edit)
  // ============================================
  let editingExpenseId = null;

  const setupExpenseModal = () => {
    const modal = document.getElementById('expenseModal');
    const openBtn = document.getElementById('addExpenseBtn');
    const closeBtn = document.getElementById('expenseModalClose');
    const cancelBtn = document.getElementById('expenseCancel');
    const form = document.getElementById('expenseForm');

    // Open modal for adding
    openBtn.addEventListener('click', () => openExpenseModal());

    // Close modal
    const closeModal = () => {
      modal.classList.remove('active');
      form.reset();
      editingExpenseId = null;
      document.getElementById('expenseId').value = '';
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // Submit form
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      saveExpense();
    });

    // Set default date to today
    const dateInput = document.getElementById('expenseDate');
    dateInput.value = new Date().toISOString().split('T')[0];
  };

  /**
   * Open expense modal for add or edit.
   */
  const openExpenseModal = (expenseData = null) => {
    const modal = document.getElementById('expenseModal');
    const title = document.getElementById('expenseModalTitle');
    const form = document.getElementById('expenseForm');

    form.reset();
    editingExpenseId = null;
    document.getElementById('expenseId').value = '';
    document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];

    if (expenseData) {
      // Edit mode
      editingExpenseId = expenseData.id;
      title.textContent = 'Edit Expense';
      document.getElementById('expenseId').value = expenseData.id;
      document.getElementById('expenseName').value = expenseData.name;
      document.getElementById('expenseAmount').value = expenseData.amount;
      document.getElementById('expenseCategory').value = expenseData.category;
      document.getElementById('expensePayment').value = expenseData.payment;
      document.getElementById('expenseDate').value = expenseData.date;
      document.getElementById('expenseNotes').value = expenseData.notes || '';
    } else {
      title.textContent = 'Add Expense';
    }

    modal.classList.add('active');
  };

  /**
   * Save expense (create or update).
   */
  const saveExpense = () => {
    const data = {
      name: document.getElementById('expenseName').value.trim(),
      amount: parseFloat(document.getElementById('expenseAmount').value).toFixed(2),
      category: document.getElementById('expenseCategory').value,
      payment: document.getElementById('expensePayment').value,
      date: document.getElementById('expenseDate').value,
      notes: document.getElementById('expenseNotes').value.trim(),
    };

    if (editingExpenseId) {
      Expense.update(editingExpenseId, data);
      showToast('Expense updated successfully', 'success');
    } else {
      Expense.add(data);
      showToast('Expense added successfully', 'success');
    }

    document.getElementById('expenseModal').classList.remove('active');
    document.getElementById('expenseForm').reset();
    editingExpenseId = null;
    refreshAll();
    renderExpenseTable(); // ensure table is updated even on other sections
  };

  // ============================================
  // INCOME MODAL
  // ============================================
  let editingIncomeId = null;

  const setupIncomeModal = () => {
    const modal = document.getElementById('incomeModal');
    const openBtn = document.getElementById('addIncomeBtn');
    const closeBtn = document.getElementById('incomeModalClose');
    const cancelBtn = document.getElementById('incomeCancel');
    const form = document.getElementById('incomeForm');

    openBtn.addEventListener('click', () => openIncomeModal());

    const closeModal = () => {
      modal.classList.remove('active');
      form.reset();
      editingIncomeId = null;
      document.getElementById('incomeId').value = '';
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      saveIncome();
    });

    document.getElementById('incomeDate').value = new Date().toISOString().split('T')[0];
  };

  const openIncomeModal = (incomeData = null) => {
    const modal = document.getElementById('incomeModal');
    const title = document.getElementById('incomeModalTitle');
    const form = document.getElementById('incomeForm');

    form.reset();
    editingIncomeId = null;
    document.getElementById('incomeId').value = '';
    document.getElementById('incomeDate').value = new Date().toISOString().split('T')[0];

    if (incomeData) {
      editingIncomeId = incomeData.id;
      title.textContent = 'Edit Income';
      document.getElementById('incomeId').value = incomeData.id;
      document.getElementById('incomeName').value = incomeData.name;
      document.getElementById('incomeAmount').value = incomeData.amount;
      document.getElementById('incomeCategory').value = incomeData.category;
      document.getElementById('incomeDate').value = incomeData.date;
      document.getElementById('incomeNotes').value = incomeData.notes || '';
    } else {
      title.textContent = 'Add Income';
    }

    modal.classList.add('active');
  };

  const saveIncome = () => {
    const data = {
      name: document.getElementById('incomeName').value.trim(),
      amount: parseFloat(document.getElementById('incomeAmount').value).toFixed(2),
      category: document.getElementById('incomeCategory').value,
      date: document.getElementById('incomeDate').value,
      notes: document.getElementById('incomeNotes').value.trim(),
    };

    if (editingIncomeId) {
      Income.update(editingIncomeId, data);
      showToast('Income updated successfully', 'success');
    } else {
      Income.add(data);
      showToast('Income added successfully', 'success');
    }

    document.getElementById('incomeModal').classList.remove('active');
    document.getElementById('incomeForm').reset();
    editingIncomeId = null;
    refreshAll();
  };

  // ============================================
  // DELETE MODAL
  // ============================================
  const setupDeleteModal = () => {
    const modal = document.getElementById('deleteModal');
    const closeBtn = document.getElementById('deleteModalClose');
    const cancelBtn = document.getElementById('deleteCancel');
    const confirmBtn = document.getElementById('deleteConfirm');

    const closeModal = () => {
      modal.classList.remove('active');
      deleteTarget = null;
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    confirmBtn.addEventListener('click', () => {
      if (!deleteTarget) return;

      if (deleteTarget.type === 'expense') {
        Expense.remove(deleteTarget.id);
        showToast('Expense deleted', 'success');
      } else if (deleteTarget.type === 'income') {
        Income.remove(deleteTarget.id);
        showToast('Income deleted', 'success');
      }

      closeModal();
      refreshAll();
      renderExpenseTable();
    });
  };

  /**
   * Show delete confirmation.
   */
  const confirmDelete = (type, id) => {
    deleteTarget = { type, id };
    document.getElementById('deleteModal').classList.add('active');
  };

  // ============================================
  // REFRESH ALL DATA
  // ============================================
  const refreshAll = () => {
    updateStats();
    renderRecentTransactions();
    renderExpenseTable();
    renderIncomeTable();
    refreshCharts();
  };

  const refreshCharts = () => {
    renderPieChart();
    renderBarChart();
    renderLineChart();
  };

  const refreshAnalyticsCharts = () => {
    renderAnalyticsPie();
    renderAnalyticsBar();
  };

  // ============================================
  // STATS CARDS
  // ============================================
  const updateStats = () => {
    const totalIncome = Income.getTotal();
    const totalExpense = Expense.getTotal();
    const balance = totalIncome - totalExpense;
    const savings = balance > 0 ? balance : 0;

    document.getElementById('displayIncome').textContent = `₹${totalIncome.toFixed(2)}`;
    document.getElementById('displayExpense').textContent = `₹${totalExpense.toFixed(2)}`;
    document.getElementById('displayBalance').textContent = `₹${balance.toFixed(2)}`;
    document.getElementById('displaySavings').textContent = `₹${savings.toFixed(2)}`;
  };

  // ============================================
  // RECENT TRANSACTIONS (overview table)
  // ============================================
  const renderRecentTransactions = () => {
    const tbody = document.getElementById('recentTableBody');
    const expenses = Expense.getAll();
    const incomes = Income.getAll();

    // Combine and sort by date desc
    let all = [
      ...expenses.map((e) => ({ ...e, type: 'expense' })),
      ...incomes.map((i) => ({ ...i, type: 'income' })),
    ];
    all.sort((a, b) => new Date(b.date) - new Date(a.date));
    all = all.slice(0, 5); // latest 5

    if (all.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No transactions yet</td></tr>';
      return;
    }

    tbody.innerHTML = all
      .map((item) => {
        const typeClass = item.type === 'income' ? 'amount-income' : 'amount-expense';
        const sign = item.type === 'income' ? '+' : '-';
        return `<tr>
          <td>${formatDate(item.date)}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.category)}</td>
          <td><span class="type-badge ${item.type}">${item.type}</span></td>
          <td class="${typeClass}">${sign}₹${parseFloat(item.amount).toFixed(2)}</td>
        </tr>`;
      })
      .join('');
  };

  // ============================================
  // EXPENSE TABLE (with filters)
  // ============================================
  const renderExpenseTable = () => {
    const tbody = document.getElementById('expenseTableBody');

    // Read filter values
    const period = document.getElementById('filterExpensePeriod')?.value || 'all';
    const customFrom = document.getElementById('filterExpenseFrom')?.value || '';
    const customTo = document.getElementById('filterExpenseTo')?.value || '';
    const category = document.getElementById('filterExpenseCategory')?.value || 'all';
    const payment = document.getElementById('filterExpensePayment')?.value || 'all';
    const sort = document.getElementById('filterExpenseSort')?.value || 'newest';
    const search = document.getElementById('filterExpenseSearch')?.value || '';

    let expenses = Expense.getAll();

    // Apply filters
    expenses = Filters.apply(expenses, {
      period,
      from: customFrom,
      to: customTo,
      category,
      payment,
      sort,
      search,
    });

    if (expenses.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No expenses match your filters</td></tr>';
      return;
    }

    tbody.innerHTML = expenses
      .map((e) => `<tr>
        <td>${formatDate(e.date)}</td>
        <td>${escapeHtml(e.name)}</td>
        <td><span class="type-badge expense">${escapeHtml(e.category)}</span></td>
        <td>${escapeHtml(e.payment)}</td>
        <td>${escapeHtml(e.notes || '-')}</td>
        <td class="amount-expense">₹${parseFloat(e.amount).toFixed(2)}</td>
        <td>
          <button class="action-btn edit" onclick="Dashboard.editExpense('${e.id}')"><i class="fas fa-edit"></i></button>
          <button class="action-btn delete" onclick="Dashboard.deleteExpense('${e.id}')"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`)
      .join('');
  };

  // ============================================
  // INCOME TABLE
  // ============================================
  const renderIncomeTable = () => {
    const tbody = document.getElementById('incomeTableBody');
    const incomes = Income.getAll();

    if (incomes.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No income yet. Click "Add Income" to get started.</td></tr>';
      return;
    }

    const sorted = [...incomes].sort((a, b) => new Date(b.date) - new Date(a.date));

    tbody.innerHTML = sorted
      .map((inc) => `<tr>
        <td>${formatDate(inc.date)}</td>
        <td>${escapeHtml(inc.name)}</td>
        <td><span class="type-badge income">${escapeHtml(inc.category)}</span></td>
        <td>${escapeHtml(inc.notes || '-')}</td>
        <td class="amount-income">₹${parseFloat(inc.amount).toFixed(2)}</td>
        <td>
          <button class="action-btn edit" onclick="Dashboard.editIncome('${inc.id}')"><i class="fas fa-edit"></i></button>
          <button class="action-btn delete" onclick="Dashboard.deleteIncome('${inc.id}')"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`)
      .join('');
  };

  // ============================================
  // CHARTS - PIE (Overview)
  // ============================================
  const renderPieChart = () => {
    const catTotals = Expense.getCategoryTotals();
    Charts.drawPie('pieChart', catTotals);
  };

  // ============================================
  // CHARTS - BAR (Overview)
  // ============================================
  const renderBarChart = () => {
    const monthlyExpense = Expense.getMonthlyTotals();
    // Show only months with data
    const filtered = monthlyExpense.filter((m) => m.amount > 0);
    Charts.drawBar('barChart', filtered.length > 0 ? filtered : monthlyExpense);
  };

  // ============================================
  // CHARTS - LINE (Overview - Income vs Expense)
  // ============================================
  const renderLineChart = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const expenseMonthly = Expense.getMonthlyTotals();
    const incomeMonthly = Income.getMonthlyTotals();

    const lineData = months.map((month, i) => ({
      month,
      income: incomeMonthly[i]?.amount || 0,
      expense: expenseMonthly[i]?.amount || 0,
    }));

    Charts.drawLine('lineChart', lineData);
  };

  // ============================================
  // CHARTS - Analytics Page
  // ============================================
  const renderAnalyticsPie = () => {
    const catTotals = Expense.getCategoryTotals();
    Charts.drawPie('analyticsPieChart', catTotals);
  };

  const renderAnalyticsBar = () => {
    const monthlyExpense = Expense.getMonthlyTotals();
    // Show all 12 months with actual values
    const allMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = allMonths.map((m, i) => ({
      label: m,
      amount: monthlyExpense[i]?.amount || 0,
    }));
    Charts.drawBar('analyticsBarChart', data);
  };

  // ============================================
  // EXPENSE FILTERS EVENT BINDING
  // ============================================
  const setupExpenseFilters = () => {
    const filterIds = [
      'filterExpensePeriod', 'filterExpenseCategory',
      'filterExpensePayment', 'filterExpenseSort', 'filterExpenseSearch',
    ];

    filterIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', renderExpenseTable);
      if (el && el.tagName === 'INPUT') el.addEventListener('input', renderExpenseTable);
    });

    // Custom date range
    const periodSelect = document.getElementById('filterExpensePeriod');
    const fromInput = document.getElementById('filterExpenseFrom');
    const toInput = document.getElementById('filterExpenseTo');

    periodSelect.addEventListener('change', () => {
      const isCustom = periodSelect.value === 'custom';
      fromInput.style.display = isCustom ? 'inline-block' : 'none';
      toInput.style.display = isCustom ? 'inline-block' : 'none';
      renderExpenseTable();
    });

    fromInput.addEventListener('change', renderExpenseTable);
    toInput.addEventListener('change', renderExpenseTable);
  };

  // ============================================
  // GLOBAL SEARCH (filters across all sections)
  // ============================================
  const setupGlobalSearch = () => {
    const searchInput = document.getElementById('globalSearch');
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.trim();

      // Apply to current active section
      if (currentSection === 'expenses') {
        document.getElementById('filterExpenseSearch').value = q;
        renderExpenseTable();
      }
    });
  };

  // ============================================
  // REPORTS
  // ============================================
  const setupReports = () => {
    // Report cards have onclick="generateReport('daily')" in HTML
    window.generateReport = (period) => {
      const user = Storage.getCurrentUser();
      if (!user) return;

      let start, end, title;
      const now = new Date();

      switch (period) {
        case 'daily':
          start = new Date(now); start.setHours(0, 0, 0, 0);
          end = new Date(now); end.setHours(23, 59, 59, 999);
          title = `Daily Report - ${formatDate(now.toISOString())}`;
          break;
        case 'weekly':
          const dayOfWeek = now.getDay();
          const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
          start = new Date(now); start.setDate(now.getDate() - diff); start.setHours(0, 0, 0, 0);
          end = new Date(now); end.setHours(23, 59, 59, 999);
          title = `Weekly Report - Week of ${formatDate(start.toISOString())}`;
          break;
        case 'monthly':
          start = new Date(now.getFullYear(), now.getMonth(), 1);
          end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
          title = `Monthly Report - ${now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`;
          break;
        case 'yearly':
          start = new Date(now.getFullYear(), 0, 1);
          end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
          title = `Yearly Report - ${now.getFullYear()}`;
          break;
      }

      // Gather data
      const expenses = Expense.getAll().filter((e) => {
        const d = new Date(e.date);
        return d >= start && d <= end;
      });
      const incomes = Income.getAll().filter((i) => {
        const d = new Date(i.date);
        return d >= start && d <= end;
      });

      let all = [
        ...expenses.map((e) => ({ ...e, type: 'expense' })),
        ...incomes.map((i) => ({ ...i, type: 'income' })),
      ];
      all.sort((a, b) => new Date(a.date) - new Date(b.date));

      const container = document.getElementById('reportResult');
      const titleEl = document.getElementById('reportTitle');
      const tbody = document.getElementById('reportTableBody');

      titleEl.textContent = title;
      container.style.display = 'block';

      if (all.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No transactions for this period</td></tr>';
      } else {
        tbody.innerHTML = all.map((item) => {
          const typeClass = item.type === 'income' ? 'amount-income' : 'amount-expense';
          const sign = item.type === 'income' ? '+' : '-';
          return `<tr>
            <td>${formatDate(item.date)}</td>
            <td>${escapeHtml(item.name)}</td>
            <td>${escapeHtml(item.category)}</td>
            <td><span class="type-badge ${item.type}">${item.type}</span></td>
            <td class="${typeClass}">${sign}₹${parseFloat(item.amount).toFixed(2)}</td>
          </tr>`;
        }).join('');
      }

      // Switch to reports section
      switchSection('reports');
      container.scrollIntoView({ behavior: 'smooth' });
    };
  };

  // ============================================
  // EXPOSE CRUD ACTIONS (for inline onclick)
  // ============================================
  window.Dashboard = {
    editExpense: (id) => {
      const expenses = Expense.getAll();
      const expense = expenses.find((e) => e.id === id);
      if (expense) openExpenseModal(expense);
    },
    deleteExpense: (id) => confirmDelete('expense', id),
    editIncome: (id) => {
      const incomes = Income.getAll();
      const income = incomes.find((i) => i.id === id);
      if (income) openIncomeModal(income);
    },
    deleteIncome: (id) => confirmDelete('income', id),
  };

  // ============================================
  // TOAST NOTIFICATIONS
  // ============================================
  const showToast = (message, type = 'success') => {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================

  /**
   * Format ISO date string to readable format.
   */
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  /**
   * Escape HTML to prevent XSS.
   */
  const escapeHtml = (str) => {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  // ---- Init on DOM ready ----
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ---- Public API (for other modules) ----
  return { refreshAll, refreshCharts };
})();
