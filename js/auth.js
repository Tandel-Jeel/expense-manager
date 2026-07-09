/* ============================================
   AUTH MODULE - Authentication Logic
   Handles login, signup, logout, forgot password,
   and session management using Local Storage.
   ============================================ */

const Auth = (() => {

  // ---- Initialize on page load ----
  const init = () => {
    // Login form handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', handleLogin);
      setupPasswordToggle();
      loadRememberedEmail();
    }

    // Signup form handler
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', handleSignup);
      setupPasswordToggle('signupPassword');
      setupPasswordStrength();
    }

    // Forgot password form handler
    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) {
      forgotForm.addEventListener('submit', handleForgotPassword);
    }

    // Logout buttons
    document.querySelectorAll('.logout-btn').forEach((btn) => {
      btn.addEventListener('click', handleLogout);
    });

    // Check if user is logged in on protected pages
    checkAuth();
  };

  // ============================================
  // LOGIN
  // ============================================

  /**
   * Handle login form submission.
   * Validates fields, checks credentials, stores session.
   */
  const handleLogin = (e) => {
    e.preventDefault();

    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const submitBtn = document.getElementById('loginBtn');

    // Reset errors
    emailError.textContent = '';
    passwordError.textContent = '';

    // Validate
    const emailErr = Validator.email(emailInput.value);
    const passErr = Validator.password(passwordInput.value);

    if (emailErr) {
      emailError.textContent = emailErr;
      emailInput.focus();
      return;
    }
    if (passErr) {
      passwordError.textContent = passErr;
      passwordInput.focus();
      return;
    }

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate network delay for UX
    setTimeout(() => {
      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      // Get registered users
      const users = Storage.getUsers();
      const user = users.find((u) => u.email === email);

      if (!user) {
        emailError.textContent = 'No account found with this email';
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        return;
      }

      if (user.password !== password) {
        passwordError.textContent = 'Incorrect password';
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        return;
      }

      // Success — store session
      Storage.setCurrentUser({ email: user.email, name: user.name });

      // Remember me
      const rememberMe = document.getElementById('rememberMe');
      if (rememberMe && rememberMe.checked) {
        localStorage.setItem('rememberedEmail', email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }

      // Redirect to dashboard
      window.location.href = 'dashboard.html';
    }, 800);
  };

  // ============================================
  // SIGNUP
  // ============================================

  /**
   * Handle signup form submission.
   * Validates fields, checks for duplicate email, creates user.
   */
  const handleSignup = (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('signupName');
    const emailInput = document.getElementById('signupEmail');
    const passwordInput = document.getElementById('signupPassword');
    const confirmInput = document.getElementById('signupConfirm');

    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const confirmError = document.getElementById('confirmError');

    // Reset errors
    nameError.textContent = '';
    emailError.textContent = '';
    passwordError.textContent = '';
    confirmError.textContent = '';

    // Validate
    const nameErr = Validator.required(nameInput.value, 'Full name');
    const emailErr = Validator.email(emailInput.value);
    const passErr = Validator.password(passwordInput.value);
    const confirmErr = Validator.passwordsMatch(passwordInput.value, confirmInput.value);

    if (nameErr) { nameError.textContent = nameErr; nameInput.focus(); return; }
    if (emailErr) { emailError.textContent = emailErr; emailInput.focus(); return; }
    if (passErr) { passwordError.textContent = passErr; passwordInput.focus(); return; }
    if (confirmErr) { confirmError.textContent = confirmErr; confirmInput.focus(); return; }

    const email = emailInput.value.trim().toLowerCase();

    // Check duplicate email
    const users = Storage.getUsers();
    if (users.some((u) => u.email === email)) {
      emailError.textContent = 'An account with this email already exists';
      return;
    }

    // Create user
    const newUser = {
      name: nameInput.value.trim(),
      email,
      password: passwordInput.value,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    Storage.setUsers(users);

    // Auto-login after signup
    Storage.setCurrentUser({ email: newUser.email, name: newUser.name });

    // Redirect to dashboard
    window.location.href = 'dashboard.html';
  };

  // ============================================
  // FORGOT PASSWORD
  // ============================================

  /**
   * Handle forgot password submission.
   * Checks if email exists, shows success message.
   * (In real app, this would send an email.)
   */
  const handleForgotPassword = (e) => {
    e.preventDefault();

    const emailInput = document.getElementById('forgotEmail');
    const emailError = document.getElementById('forgotEmailError');
    const successMsg = document.getElementById('forgotSuccess');
    const submitBtn = document.getElementById('forgotBtn');

    emailError.textContent = '';
    successMsg.style.display = 'none';

    const err = Validator.email(emailInput.value);
    if (err) {
      emailError.textContent = err;
      return;
    }

    const email = emailInput.value.trim().toLowerCase();
    const users = Storage.getUsers();
    const user = users.find((u) => u.email === email);

    if (!user) {
      // Don't reveal if email exists (security best practice)
      // Instead show generic success
      successMsg.textContent = 'If an account exists with this email, you will receive a password reset link.';
      successMsg.style.display = 'block';
      emailInput.value = '';
      return;
    }

    // In real app: send email with reset link
    successMsg.textContent = 'A password reset link has been sent to your email.';
    successMsg.style.display = 'block';
    emailInput.value = '';
  };

  // ============================================
  // LOGOUT
  // ============================================

  /**
   * Clear session and redirect to login.
   */
  const handleLogout = () => {
    Storage.removeCurrentUser();
    window.location.href = 'login.html';
  };

  // ============================================
  // SESSION CHECK
  // ============================================

  /**
   * Protect dashboard page — redirect to login if not authenticated.
   */
  const checkAuth = () => {
    const currentPage = window.location.pathname.split('/').pop();
    const user = Storage.getCurrentUser();

    // If on dashboard but not logged in, redirect to login
    if (currentPage === 'dashboard.html' && !user) {
      window.location.href = 'login.html';
    }

    // If on login/signup page but already logged in, redirect to dashboard
    if ((currentPage === 'login.html' || currentPage === 'signup.html') && user) {
      window.location.href = 'dashboard.html';
    }
  };

  // ============================================
  // UI HELPERS
  // ============================================

  /**
   * Toggle password visibility.
   * @param {string} inputId - id of the password input (default: 'loginPassword')
   */
  const setupPasswordToggle = (inputId = 'loginPassword') => {
    const toggleBtn = document.getElementById('togglePassword');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', () => {
      const input = document.getElementById(inputId);
      const icon = document.getElementById('passwordIcon');
      if (!input || !icon) return;

      const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
      input.setAttribute('type', type);
      icon.classList.toggle('fa-eye');
      icon.classList.toggle('fa-eye-slash');
    });
  };

  /**
   * Real-time password strength indicator for signup.
   */
  const setupPasswordStrength = () => {
    const pwInput = document.getElementById('signupPassword');
    const strengthBar = document.getElementById('strengthBar');
    if (!pwInput || !strengthBar) return;

    pwInput.addEventListener('input', () => {
      const val = pwInput.value;
      // Remove existing classes
      strengthBar.classList.remove('weak', 'medium', 'strong');

      if (val.length === 0) {
        strengthBar.style.width = '0%';
        return;
      }

      // Calculate strength score
      let score = 0;
      if (val.length >= 6) score++;
      if (val.length >= 10) score++;
      if (/[a-z]/.test(val)) score++;
      if (/[A-Z]/.test(val)) score++;
      if (/[0-9]/.test(val)) score++;
      if (/[^a-zA-Z0-9]/.test(val)) score++;

      if (score <= 2) {
        strengthBar.classList.add('weak');
      } else if (score <= 4) {
        strengthBar.classList.add('medium');
      } else {
        strengthBar.classList.add('strong');
      }
    });
  };

  /**
   * If "Remember me" was checked previously, prefill the email.
   */
  const loadRememberedEmail = () => {
    const remembered = localStorage.getItem('rememberedEmail');
    const emailInput = document.getElementById('loginEmail');
    const rememberCheck = document.getElementById('rememberMe');
    if (remembered && emailInput) {
      emailInput.value = remembered;
      if (rememberCheck) rememberCheck.checked = true;
    }
  };

  // ---- Init on DOM ready ----
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ---- Public API (for use in other modules) ----
  return {
    handleLogout,
    checkAuth,
  };
})();
