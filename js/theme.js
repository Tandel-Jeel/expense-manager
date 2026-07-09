/* ============================================
   THEME MODULE - Dark Mode Toggle
   Handles theme switching, persistence, and
   icon toggling.
   ============================================ */

const Theme = (() => {

  const init = () => {
    const toggleBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    if (!toggleBtn) return;

    // Apply saved theme on load
    const savedTheme = Storage.getTheme();
    applyTheme(savedTheme, themeIcon);

    // Toggle on click
    toggleBtn.addEventListener('click', () => {
      const html = document.documentElement;
      const current = html.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, themeIcon);
      Storage.setTheme(next);
    });
  };

  /**
   * Apply a theme to the document.
   * @param {string} theme - 'light' or 'dark'
   * @param {HTMLElement} [icon] - optional icon element to update
   */
  const applyTheme = (theme, icon) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (icon) {
      icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
  };

  // Auto-init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { applyTheme };
})();
