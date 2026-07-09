/* ============================================
   VALIDATION MODULE - Form Validation Utilities
   Provides reusable validators for email, password,
   required fields, etc. Returns error message or
   empty string if valid.
   ============================================ */

const Validator = (() => {

  /**
   * Validate email format.
   * @param {string} email
   * @returns {string} error message or ''
   */
  const email = (email) => {
    if (!email || email.trim() === '') return 'Email is required';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(email.trim())) return 'Please enter a valid email address';
    return '';
  };

  /**
   * Validate password strength.
   * Rules: min 6 chars, at least one letter and one number.
   * @param {string} password
   * @returns {string} error message or ''
   */
  const password = (password) => {
    if (!password || password === '') return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (!/[a-zA-Z]/.test(password)) return 'Password must contain at least one letter';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    return '';
  };

  /**
   * Validate that a field is not empty.
   * @param {string} value
   * @param {string} fieldName - display name for error msg
   * @returns {string} error message or ''
   */
  const required = (value, fieldName = 'This field') => {
    if (!value || value.trim() === '') return `${fieldName} is required`;
    return '';
  };

  /**
   * Validate that passwords match (for signup).
   * @param {string} pw1
   * @param {string} pw2
   * @returns {string} error message or ''
   */
  const passwordsMatch = (pw1, pw2) => {
    if (pw1 !== pw2) return 'Passwords do not match';
    return '';
  };

  /**
   * Validate an amount is a positive number.
   * @param {string|number} amount
   * @returns {string} error message or ''
   */
  const amount = (amount) => {
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) return 'Please enter a valid positive amount';
    return '';
  };

  // ---- Public API ----
  return {
    email,
    password,
    required,
    passwordsMatch,
    amount,
  };
})();
