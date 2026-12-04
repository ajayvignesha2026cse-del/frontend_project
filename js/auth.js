(() => {
  'use strict';

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const deriveDisplayNameFromEmail = (email) => {
    const localPart = email.split('@')[0] || 'Guest';
    const cleaned = localPart.replace(/[._-]+/g, ' ').trim();
    if (!cleaned) return 'Guest User';
    return cleaned
      .split(/\s+/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const initNoticeBanner = () => {
    const banner = document.getElementById('notice-banner');
    const textEl = document.getElementById('notice-banner-text');
    const closeBtn = document.getElementById('notice-banner-close');
    if (!banner || !textEl) return;

    const params = new URLSearchParams(window.location.search);
    const notice = params.get('notice');

    const messages = {
      'sign-in-required': 'Please sign in first to browse movies, theatres, and reserve seats.',
      'admin-required': 'Admin access is required to open the management dashboard.',
      'signed-out': 'You have signed out cleanly. Sign in anytime to continue.'
    };

    if (notice && messages[notice]) {
      textEl.textContent = messages[notice];
      banner.hidden = false;
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        banner.hidden = true;
      });
    }
  };

  const initAuthPage = () => {
    const { CONFIG, setAuthSession } = window.BMSStore;

    const tabUser = document.getElementById('tab-user');
    const tabAdmin = document.getElementById('tab-admin');
    const subtitleEl = document.getElementById('auth-card-subtitle');
    const form = document.getElementById('auth-form');
    const alertEl = document.getElementById('auth-error-alert');

    const emailField = document.getElementById('field-auth-email');
    const passwordField = document.getElementById('field-auth-password');
    const emailInput = document.getElementById('auth-email');
    const passwordInput = document.getElementById('auth-password');
    const emailErrorEl = document.getElementById('auth-email-error');
    const passwordErrorEl = document.getElementById('auth-password-error');
    const submitBtn = document.getElementById('auth-submit-btn');

    const demoTitleEl = document.getElementById('demo-box-title');
    const demoCredsEl = document.getElementById('demo-box-creds');
    const fillDemoBtn = document.getElementById('fill-demo-btn');

    if (!form || !emailInput || !passwordInput || !submitBtn) return;

    let activeRole = 'user';
    const touched = { email: false, password: false };

    const validateEmail = (value) => {
      const trimmed = value.trim();
      if (!trimmed) return { valid: false, message: 'Please enter your email address.' };
      if (!EMAIL_REGEX.test(trimmed)) {
        return { valid: false, message: 'Enter a valid email address (e.g. name@example.com).' };
      }
      return { valid: true, message: '' };
    };

    const validatePassword = (value) => {
      if (!value) return { valid: false, message: 'Please enter your password.' };
      if (value.length < 6) {
        return { valid: false, message: 'Password must be at least 6 characters.' };
      }
      return { valid: true, message: '' };
    };

    const applyFieldState = (fieldEl, inputEl, errorEl, result, isTouched) => {
      fieldEl.classList.remove('form-field--valid', 'form-field--invalid');
      if (!isTouched) {
        errorEl.textContent = '';
        inputEl.setAttribute('aria-invalid', 'false');
        return;
      }
      if (result.valid) {
        fieldEl.classList.add('form-field--valid');
        errorEl.textContent = '';
        inputEl.setAttribute('aria-invalid', 'false');
      } else {
        fieldEl.classList.add('form-field--invalid');
        errorEl.textContent = result.message;
        inputEl.setAttribute('aria-invalid', 'true');
      }
    };

    const updateFormState = () => {
      const emailRes = validateEmail(emailInput.value);
      const passRes = validatePassword(passwordInput.value);

      applyFieldState(emailField, emailInput, emailErrorEl, emailRes, touched.email);
      applyFieldState(passwordField, passwordInput, passwordErrorEl, passRes, touched.password);

      submitBtn.disabled = !(emailRes.valid && passRes.valid);
      return emailRes.valid && passRes.valid;
    };

    const switchRole = (role) => {
      activeRole = role;
      const isAdmin = role === 'admin';

      if (tabUser) tabUser.setAttribute('aria-selected', String(!isAdmin));
      if (tabAdmin) tabAdmin.setAttribute('aria-selected', String(isAdmin));

      if (alertEl) {
        alertEl.hidden = true;
        alertEl.textContent = '';
      }

      if (subtitleEl) {
        subtitleEl.textContent = isAdmin
          ? 'Sign in with administrator credentials to manage movies, theatres, and bookings.'
          : 'Sign in with your email to browse movies, theatres, and select seats.';
      }

      submitBtn.textContent = isAdmin ? 'Sign In as Admin' : 'Sign In as User';

      const demo = isAdmin ? CONFIG.demoUsers.admin : CONFIG.demoUsers.user;
      if (demoTitleEl) {
        demoTitleEl.textContent = isAdmin ? 'Demo Admin Credentials' : 'Demo User Credentials';
      }
      if (demoCredsEl) {
        demoCredsEl.innerHTML = `Email: ${demo.email}<br>Password: ${demo.password}`;
      }
    };

    if (tabUser) tabUser.addEventListener('click', () => switchRole('user'));
    if (tabAdmin) tabAdmin.addEventListener('click', () => switchRole('admin'));

    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => {
        const demo = activeRole === 'admin' ? CONFIG.demoUsers.admin : CONFIG.demoUsers.user;
        emailInput.value = demo.email;
        passwordInput.value = demo.password;
        touched.email = true;
        touched.password = true;
        if (alertEl) alertEl.hidden = true;
        updateFormState();
      });
    }

    [
      [emailInput, 'email'],
      [passwordInput, 'password']
    ].forEach(([el, key]) => {
      el.addEventListener('input', () => {
        touched[key] = true;
        if (alertEl) alertEl.hidden = true;
        updateFormState();
      });
      el.addEventListener('blur', () => {
        touched[key] = true;
        updateFormState();
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      touched.email = true;
      touched.password = true;
      if (!updateFormState()) return;

      const enteredEmail = emailInput.value.trim().toLowerCase();
      const enteredPass = passwordInput.value;

      if (activeRole === 'admin') {
        const adminDemo = CONFIG.demoUsers.admin;
        if (
          enteredEmail !== adminDemo.email.toLowerCase() ||
          enteredPass !== adminDemo.password
        ) {
          if (alertEl) {
            alertEl.textContent =
              'Invalid admin credentials. Use admin@bookmyshowcase.com / Admin@123.';
            alertEl.hidden = false;
          }
          return;
        }

        setAuthSession({
          role: 'admin',
          name: adminDemo.name,
          email: adminDemo.email,
          signedInAt: new Date().toISOString()
        });
        window.location.href = 'admin.html';
        return;
      }

      // User Sign-In: accept demo account or any valid email + 6+ char password
      const userDemo = CONFIG.demoUsers.user;
      const isDemoUser = enteredEmail === userDemo.email.toLowerCase();
      if (isDemoUser && enteredPass !== userDemo.password) {
        if (alertEl) {
          alertEl.textContent = 'Incorrect password for demo user account (use User@123).';
          alertEl.hidden = false;
        }
        return;
      }

      const displayName = isDemoUser ? userDemo.name : deriveDisplayNameFromEmail(enteredEmail);

      setAuthSession({
        role: 'user',
        name: displayName,
        email: enteredEmail,
        signedInAt: new Date().toISOString()
      });

      window.location.href = 'categories.html';
    });

    switchRole('user');
    updateFormState();
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.BMSStore.initTheme();
    initNoticeBanner();
    initAuthPage();
  });
})();
