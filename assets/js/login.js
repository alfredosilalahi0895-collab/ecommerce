/* Halaman akun NPX: masuk atau daftar cukup dengan alamat email.
   Tidak ada kata sandi atau kode OTP. Sesi disimpan lokal, sedangkan produk
   dan pesanan tetap ditulis ke Supabase lewat jembatan VSupa. */
(function () {
  'use strict';

  const { $, toast, getParam, setUser, escapeHTML } = window.NPX;
  const Auth = window.NPXAuth;
  const view = $('#auth-view');
  if (!view || !Auth) return;

  const form = $('#login-form');
  const emailInput = $('#login-email');
  const errorBox = $('#login-error');
  const submitBtn = $('#login-submit');
  const title = $('#auth-title');
  const intro = $('#auth-intro');
  const footText = $('#auth-foot-text');
  const footBtn = $('#auth-foot-btn');
  const tabLogin = $('#mode-login');
  const tabRegister = $('#mode-register');
  const tablist = $('#auth-switch');

  /* Aturan sengaja longan: yang penting ada tanda @. */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+$/;

  const COPY = {
    login: {
      title: 'Masuk',
      intro: 'Pakai email yang biasa kamu pakai. Kami langsung mengenali akunmu.',
      button: 'Masuk',
      foot: 'Belum punya akun?',
      footBtn: 'Daftar',
      ok: 'Berhasil masuk. Selamat datang kembali, '
    },
    register: {
      title: 'Daftar',
      intro: 'Buat akun dengan email apa pun yang berisi tanda @. Tanpa kata sandi.',
      button: 'Buat akun',
      foot: 'Sudah punya akun?',
      footBtn: 'Masuk',
      ok: 'Akun dibuat. Selamat datang, '
    }
  };

  const ROLE_INTRO = {
    buyer: {
      login: 'Pakai email yang biasa kamu pakai. Kami langsung mengenali akunmu.',
      register: 'Buat akun untuk berbelanja. Cukup email, tanpa kata sandi.'
    },
    seller: {
      login: 'Pakai email tokomu untuk mengelola produk dan pesanan.',
      register: 'Buat akun penjual untuk mengelola katalog. Cukup email, tanpa kata sandi.'
    }
  };

  let mode = 'login';
  let role = 'buyer';

  function safeNext() {
    const next = getParam('next', '').trim();
    if (!next) return role === 'seller' ? 'seller.html' : 'index.html';
    if (/^[a-z][a-z0-9+.-]*:/i.test(next) || /^[\\/]{2}/.test(next)) return 'index.html';
    if (next.indexOf('login.html') === 0) return 'index.html';
    if (next.indexOf('seller.html') === 0 && role !== 'seller') return 'index.html';
    return next;
  }

  function hideError() {
    errorBox.hidden = true;
    errorBox.textContent = '';
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function setFieldError(message) {
    const field = $('[data-field="email"]');
    field.classList.add('has-error');
    emailInput.setAttribute('aria-invalid', 'true');
    const label = $('.field-error', field);
    if (label && message) label.textContent = message;
  }

  function clearFieldError() {
    const field = $('[data-field="email"]');
    field.classList.remove('has-error');
    emailInput.removeAttribute('aria-invalid');
  }

  function applyMode(next) {
    mode = next;
    const copy = COPY[next];
    const register = next === 'register';
    title.textContent = copy.title;
    intro.textContent = ROLE_INTRO[role][next];
    footText.textContent = copy.foot;
    footBtn.textContent = copy.footBtn;
    submitBtn.textContent = copy.button;
    tablist.classList.toggle('is-register', register);
    [tabLogin, tabRegister].forEach(tab => {
      const active = tab.dataset.mode === next;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    hideError();
  }

  function applyRole(next) {
    role = next === 'seller' ? 'seller' : 'buyer';
    Array.prototype.forEach.call(document.querySelectorAll('.auth-role-btn'), btn => {
      const active = btn.dataset.role === role;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    intro.textContent = ROLE_INTRO[role][mode];
    hideError();
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    submitBtn.textContent = loading ? 'Menyiapkan…' : COPY[mode].button;
    submitBtn.setAttribute('aria-busy', String(loading));
  }

  [tabLogin, tabRegister].forEach(tab => {
    tab.addEventListener('click', () => {
      applyMode(tab.dataset.mode);
      emailInput.focus();
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('.auth-role-btn'), btn => {
    btn.addEventListener('click', () => applyRole(btn.dataset.role));
  });

  footBtn.addEventListener('click', () => {
    const next = mode === 'login' ? 'register' : 'login';
    applyMode(next);
    emailInput.focus();
  });

  emailInput.addEventListener('input', () => { clearFieldError(); hideError(); });

  const prefill = getParam('email', '');
  if (prefill) emailInput.value = prefill;
  applyMode('login');
  applyRole(getParam('role', '') === 'seller' ? 'seller' : 'buyer');

  form.addEventListener('submit', async event => {
    event.preventDefault();
    clearFieldError();
    hideError();

    const email = emailInput.value.trim();
    if (!EMAIL_RE.test(email)) {
      setFieldError('Tulis alamat yang berisi tanda @, misalnya nama@email.com.');
      emailInput.focus();
      return;
    }

    setLoading(true);
    try {
      const result = await Auth.login(email, '', { remember: true, role: role });
      setUser(result.user);
      if (window.VSupa) {
        await Promise.resolve(window.VSupa.ready);
        if (window.VSupa.saveUser) await window.VSupa.saveUser(result.user);
      }
      let shop = null;
      if (role === 'seller' && window.VSupa && window.VSupa.ensureShop) {
        shop = await window.VSupa.ensureShop(result.user);
      }
      const first = escapeHTML((result.user.name || 'kak').split(' ')[0] || 'kak');
      const message = role === 'seller'
        ? (shop
          ? 'Toko ' + escapeHTML(shop.name) + ' siap dipakai.'
          : 'Akun penjual dibuat. Toko belum tersimpan; coba lagi dari dashboard.')
        : COPY[mode].ok + first + '!';
      toast(message, shop || role !== 'seller' ? 'success' : 'error');
      setTimeout(() => { location.href = safeNext(); }, 450);
    } catch (error) {
      showError(error && error.message ? error.message : 'Gagal menyiapkan akun. Coba lagi.');
    } finally {
      setLoading(false);
    }
  });
})();
