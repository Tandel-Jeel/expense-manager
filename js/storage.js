/* ============================================
   STORAGE MODULE - Local Storage Wrapper
   Provides a clean API for all CRUD operations
   on Local Storage. All app data flows through
   this module.
   ============================================ */

const Storage = (() => {
  // ---- Private helpers ----

  /**
   * Get a parsed value from localStorage.
   * @param {string} key
   * @param {*} fallback - default value if key missing
   */
  const get = (key, fallback = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch {
      return fallback;
    }
  };

  /**
   * Stringify and save a value to localStorage.
   * @param {string} key
   * @param {*} value
   */
  const set = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
  };

  /**
   * Remove a key from localStorage.
   * @param {string} key
   */
  const remove = (key) => {
    localStorage.removeItem(key);
  };

  /**
   * Clear all app data (keeps user prefs like theme).
   */
  const clearAll = () => {
    localStorage.clear();
  };

  // ---- App-specific helpers ----

  /** Current authenticated user */
  const getCurrentUser = () => get('currentUser');
  const setCurrentUser = (user) => set('currentUser', user);
  const removeCurrentUser = () => remove('currentUser');

  /** All registered users */
  const getUsers = () => get('users', []);
  const setUsers = (users) => set('users', users);

  /** Expenses for a given user (keyed by email) */
  const getExpenses = (email) => get(`expenses_${email}`, []);
  const setExpenses = (email, expenses) => set(`expenses_${email}`, expenses);

  /** Incomes for a given user */
  const getIncomes = (email) => get(`incomes_${email}`, []);
  const setIncomes = (email, incomes) => set(`incomes_${email}`, incomes);

  /** Theme preference */
  const getTheme = () => get('theme', 'light');
  const setTheme = (theme) => set('theme', theme);

  // ---- Public API ----
  return {
    get,
    set,
    remove,
    clearAll,
    getCurrentUser,
    setCurrentUser,
    removeCurrentUser,
    getUsers,
    setUsers,
    getExpenses,
    setExpenses,
    getIncomes,
    setIncomes,
    getTheme,
    setTheme,
  };
})();
