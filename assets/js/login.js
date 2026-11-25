/* Login page — validasi form + integrasi NPXAuth */
(function () {
  'use strict';

  const { $, setUser, toast, escapeHTML, getParam, openModal } = window.NPX;
  const Auth = window.NPXAuth;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const EYE_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 6.1A10.8 10.8 0 0 1 12 5.5c6.4 0 10 6.5 10 6.5a17.7 17.7 0 0 1-3.3 4.1"/><path d="M6.3 6.8A17.5 17.5 0 0 0 2 12s3.6 6.5 10 6.5a10.9 10.9 0 0 0 5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

  function init() {
    const view = $('#auth-view');
    const form = $('#login-form');
    if (!view || !form || !Auth) return;

    const user = Auth.getUser();
    if (user) {
      renderLoggedIn(view, user);
      return;
    }

    const emailInput = $('#login-email');
    const passwordInput = $('#login-password');
    const rememberInput = $('#login-remember');
    const submitBtn = $('#login-submit');
    const errorBox = $('#login-error');
    const demoBox = $('#auth-demo');
    const forgotBtn = $('#forgot-password');
    const toggleBtn = $('[data-toggle-password]');

    if (demoBox && !Auth.isDemo()) demoBox.hidden = true;

    const prefill = getParam('email', '');
    if (prefill) emailInput.value = prefill;

    const fieldOf = name => $('[data-field="' + name + '"]');
    const errorOf = name => $('.field-error', fieldOf(name));

    function clearFieldError(name) {
      const field = fieldOf(name);
      if (!field) return;
      field.classList.remove('has-error');
      const input = $('input', field);
      if (input) input.removeAttribute('aria-invalid');
    }

    function setFieldError(name, message) {
      const field = fieldOf(name);
      if (!field) return;
      const error = errorOf(name);
      if (error && message) error.textContent = message;
      field.classList.add('has-error');
      const input = $('input', field);
      if (input) input.setAttribute('aria-invalid', 'true');
    }

    function showError(message) {
      errorBox.textContent = message;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }

    function validate() {
      clearFieldError('email');
      clearFieldError('password');
      hideError();
      let valid = true;
      if (!EMAIL_RE.test(emailInput.value.trim())) {
        setFieldError('email', 'Masukkan alamat email yang valid, contoh nama@email.com.');
        valid = false;
      }
      if (passwordInput.value.length < 6) {
        setFieldError('password', 'Password minimal 6 karakter.');
        valid = false;
      }
      return valid;
    }

    function setLoading(loading) {
      submitBtn.disabled = loading;
      submitBtn.textContent = loading ? 'Memproses…' : 'Masuk';
    }

    function safeNext() {
      const next = getParam('next', '').trim();
      if (!next) return 'index.html';
      if (/^[a-z][a-z0-9+.-]*:/i.test(next) || /^[\\/]{2}/.test(next)) return 'index.html';
      if (next.indexOf('login.html') === 0) return 'index.html';
      return next;
    }

    emailInput.addEventListener('input', () => { clearFieldError('email'); hideError(); });
    passwordInput.addEventListener('input', () => { clearFieldError('password'); hideError(); });

    toggleBtn.addEventListener('click', () => {
      const show = passwordInput.type === 'password';
      passwordInput.type = show ? 'text' : 'password';
      toggleBtn.innerHTML = show ? EYE_OFF : EYE_OPEN;
      toggleBtn.setAttribute('aria-pressed', String(show));
      toggleBtn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
      passwordInput.focus();
    });

    const fillBtn = $('#fill-demo');
    if (fillBtn) {
      fillBtn.addEventListener('click', () => {
        emailInput.value = 'demo@npx.id';
        passwordInput.value = 'npx12345';
        clearFieldError('email');
        clearFieldError('password');
        hideError();
        submitBtn.focus();
      });
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate()) return;
      setLoading(true);
      hideError();
      try {
        const result = await Auth.login(
          emailInput.value.trim(),
          passwordInput.value,
          { remember: rememberInput.checked }
        );
        setUser(result.user);
        toast('Berhasil masuk. Selamat datang, ' + escapeHTML((result.user.name || '').split(' ')[0] || 'kak') + '!', 'success');
        setTimeout(() => { location.href = safeNext(); }, 650);
      } catch (err) {
        showError(err && err.message ? err.message : 'Gagal masuk. Coba lagi.');
        setLoading(false);
      }
    });

    forgotBtn.addEventListener('click', () => openForgotModal(emailInput.value.trim()));

    function openForgotModal(defaultEmail) {
      const modal = openModal({
        title: 'Lupa password',
        body: `<p class="modal-text">Masukkan email akunmu. Kami akan mengirim tautan untuk membuat password baru.</p>
          <div class="field modal-field" id="forgot-field">
            <label for="forgot-email">Email</label>
            <input id="forgot-email" type="email" inputmode="email" autocomplete="email" placeholder="nama@email.com" value="${escapeHTML(defaultEmail)}" required>
            <span class="field-error">Masukkan alamat email yang valid.</span>
          </div>
          <div class="auth-error" id="forgot-error" role="alert" hidden></div>`,
        footer: '<button class="btn btn-ghost" type="button" data-cancel>Batal</button><button class="btn btn-primary" type="button" data-send>Kirim tautan</button>'
      });

      const field = modal.el.querySelector('#forgot-field');
      const input = modal.el.querySelector('#forgot-email');
      const error = modal.el.querySelector('#forgot-error');
      const send = modal.el.querySelector('[data-send]');

      modal.el.querySelector('[data-cancel]').addEventListener('click', () => modal.close());

      async function submitReset() {
        const email = input.value.trim();
        field.classList.remove('has-error');
        error.hidden = true;
        if (!EMAIL_RE.test(email)) {
          field.classList.add('has-error');
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          return;
        }
        send.disabled = true;
        send.textContent = 'Mengirim…';
        try {
          const result = await Auth.requestPasswordReset(email);
          modal.close();
          toast(result.demo
            ? 'Mode demo: tautan reset password disimulasikan dan tidak benar-benar dikirim.'
            : 'Tautan reset password sudah dikirim ke ' + email + '.', 'success');
        } catch (err) {
          error.textContent = err && err.message ? err.message : 'Gagal mengirim tautan. Coba lagi.';
          error.hidden = false;
          send.disabled = false;
          send.textContent = 'Kirim tautan';
        }
      }

      send.addEventListener('click', submitReset);
      input.addEventListener('input', () => {
        field.classList.remove('has-error');
        input.removeAttribute('aria-invalid');
        error.hidden = true;
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); submitReset(); }
      });
      setTimeout(() => input.focus(), 80);
    }
  }

  function renderLoggedIn(view, user) {
    const name = escapeHTML(user.name || 'Pengguna NPX');
    const email = escapeHTML(user.email || '');
    const initial = escapeHTML(String(user.name || 'N').trim().charAt(0).toUpperCase() || 'N');
    view.innerHTML = `
      <div class="auth-logged">
        <span class="avatar">${initial}</span>
        <h1>Halo, ${name}!</h1>
        <p>${email || 'Kamu sudah masuk ke akun NPX.'}</p>
        <div class="auth-logged-links">
          <a class="btn btn-primary btn-block" href="index.html">Lanjut belanja</a>
          <a class="btn btn-outline btn-block" href="products.html">Jelajahi semua produk</a>
          <button class="btn btn-ghost btn-block" type="button" data-logout>Keluar dari akun</button>
        </div>
      </div>`;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
