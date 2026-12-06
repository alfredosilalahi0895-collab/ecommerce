/* ============================================================
   NPX E-Commerce, Authentication adapter

   Mode default: "demo" (belum butuh database).
   - Email apa pun yang valid + password minimal 6 karakter bisa masuk.
   - Sesi disimpan di localStorage (atau sessionStorage jika
     "Ingat saya" tidak dicentang).

   Saat backend/database siap:
   1. Ubah `mode` menjadi "api".
   2. Isi `apiBase` (contoh: "https://api.tokokamu.id").
   3. Sesuaikan `endpoints` dengan route backend kamu.
   4. Backend login harus menerima JSON:
        { "email": "...", "password": "...", "remember": true, "role": "pembeli|penjual" }
      dan membalas JSON minimal:
        {
          "token": "token-sesi",
          "user": { "name": "Nama", "email": "nama@email.com", "role": "buyer|seller" }
        }
      Respons boleh dibungkus { "data": { ... } }.
      Token opsional jika autentikasi memakai cookie HttpOnly.

   Konfigurasi juga bisa dioverride sebelum file ini dimuat:
     window.NPX_AUTH_CONFIG = { mode: 'api', apiBase: 'https://...' };
   ============================================================ */
(function () {
  'use strict';

  const DEFAULTS = {
    mode: 'demo', // 'demo' | 'api'
    apiBase: '',
    endpoints: {
      login: '/api/auth/login',
      logout: '/api/auth/logout',
      me: '/api/auth/me',
      forgot: '/api/auth/forgot-password'
    },
    demoPasswordMin: 6,
    demoDelay: 450
  };

  const overrides = window.NPX_AUTH_CONFIG || {};
  const CONFIG = Object.assign({}, DEFAULTS, overrides, {
    endpoints: Object.assign({}, DEFAULTS.endpoints, overrides.endpoints || {})
  });

  const USER_KEY = 'npx_user';
  const TOKEN_KEY = 'npx_token';
  /* Akun demo: cukup ada tanda @, tidak perlu titik atau kata sandi. */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+$/;

  class AuthError extends Error {
    constructor(message, code, status) {
      super(message);
      this.name = 'AuthError';
      this.code = code || 'auth';
      this.status = status || 0;
    }
  }

  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function nameFromEmail(email) {
    const local = normalizeEmail(email).split('@')[0] || '';
    const name = local.replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();
    return name || 'Pengguna NPX';
  }

  function normalizeUser(raw, fallbackEmail) {
    const user = Object.assign({}, raw || {});
    user.email = normalizeEmail(user.email || fallbackEmail);
    user.name = String(user.name || user.nama || user.fullName || user.full_name || '').trim() || nameFromEmail(user.email);
    const role = String(user.role || user.peran || '').toLowerCase();
    user.role = (role === 'seller' || role === 'penjual') ? 'seller'
      : (role === 'buyer' || role === 'pembeli') ? 'buyer' : 'buyer';
    return user;
  }

  function readJSON(storage, key) {
    try {
      const raw = storage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function readToken() {
    try {
      return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function getUser() {
    return readJSON(sessionStorage, USER_KEY) || readJSON(localStorage, USER_KEY);
  }

  function isLoggedIn() {
    return Boolean(getUser());
  }

  function rememberActive() {
    try {
      return Boolean(localStorage.getItem(TOKEN_KEY) || localStorage.getItem(USER_KEY));
    } catch (e) {
      return false;
    }
  }

  function writeSession(user, token, remember) {
    clearSession();
    const storage = remember ? localStorage : sessionStorage;
    try {
      storage.setItem(USER_KEY, JSON.stringify(user));
      storage.setItem(TOKEN_KEY, token || '');
    } catch (e) {
      throw new AuthError('Browser tidak bisa menyimpan sesi. Periksa pengaturan penyimpanan situs.', 'storage');
    }
  }

  function setUser(user) {
    if (!user) {
      clearSession();
      return;
    }
    try {
      const storage = rememberActive() ? localStorage : sessionStorage;
      storage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      /* diamkan: UI tetap bisa memakai data dari respons login */
    }
  }

  function clearSession() {
    [localStorage, sessionStorage].forEach(storage => {
      try {
        storage.removeItem(USER_KEY);
        storage.removeItem(TOKEN_KEY);
      } catch (e) {
        /* noop */
      }
    });
  }

  function endpointUrl(name) {
    const path = CONFIG.endpoints[name];
    if (!path) throw new AuthError('Endpoint auth "' + name + '" belum dikonfigurasi.', 'config');
    return (CONFIG.apiBase || '') + path;
  }

  async function request(name, options) {
    options = options || {};
    const headers = Object.assign(
      { Accept: 'application/json' },
      options.body ? { 'Content-Type': 'application/json' } : {},
      options.headers || {}
    );
    const token = readToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    const init = Object.assign({ credentials: 'include' }, options, { headers: headers });
    let response;
    try {
      response = await fetch(endpointUrl(name), init);
    } catch (e) {
      throw new AuthError('Tidak bisa menghubungi server. Periksa koneksi atau konfigurasi API.', 'network');
    }

    let body = null;
    try {
      const text = await response.text();
      body = text ? JSON.parse(text) : null;
    } catch (e) {
      body = null;
    }

    if (!response.ok) {
      const message = (body && (body.message || body.error || body.errors)) || 'Email atau password salah.';
      throw new AuthError(typeof message === 'string' ? message : 'Permintaan gagal. Coba lagi.', 'auth', response.status);
    }
    return body;
  }

  async function login(email, password, options) {
    options = options || {};
    email = normalizeEmail(email);
    password = String(password || '');

    if (!EMAIL_RE.test(email)) {
      throw new AuthError('Format email belum benar.', 'invalid-email');
    }
    if (CONFIG.mode !== 'demo' && password.length < CONFIG.demoPasswordMin) {
      throw new AuthError('Password minimal ' + CONFIG.demoPasswordMin + ' karakter.', 'invalid-password');
    }

    let user;
    let token;

    if (CONFIG.mode === 'api') {
      const result = await request('login', {
        method: 'POST',
        body: JSON.stringify({
          email: email,
          password: password,
          remember: options.remember !== false,
          role: options.role === 'seller' ? 'seller' : 'buyer'
        })
      });
      const data = result && result.data ? result.data : result || {};
      const rawUser = data.user || data.profile || data.userData;
      if (!rawUser) throw new AuthError('Respons server tidak berisi data pengguna.', 'bad-response');
      token = data.token || data.access_token || data.accessToken || '';
      user = normalizeUser(rawUser, email);
    } else {
      await delay(CONFIG.demoDelay);
      user = {
        name: nameFromEmail(email),
        email: email,
        provider: 'demo',
        role: options.role === 'seller' ? 'seller' : 'buyer'
      };
      token = 'demo-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    }

    writeSession(user, token, options.remember !== false);
    return { user: user, token: token };
  }

  function logout() {
    // Kirim request logout lebih dulu (token masih terbaca), lalu hapus sesi
    // lokal segera agar UI tidak sempat menggambar ulang sebagai "masih masuk".
    const remote = CONFIG.mode === 'api'
      ? request('logout', { method: 'POST', body: JSON.stringify({}) }).catch(() => {})
      : Promise.resolve();
    clearSession();
    return remote;
  }

  async function requestPasswordReset(email) {
    email = normalizeEmail(email);
    if (!EMAIL_RE.test(email)) {
      throw new AuthError('Format email belum benar.', 'invalid-email');
    }
    if (CONFIG.mode === 'demo') {
      await delay(CONFIG.demoDelay);
      return { ok: true, demo: true };
    }
    await request('forgot', {
      method: 'POST',
      body: JSON.stringify({ email: email })
    });
    return { ok: true };
  }

  async function refreshUser() {
    if (CONFIG.mode !== 'api') return getUser();
    const result = await request('me', { method: 'GET' });
    const data = result && result.data ? result.data : result || {};
    const rawUser = data.user || data.profile || data.userData || data;
    if (!rawUser || !rawUser.email) throw new AuthError('Sesi tidak valid.', 'invalid-session', 401);
    const user = normalizeUser(rawUser);
    setUser(user);
    return user;
  }

  window.NPXAuth = {
    config: CONFIG,
    login: login,
    register: (email, options) => login(email, '', options),
    logout: logout,
    requestPasswordReset: requestPasswordReset,
    refreshUser: refreshUser,
    getUser: getUser,
    setUser: setUser,
    getToken: readToken,
    isLoggedIn: isLoggedIn,
    isSeller: () => { const u = getUser(); return Boolean(u && u.role === 'seller'); },
    isDemo: () => CONFIG.mode === 'demo',
    clearSession: clearSession,
    AuthError: AuthError
  };
})();
