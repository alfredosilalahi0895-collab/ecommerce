/* ============================================================
   NPX E-Commerce, Shared application layer
   ============================================================ */
(function () {
  'use strict';

  const D = window.NPXData;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  const ICONS = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.5a2 2 0 0 0 2-1.5L20.5 7H6"/><circle cx="9.5" cy="20" r="1.5"/><circle cx="17.5" cy="20" r="1.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 5.8a5 5 0 0 0-7.1 0L12 7.5l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.1a5 5 0 0 0 0-7.1Z"/></svg>',
    heartFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.8 5.8a5 5 0 0 0-7.1 0L12 7.5l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.1a5 5 0 0 0 0-7.1Z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l-2 2V11.5a8.5 8.5 0 1 1 18 0Z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
    closeCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5L2.6 9.4l6.5-.9Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12.5 5 5L20 6.5"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.7 3.2 8.1 7.5 9.5 4.3-1.4 7.5-4.8 7.5-9.5V6Z"/><path d="m9 12 2 2 4-4"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="1.6"/><circle cx="18" cy="19" r="1.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9.5 20v-6h5v6"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>'
  };

  /* ---------- helpers ---------- */
  const escapeHTML = s => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');

  const rupiah = n => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  const productImage = p => (p && p.image) || (p ? 'assets/img/products/' + p.id + '.jpg' : 'assets/img/placeholder.jpg');
  const compact = n => {
    n = Number(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace('.', ',').replace(',0', '') + 'jt';
    if (n >= 1000) return (n / 1000).toFixed(1).replace('.', ',').replace(',0', '') + 'rb';
    return String(n);
  };
  const starsHTML = r => {
    let out = '<span class="stars" aria-label="' + r + ' dari 5 bintang">';
    for (let i = 1; i <= 5; i++) {
      out += `<span class="star ${i <= Math.round(r) ? 'is-on' : ''}">${ICONS.star}</span>`;
    }
    return out + '</span>';
  };
  const formatDate = (d, long) => {
    const date = d instanceof Date ? d : new Date(d);
    return date.toLocaleDateString('id-ID', long
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : { day: 'numeric', month: 'short', year: 'numeric' });
  };
  /* QR demo yang sama dipakai halaman pembayaran dan ringkasan pesanan. */
  const qrSvg = seed => {
    const size = 21;
    const cell = 5;
    const margin = 2;
    const total = (size + margin * 2) * cell;
    let hash = 0;
    for (let i = 0; i < String(seed).length; i++) hash = ((hash << 5) - hash + String(seed).charCodeAt(i)) | 0;
    hash = Math.abs(hash) || 1;
    let rects = '';
    const finder = (x, y, ox, oy) => {
      const dx = x - ox;
      const dy = y - oy;
      if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return null;
      return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const f1 = finder(x, y, 0, 0);
        const f2 = finder(x, y, 14, 0);
        const f3 = finder(x, y, 0, 14);
        let dark;
        if (f1 !== null) dark = f1;
        else if (f2 !== null) dark = f2;
        else if (f3 !== null) dark = f3;
        else {
          hash = (hash * 1103515245 + 12345) >>> 0;
          dark = (hash % 100) < 46;
        }
        if (dark) rects += `<rect x="${(x + margin) * cell}" y="${(y + margin) * cell}" width="${cell}" height="${cell}" fill="#111827"/>`;
      }
    }
    return `<svg viewBox="0 0 ${total} ${total}" role="img" aria-label="Kode QRIS demo" xmlns="http://www.w3.org/2000/svg"><rect width="${total}" height="${total}" fill="#fff"/>${rects}</svg>`;
  };

  const getParam = (key, fallback) => {
    const v = new URLSearchParams(location.search).get(key);
    return v === null ? (fallback === undefined ? null : fallback) : v;
  };
  const debounce = (fn, ms) => {
    let t;
    return function () {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, arguments), ms);
    };
  };

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { return false; }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch (e) { /* noop */ }
    }
  };

  function getUser() {
    if (window.NPXAuth && typeof NPXAuth.getUser === 'function') return NPXAuth.getUser();
    return store.get('npx_user', null);
  }
  function setUser(user) {
    if (window.NPXAuth && typeof NPXAuth.setUser === 'function') NPXAuth.setUser(user);
    else store.set('npx_user', user);
    paintAccount();
  }
  function logout() {
    if (window.NPXAuth && typeof NPXAuth.logout === 'function') NPXAuth.logout();
    else store.remove('npx_user');
    paintAccount();
    toast('Kamu sudah keluar dari akun.', 'info');
    setTimeout(() => { if (location.pathname.split('/').pop() === 'login.html') location.href = 'index.html'; }, 500);
  }

  /* ---------- voucher ---------- */
  const VOUCHERS = {
    NPX10: { type: 'percent', value: 10, max: 30000, min: 100000, label: 'Diskon 10% (maks. Rp30.000)' },
    SNACK15: { type: 'percent', value: 15, max: 40000, min: 120000, label: 'Diskon 15% (maks. Rp40.000)' },
    GRATISONGKIR: { type: 'shipping', min: 150000, label: 'Gratis ongkir' }
  };

  function validateVoucher(code, subtotal) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { error: 'Masukkan kode voucher terlebih dahulu.' };
    const v = VOUCHERS[code];
    if (!v) return { error: 'Kode voucher tidak ditemukan. Coba NPX10, SNACK15, atau GRATISONGKIR.' };
    if (subtotal < v.min) return { error: `Minimal belanja ${rupiah(v.min)} untuk memakai kode ${code}.` };
    return {
      code: code,
      label: v.label,
      discount: v.type === 'percent' ? Math.min(v.max, Math.round(subtotal * v.value / 100)) : 0,
      freeShipping: v.type === 'shipping',
      min: v.min
    };
  }
  function getVoucher() { return store.get('npx_voucher', null); }
  function saveVoucher(v) { store.set('npx_voucher', v); }
  function clearVoucher() { store.remove('npx_voucher'); }

  /* ---------- wishlist ---------- */
  function getWishlist() { return store.get('npx_wishlist', []); }
  function isWishlisted(id) { return getWishlist().indexOf(id) !== -1; }
  function toggleWishlist(id) {
    const list = getWishlist();
    const i = list.indexOf(id);
    let active;
    if (i === -1) { list.push(id); active = true; }
    else { list.splice(i, 1); active = false; }
    store.set('npx_wishlist', list);
    $$('[data-wish="' + id + '"]').forEach(btn => {
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.innerHTML = active ? ICONS.heartFill : ICONS.heart;
    });
    refreshBadges();
    const p = D.findProduct(id);
    toast(active ? `“${p ? p.name.split(', ')[0] : 'Produk'}” disimpan ke wishlist.` : 'Produk dihapus dari wishlist.', active ? 'success' : 'info');
    document.dispatchEvent(new CustomEvent('npx:wishlist-change', { detail: { id, active } }));
    return active;
  }

  /* ---------- cart ---------- */
  function getCart() { return store.get('npx_cart', []); }
  function saveCart(cart) {
    store.set('npx_cart', cart);
    refreshBadges();
  }
  function cartCount() { return getCart().reduce((n, i) => n + (Number(i.qty) || 0), 0); }

  function addToCart(productId, variantLabel, qty) {
    const p = D.findProduct(productId);
    if (!p) return false;
    qty = Math.max(1, Number(qty) || 1);
    const v = p.variants.find(x => x.label === variantLabel) || p.variants[0];
    const cart = getCart();
    const found = cart.find(i => i.id === p.id && i.variant === v.label);
    const max = Math.min(10, Math.max(1, v.stock || p.stock || 10));
    if (found) found.qty = Math.min(max, found.qty + qty);
    else cart.push({ id: p.id, variant: v.label, qty: Math.min(qty, max), selected: true });
    saveCart(cart);
    toast(`${p.name.split(', ')[0]} masuk keranjang.`, 'success');
    document.dispatchEvent(new CustomEvent('npx:cart-change'));
    return true;
  }

  function cartDetails() {
    return getCart().map(item => {
      const product = D.findProduct(item.id);
      if (!product) return null;
      const variant = product.variants.find(v => v.label === item.variant) || product.variants[0];
      return {
        ...item,
        product,
        variantData: variant,
        shop: D.findShop(product.shop),
        lineTotal: variant.price * item.qty
      };
    }).filter(Boolean);
  }

  function refreshBadges() {
    const c = cartCount();
    $$('[data-cart-count]').forEach(el => {
      el.textContent = c > 99 ? '99+' : String(c);
      el.hidden = c === 0;
      el.classList.toggle('is-empty', c === 0);
    });
    const w = getWishlist().length;
    $$('[data-wish-count]').forEach(el => {
      el.textContent = w > 99 ? '99+' : String(w);
      el.hidden = w === 0;
    });
  }

  /* ---------- toast & modal ---------- */
  function toast(message, type) {
    type = type || 'success';
    let stack = $('#toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'toast-stack';
      stack.className = 'toast-stack';
      document.body.appendChild(stack);
    }
    const icons = {
      success: ICONS.check,
      error: ICONS.closeCircle,
      info: ICONS.bell
    };
    const el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span class="toast-msg">${message}</span><button class="toast-close" aria-label="Tutup">${ICONS.close}</button>`;
    stack.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    const remove = () => {
      el.classList.remove('is-visible');
      setTimeout(() => el.remove(), 220);
    };
    el.querySelector('.toast-close').addEventListener('click', remove);
    setTimeout(remove, 3200);
  }

  function openModal(opts) {
    opts = opts || {};
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="modal ${opts.size ? 'modal--' + opts.size : ''}" role="dialog" aria-modal="true" aria-label="${escapeHTML(opts.title || 'Dialog')}">
      <header class="modal-head">
        <h2>${opts.title || ''}</h2>
        <button class="icon-btn modal-close" aria-label="Tutup">${ICONS.close}</button>
      </header>
      <div class="modal-body">${opts.body || ''}</div>
      ${opts.footer ? `<footer class="modal-foot">${opts.footer}</footer>` : ''}
    </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => overlay.classList.add('is-visible'));
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      overlay.classList.remove('is-visible');
      setTimeout(() => {
        overlay.remove();
        if (!$('.modal-overlay')) document.body.classList.remove('modal-open');
      }, 200);
      document.dispatchEvent(new CustomEvent('npx:modal-close'));
    }
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.querySelector('.modal-close').addEventListener('click', close);
    return { el: overlay, close: close, body: overlay.querySelector('.modal-body') };
  }

  function confirmDialog(opts) {
    return new Promise(resolve => {
      const m = openModal({
        title: opts.title || 'Konfirmasi',
        body: `<p class="modal-text">${opts.message || ''}</p>`,
        footer: `<button class="btn btn-ghost" data-cancel>${opts.cancelLabel || 'Batal'}</button><button class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'}" data-ok>${opts.okLabel || 'Ya, lanjutkan'}</button>`
      });
      let answered = false;
      m.el.querySelector('[data-cancel]').addEventListener('click', () => { answered = true; m.close(); resolve(false); });
      m.el.querySelector('[data-ok]').addEventListener('click', () => { answered = true; m.close(); resolve(true); });
      m.el.addEventListener('click', e => {
        if (e.target === m.el && !answered) resolve(false);
      });
    });
  }

  /* ---------- address, orders ---------- */
  const defaultAddress = {
    name: 'Alfredo Pratama',
    phone: '0812 3456 7890',
    address: 'Jl. Melati Indah No. 12, RT 04 / RW 02, Medan Baru',
    city: 'Medan',
    province: 'Sumatera Utara',
    postal: '20153',
    label: 'Rumah'
  };
  function getAddress() {
    const a = store.get('npx_address', null);
    if (!a) return Object.assign({}, defaultAddress);
    return Object.assign({}, defaultAddress, a);
  }
  function saveAddress(a) { store.set('npx_address', a); }

  const STATUS = {
    belum_bayar: { label: 'Belum Bayar', tone: 'warning', step: 1 },
    dibayar: { label: 'Dibayar', tone: 'success', step: 1 },
    dikemas: { label: 'Dikemas', tone: 'info', step: 2 },
    dikirim: { label: 'Dikirim', tone: 'primary', step: 3 },
    selesai: { label: 'Selesai', tone: 'success', step: 4 },
    dibatalkan: { label: 'Dibatalkan', tone: 'muted', step: 0 }
  };

  const SHIPPING = [
    { id: 'reg', label: 'Reguler', note: 'JNE / SiCepat, 2-4 hari', price: 12000 },
    { id: 'next', label: 'Next Day', note: 'J&T Express, besok tiba', price: 25000 },
    { id: 'instant', label: 'Instan', note: 'GoSend, ±2 jam (area Medan)', price: 38000 }
  ];
  const PAYMENTS = [
    { id: 'va', label: 'BCA Virtual Account', note: 'Transfer via m-BCA / ATM', icon: '🏦' },
    { id: 'qris', label: 'QRIS / E-Wallet', note: 'GoPay, OVO, DANA, ShopeePay', icon: '📱' },
    { id: 'cod', label: 'COD', note: 'Bayar tunai saat paket tiba', icon: '💵' }
  ];

  function newOrderId() {
    const d = new Date();
    const p = n => String(n).padStart(2, '0');
    return 'NPX-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function getOrders() { return store.get('npx_orders', []); }
  function saveOrders(orders) { store.set('npx_orders', orders); }

  /* ---------- product card ---------- */
  function productCard(p) {
    const v = p.variants[0];
    const disc = v.original > v.price ? Math.round((1 - v.price / v.original) * 100) : 0;
    const shop = D.findShop(p.shop);
    const wished = isWishlisted(p.id);
    const tag = p.freeShipping
      ? '<span class="tag tag-ship">Gratis Ongkir</span>'
      : (p.group === 'snack' ? '<span class="tag tag-fresh">Snack</span>' : '<span class="tag tag-orig">Original</span>');
    return `<article class="product-card" data-product="${p.id}">
      <div class="product-media">
        <a class="media-link" href="product.html?id=${encodeURIComponent(p.id)}" aria-label="${escapeHTML(p.name)}">
          <div class="art"><img src="${escapeHTML(productImage(p))}" alt="${escapeHTML(p.name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'"></div>
          <div class="badge-stack">
            ${p.flash ? '<span class="badge badge-flash">Flash Sale</span>' : ''}
            ${disc > 0 ? `<span class="badge badge-disc">-${disc}%</span>` : ''}
          </div>
          ${p.badge ? `<span class="ribbon-tag">${escapeHTML(p.badge)}</span>` : ''}
        </a>
        <button class="wish-btn ${wished ? 'active' : ''}" type="button" data-wish="${p.id}" aria-label="Simpan ke wishlist" aria-pressed="${wished}">${wished ? ICONS.heartFill : ICONS.heart}</button>
        <button class="quick-add" type="button" data-quickadd="${p.id}" aria-label="Tambah ke keranjang">${ICONS.plus}</button>
      </div>
      <div class="product-body">
        <div class="product-tags">${tag}${p.badge === 'Original' ? '<span class="tag tag-orig">100% Ori</span>' : ''}</div>
        <a class="product-name" href="product.html?id=${encodeURIComponent(p.id)}">${escapeHTML(p.name)}</a>
        <div class="price-row">
          <span class="price">${rupiah(v.price)}</span>
          ${v.original > v.price ? `<span class="old">${rupiah(v.original)}</span>` : ''}
        </div>
        <div class="product-meta">
          ${Number(p.rating) > 0 ? `<span class="rating">${ICONS.star}${Number(p.rating).toFixed(1)}</span>` : '<span class="rating muted">Belum ada rating</span>'}
          ${Number(p.sold) > 0 ? `<span class="sep-dot"> / </span><span class="sold">${compact(p.sold)} terjual</span>` : ''}
        </div>
        <div class="product-loc">${ICONS.pin}<span>${escapeHTML(shop ? shop.location : 'Indonesia')}</span></div>
      </div>
    </article>`;
  }

  /* ---------- header & footer ---------- */
  const pageName = () => location.pathname.split('/').pop() || 'index.html';
  const activeClass = name => pageName() === name ? ' is-active' : '';
  function loginHref() {
    if (pageName() === 'login.html') return 'login.html';
    return 'login.html?next=' + encodeURIComponent(pageName() + location.search);
  }

  function brandHTML(extraClass) {
    return `<a class="brand ${extraClass || ''}" href="index.html" aria-label="NPX E-Commerce, beranda">
      <img class="brand-mark" src="assets/img/logo.png" alt="" width="38" height="38" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'">
      <span class="brand-text"><strong>npx</strong><span>e-commerce</span></span>
    </a>`;
  }

  function accountHTML() {
    const user = getUser();
    if (!user) {
      return `<a class="login-btn" href="${loginHref()}">${ICONS.user}<span>Masuk</span></a>`;
    }
    const initial = escapeHTML((user.name || 'N').trim().charAt(0).toUpperCase());
    const firstName = escapeHTML((user.name || 'Akun').split(' ')[0]);
    return `<div class="account">
      <button class="account-btn" type="button" data-account-toggle aria-expanded="false">
        <span class="avatar">${initial}</span>
        <span class="account-name">${firstName}</span>
        <span class="account-chev">${ICONS.chevron}</span>
      </button>
      <div class="account-menu" data-account-menu hidden>
        <div class="account-head">
          <span class="avatar avatar--lg">${initial}</span>
          <div><strong>${escapeHTML(user.name || 'Pengguna NPX')}</strong><small>${escapeHTML(user.email || '')}</small></div>
        </div>
        ${user.role === 'seller' ? `<a href="seller.html">${ICONS.bag}<span>Dashboard Penjual</span></a>` : ''}
        <a href="orders.html">${ICONS.receipt}<span>Pesanan Saya</span></a>
        <a href="wishlist.html">${ICONS.heart}<span>Wishlist</span></a>
        <a href="login.html">${ICONS.user}<span>Profil Akun</span></a>
        <button type="button" data-logout>${ICONS.closeCircle}<span>Keluar</span></button>
      </div>
    </div>`;
  }

  function headerHTML() {
    const catNav = [
      { href: 'products.html?cat=buket', label: 'Buket Snack', match: 'buket' },
      { href: 'products.html?cat=jajan', label: 'Jajan & Cokelat', match: 'jajan' },
      { href: 'products.html?cat=oli', label: 'Oli & Cairan', match: 'oli' },
      { href: 'products.html?cat=sparepart', label: 'Sparepart', match: 'sparepart' },
      { href: 'products.html?cat=aksesoris', label: 'Helm & Aksesoris', match: 'aksesoris' },
      { href: 'products.html?cat=jasa', label: 'Jasa Bengkel', match: 'jasa' }
    ];
    const currentCat = getParam('cat', '');
    const isFlash = getParam('flash', '') === '1';
    return `<div class="site-header">
      <div class="topbar">
        <div class="container topbar-inner">
          <span class="topbar-tagline">${ICONS.shield} Belanja aman, Pengiriman ke seluruh Indonesia</span>
          <div class="topbar-links">
            <a href="#" data-chat-open="Pusat Bantuan">Pusat Bantuan</a>
            <span class="topbar-divider"></span>
            <a href="register.html">Mulai Jualan</a>
            <span class="topbar-divider"></span>
            <div class="notif-wrap">
              <button class="topbar-link" type="button" data-notif-toggle>${ICONS.bell}<span>Notifikasi</span><span class="notif-dot" data-notif-dot></span></button>
              <div class="notif-panel" data-notif-panel hidden>
                <div class="notif-head"><strong>Notifikasi</strong><span>0 baru</span></div>
                <a class="notif-item" href="products.html"><span class="notif-ico notif-ico--rose">📢</span><span><strong>Belum ada notifikasi</strong><small>Produk baru dari penjual akan muncul di katalog.</small></span></a>
                <a class="notif-all" href="orders.html">Lihat semua pesanan ${ICONS.arrow}</a>
              </div>
            </div>
            <span class="topbar-divider"></span>
            <a href="orders.html">Pesanan Saya</a>
          </div>
        </div>
      </div>
      <div class="header-main">
        <div class="container header-row">
          <button class="icon-btn header-menu-btn" type="button" data-drawer-open aria-label="Buka menu">${ICONS.menu}</button>
          ${brandHTML()}
          <form class="search" id="search-form" action="products.html" method="get" role="search">
            <input type="search" id="search-input" name="q" placeholder="Cari buket snack, cokelat, oli mesin..." autocomplete="off" aria-label="Cari produk">
            <button type="submit" class="search-btn" aria-label="Cari">${ICONS.search}</button>
            <div class="search-suggest" id="search-suggest" hidden></div>
          </form>
          <div class="header-actions">
            <a class="header-icon header-wish" href="wishlist.html" aria-label="Wishlist">${ICONS.heart}<span class="count-badge" data-wish-count hidden>0</span></a>
            <a class="header-icon header-cart" href="cart.html" aria-label="Keranjang">${ICONS.cart}<span class="count-badge" data-cart-count>0</span></a>
            <div class="account-slot" data-account-slot>${accountHTML()}</div>
          </div>
        </div>
      </div>
      <nav class="cat-nav" aria-label="Kategori">
        <div class="container cat-nav-inner">
          <div class="cat-drop-wrap">
            <button class="cat-all-btn" type="button" data-cat-toggle>${ICONS.grid}<span>Semua Kategori</span>${ICONS.chevron}</button>
            <div class="cat-dropdown" data-cat-menu hidden>
              <a href="products.html"><span class="cat-drop-ico cat-drop-ico--orange">🏷️</span><span><strong>Semua Produk</strong><small>Jelajahi seluruh katalog</small></span></a>
              <a href="products.html?cat=buket"><span class="cat-drop-ico cat-drop-ico--rose">🍬</span><span><strong>Buket Snack</strong><small>Buket cokelat, wafer & jajan</small></span></a>
              <a href="products.html?cat=jajan"><span class="cat-drop-ico cat-drop-ico--amber">🍫</span><span><strong>Jajan & Cokelat</strong><small>Box snack, hamper, toples jajan</small></span></a>
              <a href="products.html?cat=oli"><span class="cat-drop-ico cat-drop-ico--amber">🛢️</span><span><strong>Oli & Cairan</strong><small>Oli mesin, gardan, coolant</small></span></a>
              <a href="products.html?cat=sparepart"><span class="cat-drop-ico cat-drop-ico--steel">⚙️</span><span><strong>Sparepart</strong><small>Busi, rem, rantai, aki</small></span></a>
              <a href="products.html?cat=aksesoris"><span class="cat-drop-ico cat-drop-ico--blue">🪖</span><span><strong>Helm & Aksesoris</strong><small>Riding gear pilihan</small></span></a>
              <a href="products.html?cat=jasa"><span class="cat-drop-ico cat-drop-ico--green">🔧</span><span><strong>Jasa Bengkel</strong><small>Booking servis & cuci</small></span></a>
            </div>
          </div>
          ${catNav.map(item => `<a href="${item.href}" class="cat-link${currentCat === item.match ? ' is-active' : ''}">${item.label}</a>`).join('')}
          <a href="products.html?flash=1" class="cat-link cat-link--hot${isFlash ? ' is-active' : ''}">⚡ Flash Sale</a>
          <a href="index.html#voucher" class="cat-link cat-link--voucher">🎟️ Voucher</a>
          <span class="cat-nav-right" href="#">${ICONS.truck} Gratis ongkir min. Rp150rb</span>
        </div>
      </nav>
    </div>`;
  }

  /* Semua identitas toko berasal dari profil penjual yang sudah terisi. */
  function shopLinksHTML() {
    const shops = D.shops || [];
    if (!shops.length) return '<a href="register.html">Jadi penjual pertama</a>';
    return shops.map(s => `<a href="shop.html?id=${encodeURIComponent(s.id)}">${escapeHTML(s.name)}</a>`).join('');
  }

  function contactsHTML() {
    const shops = D.shops || [];
    if (!shops.length) {
      return `<div class="contact-card contact-card--empty">
        <strong>Belum ada toko terdaftar</strong>
        <span>Alamat dan jam buka penjual akan tampil di sini setelah mereka mendaftar.</span>
        <a href="register.html">Daftar sebagai penjual</a>
      </div>`;
    }
    return shops.map(s => `<div class="contact-card">
      <strong>${escapeHTML(s.name)}</strong>
      <address>${escapeHTML([s.address, s.city, s.province, s.postalCode].filter(Boolean).join(', '))}</address>
      <span>${escapeHTML(s.operatingHours || 'Jam buka belum diisi')}</span>
      <span>${escapeHTML(s.phone || '')}</span>
      <a href="shop.html?id=${encodeURIComponent(s.id)}">Kunjungi toko</a>
    </div>`).join('');
  }

  function paintFooterShops() {
    const links = $('[data-footer-shop-links]');
    if (links) links.innerHTML = shopLinksHTML();
    const contacts = $('#footer-contacts');
    if (contacts) contacts.innerHTML = contactsHTML();
    const drawer = $('[data-drawer-shops]');
    if (drawer) drawer.innerHTML = shopLinksHTML();
  }

  function footerHTML() {
    return `<footer class="site-footer">
      <div class="footer-main container">
        <div class="footer-col footer-about">
          ${brandHTML()}
          <div class="footer-badges">
            <span>${ICONS.shield} Pembayaran aman</span>
            <span>${ICONS.truck} Kirim se-Indonesia</span>
          </div>
          <form class="newsletter" id="newsletter-form">
            <label for="newsletter-email">Info promo &amp; produk baru</label>
            <div class="newsletter-row">
              <input id="newsletter-email" type="email" placeholder="Email kamu" required>
              <button class="btn btn-primary btn-sm" type="submit">Daftar</button>
            </div>
          </form>
        </div>
        <div class="footer-col">
          <h3>Jelajahi</h3>
          <a href="products.html?cat=buket">Buket Snack</a>
          <a href="products.html?cat=jajan">Jajan &amp; Cokelat</a>
          <a href="products.html?cat=oli">Oli &amp; Cairan</a>
          <a href="products.html?cat=sparepart">Sparepart</a>
          <a href="products.html?cat=jasa">Jasa Bengkel</a>
          <a href="products.html?flash=1">Flash Sale</a>
          <a href="index.html#voucher">Voucher</a>
        </div>
        <div class="footer-col">
          <h3>Toko Kami</h3>
          <div class="footer-shop-links" data-footer-shop-links>${shopLinksHTML()}</div>
          <a href="wishlist.html">Wishlist Saya</a>
          <a href="orders.html">Pesanan Saya</a>
          <button type="button" class="footer-link-btn" data-chat-open="Pusat Bantuan">Chat Bantuan</button>
        </div>
        <div class="footer-col">
          <h3>Bantuan</h3>
          <a href="#" data-chat-open="Cara Belanja">Cara Belanja</a>
          <a href="#" data-chat-open="Pembayaran">Pembayaran</a>
          <a href="#" data-chat-open="Pengiriman">Pengiriman &amp; Ongkir</a>
          <a href="#" data-chat-open="Pengembalian">Pengembalian Barang</a>
          <a href="#" data-chat-open="Kontak">Kontak Kami</a>
        </div>
        <div class="footer-contact">
          <div class="footer-contact-head">
            <h3>Hubungi Penjual</h3>
            <p>Alamat dan jam buka berasal dari data yang diisi penjual saat mendaftar.</p>
          </div>
          <div class="contact-cards" id="footer-contacts">${contactsHTML()}</div>
        </div>
      </div>
      <div class="footer-payment">
        <div class="container footer-payment-inner">
          <span class="footer-payment-label">Metode pembayaran</span>
          <div class="pay-chips">
            <span>BCA</span><span>Mandiri</span><span>BNI</span><span>BRI</span><span>GoPay</span><span>OVO</span><span>DANA</span><span>QRIS</span><span>COD</span>
          </div>
          <span class="footer-payment-label">Pengiriman</span>
          <div class="pay-chips pay-chips--ship"><span>JNE</span><span>SiCepat</span><span>J&amp;T</span><span>GoSend</span></div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="container footer-bottom-inner">
          <span>© ${new Date().getFullYear()} NPX E-Commerce. Dibuat untuk demo. Semua transaksi bersifat simulasi.</span>
          <div class="footer-legal"><a href="#" data-chat-open="Syarat & Ketentuan">Syarat &amp; Ketentuan</a><a href="#" data-chat-open="Privasi">Kebijakan Privasi</a></div>
        </div>
      </div>
    </footer>`;
  }

  function drawerHTML() {
    return `<div class="drawer-overlay" data-drawer-close hidden></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="Menu" aria-hidden="true">
      <div class="drawer-head">
        ${brandHTML()}
        <button class="icon-btn" type="button" data-drawer-close aria-label="Tutup menu">${ICONS.close}</button>
      </div>
      <div class="drawer-user" data-drawer-user></div>
      <nav class="drawer-nav">
        <a href="index.html">${ICONS.home}<span>Beranda</span></a>
        <a href="products.html?cat=buket"><span class="drawer-emoji">🍬</span><span>Buket Snack</span></a>
        <a href="products.html?cat=jajan"><span class="drawer-emoji">🍫</span><span>Jajan &amp; Cokelat</span></a>
        <a href="products.html?cat=oli"><span class="drawer-emoji">🛢️</span><span>Oli &amp; Cairan</span></a>
        <a href="products.html?cat=sparepart"><span class="drawer-emoji">⚙️</span><span>Sparepart</span></a>
        <a href="products.html?cat=aksesoris"><span class="drawer-emoji">🪖</span><span>Helm &amp; Aksesoris</span></a>
        <a href="products.html?cat=jasa"><span class="drawer-emoji">🔧</span><span>Jasa Bengkel</span></a>
        <a href="products.html?flash=1"><span class="drawer-emoji">⚡</span><span>Flash Sale</span></a>
        <a href="index.html#voucher"><span class="drawer-emoji">🎟️</span><span>Voucher</span></a>
      </nav>
      <div class="drawer-sep"></div>
      <nav class="drawer-nav">
        <a href="orders.html">${ICONS.receipt}<span>Pesanan Saya</span></a>
        <a href="wishlist.html">${ICONS.heart}<span>Wishlist</span></a>
         <a href="seller.html" data-seller-only hidden>${ICONS.grid}<span>Dashboard Penjual</span></a>
        <div data-drawer-shops>${shopLinksHTML()}</div>
      </nav>
      <div class="drawer-foot">
        <button class="btn btn-outline btn-block" type="button" data-chat-open="Pusat Bantuan">${ICONS.chat} Chat Bantuan</button>
      </div>
    </aside>
    <div class="nav-overlay" data-filters-close hidden></div>`;
  }

  function bottomNavHTML() {
    return `<nav class="bottom-nav" aria-label="Navigasi utama">
      <a href="index.html" class="bottom-link${pageName() === 'index.html' ? ' is-active' : ''}">${ICONS.home}<span>Beranda</span></a>
      <a href="products.html" class="bottom-link${pageName() === 'products.html' ? ' is-active' : ''}">${ICONS.grid}<span>Kategori</span></a>
      <a href="cart.html" class="bottom-link bottom-cart${pageName() === 'cart.html' ? ' is-active' : ''}">${ICONS.cart}<span class="count-badge" data-cart-count>0</span><span>Keranjang</span></a>
      <a href="orders.html" class="bottom-link${pageName() === 'orders.html' ? ' is-active' : ''}">${ICONS.receipt}<span>Pesanan</span></a>
      <a href="login.html" class="bottom-link${pageName() === 'login.html' ? ' is-active' : ''}">${ICONS.user}<span>Saya</span></a>
    </nav>`;
  }

  function paintAccount() {
    const sellerLinks = $$('[data-seller-only]');
    const seller = Boolean(getUser() && getUser().role === 'seller');
    sellerLinks.forEach(el => { el.hidden = !seller; });
    const slot = $('[data-account-slot]');
    if (slot) slot.innerHTML = accountHTML();
    const drawerUser = $('[data-drawer-user]');
    if (drawerUser) {
      const user = getUser();
      if (user) {
        const initial = escapeHTML((user.name || 'N').trim().charAt(0).toUpperCase());
        drawerUser.innerHTML = `<span class="avatar avatar--lg">${initial}</span><div><strong>${escapeHTML(user.name)}</strong><small>${escapeHTML(user.email || '')}</small></div><button class="link-btn" type="button" data-logout>Keluar</button>`;
      } else {
        drawerUser.innerHTML = `<span class="avatar avatar--lg avatar--guest">${ICONS.user}</span><div><strong>Hai, selamat datang!</strong><small>Masuk untuk menyimpan alamat & pesanan.</small></div><a class="btn btn-primary btn-sm" href="${loginHref()}">Masuk</a>`;
      }
    }
  }

  function initLayout() {
    const headerSlot = $('#site-header');
    if (headerSlot) headerSlot.innerHTML = headerHTML();
    const footerSlot = $('#site-footer');
    if (footerSlot) footerSlot.innerHTML = footerHTML();
    document.body.insertAdjacentHTML('beforeend', drawerHTML() + bottomNavHTML());
    paintAccount();
    paintFooterShops();
    document.addEventListener('npx:catalog-change', paintFooterShops);
    Promise.resolve(window.VSupa && window.VSupa.ready).then(paintFooterShops).catch(function () {});
    refreshBadges();
    initSearch();
    initLayoutEvents();
    initChat();
  }

  function initLayoutEvents() {
    document.addEventListener('click', e => {
      const notifBtn = e.target.closest('[data-notif-toggle]');
      if (notifBtn) {
        const panel = $('[data-notif-panel]');
        if (panel) {
          panel.hidden = !panel.hidden;
          const dot = $('[data-notif-dot]');
          if (dot && !panel.hidden) dot.hidden = true;
        }
        return;
      }
      const catBtn = e.target.closest('[data-cat-toggle]');
      if (catBtn) {
        const menu = $('[data-cat-menu]');
        if (menu) {
          menu.hidden = !menu.hidden;
          catBtn.classList.toggle('is-open', !menu.hidden);
        }
        return;
      }
      const accountBtn = e.target.closest('[data-account-toggle]');
      if (accountBtn) {
        const menu = $('[data-account-menu]');
        if (menu) {
          menu.hidden = !menu.hidden;
          accountBtn.setAttribute('aria-expanded', String(!menu.hidden));
          accountBtn.classList.toggle('is-open', !menu.hidden);
        }
        return;
      }
      const logoutBtn = e.target.closest('[data-logout]');
      if (logoutBtn) { logout(); return; }

      if (!e.target.closest('.search')) hideSuggest();
      if (!e.target.closest('.notif-wrap')) { const p = $('[data-notif-panel]'); if (p) p.hidden = true; }
      if (!e.target.closest('.account')) { const p = $('[data-account-menu]'); if (p) p.hidden = true; }
      if (!e.target.closest('.cat-drop-wrap')) {
        const p = $('[data-cat-menu]');
        if (p) p.hidden = true;
        const b = $('[data-cat-toggle]');
        if (b) b.classList.remove('is-open');
      }

      const drawerOpen = e.target.closest('[data-drawer-open]');
      if (drawerOpen) openDrawer();
      if (e.target.closest('[data-drawer-close]')) closeDrawer();

      const chatOpen = e.target.closest('[data-chat-open]');
      if (chatOpen) {
        e.preventDefault();
        openChat(chatOpen.getAttribute('data-chat-open'));
      }
      const copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        e.preventDefault();
        copyText(copyBtn.getAttribute('data-copy'));
      }
      const wishBtn = e.target.closest('[data-wish]');
      if (wishBtn) {
        e.preventDefault();
        toggleWishlist(wishBtn.getAttribute('data-wish'));
      }
      const quickAdd = e.target.closest('[data-quickadd]');
      if (quickAdd) {
        e.preventDefault();
        const p = D.findProduct(quickAdd.getAttribute('data-quickadd'));
        if (p) addToCart(p.id, p.variants[0].label, 1);
      }
    });

    const newsletter = $('#newsletter-form');
    if (newsletter) {
      newsletter.addEventListener('submit', e => {
        e.preventDefault();
        const input = newsletter.querySelector('input');
        if (!input.value.trim()) return;
        toast('Terima kasih! Promo akan dikirim ke email kamu.', 'success');
        newsletter.reset();
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        hideSuggest();
        closeDrawer();
        const np = $('[data-notif-panel]'); if (np) np.hidden = true;
        const am = $('[data-account-menu]'); if (am) am.hidden = true;
        const cm = $('[data-cat-menu]'); if (cm) cm.hidden = true;
        const chat = $('#chat-panel');
        if (chat && !chat.hidden) closeChat();
      }
    });
  }

  function openDrawer() {
    const drawer = $('#mobile-drawer');
    const overlay = $('.drawer-overlay');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.hidden = false;
    document.body.classList.add('no-scroll');
  }
  function closeDrawer() {
    const drawer = $('#mobile-drawer');
    const overlay = $('.drawer-overlay');
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (overlay) setTimeout(() => { overlay.hidden = true; }, 220);
    document.body.classList.remove('no-scroll');
  }

  /* ---------- search ---------- */
  function initSearch() {
    const input = $('#search-input');
    const box = $('#search-suggest');
    const form = $('#search-form');
    if (!input || !box || !form) return;

    const popular = ['Buket snack', 'Cokelat premium', 'Jajan viral', 'Oli Motul', 'Busi iridium', 'Jasa servis'];

    const showPopular = () => {
      box.innerHTML = `<div class="suggest-head">Pencarian populer</div>
        <div class="suggest-chips">${popular.map(q => `<button type="button" class="suggest-chip" data-suggest="${escapeHTML(q)}">${ICONS.search}${escapeHTML(q)}</button>`).join('')}</div>`;
      box.hidden = false;
      bindSuggest();
    };

    const render = q => {
      const term = q.trim().toLowerCase();
      if (!term) { showPopular(); return; }
      const results = D.products.filter(p => {
        const shop = D.findShop(p.shop);
        return (p.name + ' ' + p.description + ' ' + p.type + ' ' + (shop ? shop.name : '')).toLowerCase().includes(term);
      }).slice(0, 6);
      if (!results.length) {
        box.innerHTML = `<div class="suggest-empty">${ICONS.search}<p>Tidak ada hasil untuk “${escapeHTML(q)}”.<br><small>Coba kata kunci lain seperti “snack” atau “oli”.</small></p></div>`;
        box.hidden = false;
        return;
      }
      box.innerHTML = `<div class="suggest-head">Hasil pencarian</div>` +
        results.map(p => {
          const v = p.variants[0];
          return `<a class="suggest-row" href="product.html?id=${p.id}">
            <span class="suggest-thumb"><img src="${escapeHTML(productImage(p))}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'"></span>
            <span class="suggest-txt"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(D.findShop(p.shop).name)}, ${rupiah(v.price)}</small></span>
            ${ICONS.arrow}
          </a>`;
        }).join('') +
        `<a class="suggest-all" href="products.html?q=${encodeURIComponent(q)}">Lihat semua hasil untuk “${escapeHTML(q)}” ${ICONS.arrow}</a>`;
      box.hidden = false;
      bindSuggest();
    };

    const bindSuggest = () => {
      $$('[data-suggest]', box).forEach(btn => {
        btn.addEventListener('click', () => {
          input.value = btn.getAttribute('data-suggest');
          input.focus();
          render(input.value);
        });
      });
    };

    const debounced = debounce(() => render(input.value), 120);
    input.addEventListener('input', debounced);
    input.addEventListener('focus', () => {
      if (!input.value.trim()) showPopular();
      else render(input.value);
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { box.hidden = true; input.blur(); }
      if (e.key === 'Enter') { box.hidden = true; }
    });
    form.addEventListener('submit', () => { box.hidden = true; });
  }
  function hideSuggest() {
    const box = $('#search-suggest');
    if (box) box.hidden = true;
  }

  function copyText(text) {
    const done = () => toast(`Kode “${text}” disalin. Tempel di halaman keranjang.`, 'success');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback());
    } else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { toast('Gagal menyalin kode. Salin manual: ' + text, 'error'); }
      ta.remove();
    }
  }

  /* ---------- chat ---------- */
  const chatState = { initialized: false, context: 'Asisten NPX', greeted: false };

  function initChat() {
    const fab = document.createElement('button');
    fab.className = 'chat-fab';
    fab.type = 'button';
    fab.id = 'chat-fab';
    fab.setAttribute('aria-label', 'Buka chat bantuan');
    fab.innerHTML = `${ICONS.chat}<span class="chat-fab-txt">Chat</span><span class="chat-ping"></span>`;

    const panel = document.createElement('section');
    panel.className = 'chat-panel';
    panel.id = 'chat-panel';
    panel.hidden = true;
    panel.setAttribute('aria-label', 'Chat dengan penjual');
    panel.innerHTML = `<header class="chat-head">
        <span class="chat-avatar">N</span>
        <div class="chat-head-txt"><strong id="chat-title">Asisten NPX</strong><span><i></i>Online, biasanya balas &lt; 5 menit</span></div>
        <button class="icon-btn chat-close" type="button" aria-label="Tutup chat">${ICONS.close}</button>
      </header>
      <div class="chat-messages" id="chat-messages"></div>
      <div class="chat-quick" id="chat-quick">
        <button type="button" data-chat-quick="Cek ongkir">🛵 Cek ongkir</button>
        <button type="button" data-chat-quick="Rekomendasi buket snack">🍬 Rekomendasi buket</button>
        <button type="button" data-chat-quick="Oli untuk motor">🛢️ Oli motor</button>
        <button type="button" data-chat-quick="Lacak pesanan">📦 Lacak pesanan</button>
      </div>
      <form class="chat-form" id="chat-form">
        <input type="text" id="chat-input" placeholder="Tulis pesan..." autocomplete="off" aria-label="Tulis pesan">
        <button type="submit" aria-label="Kirim">${ICONS.send}</button>
      </form>`;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    fab.addEventListener('click', () => {
      if (panel.hidden) openChat(); else closeChat();
    });
    panel.querySelector('.chat-close').addEventListener('click', closeChat);

    if (!chatState.initialized) {
      chatState.initialized = true;
      addBotMessage(`Hai! 👋 Aku <strong>Asisten NPX</strong>. Ada yang bisa dibantu?<br><br>Mau cari buket snack, jajan, oli, sparepart, atau cek pesanan?`);
    }
    panel.addEventListener('click', e => {
      const quick = e.target.closest('[data-chat-quick]');
      if (quick) sendChat(quick.getAttribute('data-chat-quick'));
    });
    $('#chat-form').addEventListener('submit', e => {
      e.preventDefault();
      const inp = $('#chat-input');
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      sendChat(text);
    });
  }

  function openChat(context) {
    const panel = $('#chat-panel');
    if (!panel) return;
    if (context && context !== chatState.context) {
      chatState.context = context;
      const title = $('#chat-title');
      if (title) title.textContent = context;
    }
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    setTimeout(() => {
      const inp = $('#chat-input');
      if (inp) inp.focus();
      scrollChat();
    }, 150);
  }
  function closeChat() {
    const panel = $('#chat-panel');
    if (!panel) return;
    panel.classList.remove('is-open');
    setTimeout(() => { panel.hidden = true; }, 180);
  }
  function scrollChat() {
    const box = $('#chat-messages');
    if (box) box.scrollTop = box.scrollHeight;
  }
  function addChatMessage(html, who) {
    const box = $('#chat-messages');
    if (!box) return;
    const row = document.createElement('div');
    row.className = 'chat-msg ' + (who === 'bot' ? 'chat-msg--bot' : 'chat-msg--user');
    row.innerHTML = `<div class="chat-bubble">${html}</div>${who === 'bot' ? '<span class="chat-sender">Asisten NPX</span>' : ''}`;
    box.appendChild(row);
    scrollChat();
  }
  function addBotMessage(html) { addChatMessage(html, 'bot'); }
  function sendChat(text) {
    addChatMessage(escapeHTML(text), 'user');
    const typing = document.createElement('div');
    typing.className = 'chat-msg chat-msg--bot chat-typing';
    typing.innerHTML = '<div class="chat-bubble"><span></span><span></span><span></span></div>';
    const box = $('#chat-messages');
    if (box) { box.appendChild(typing); scrollChat(); }
    setTimeout(() => {
      typing.remove();
      addBotMessage(botAnswer(text));
    }, 650 + Math.random() * 300);
  }
  function botAnswer(text) {
    const t = text.toLowerCase();
    if (/(ongkir|ongkos|kirim|shipping)/.test(t)) {
      return `Ongkir mulai <strong>Rp12.000</strong> (Reguler 2-4 hari). Tersedia Next Day dan Instan untuk area Medan.<br><br>Pakai kode <strong>GRATISONGKIR</strong> untuk gratis ongkir min. belanja Rp150rb, ya!`;
    }
    if (/(buket|snack|jajan|cokelat|hadiah|wisuda|anniversary)/.test(t)) {
      return `Cari buket snack dan jajan yang cocok untuk momenmu di halaman <a class="chat-link" href="products.html?cat=buket">Buket Snack</a> atau <a class="chat-link" href="products.html?cat=jajan">Jajan & Cokelat</a>. Produk yang tersedia berasal dari katalog penjual.`;
    }
    if (/(oli|servis|motor|mobil|sparepart|busi|helm|aki|rem)/.test(t)) {
      return `Lihat oli, sparepart, dan aksesoris yang tersedia di <a class="chat-link" href="products.html?cat=oli">Oli & Cairan</a> dan <a class="chat-link" href="products.html?cat=sparepart">Sparepart</a>.`;
    }
    if (/(pesan|lacak|resi|tracking|paket)/.test(t)) {
      return `Kamu bisa cek status & lacak pesanan di halaman <a class="chat-link" href="orders.html">Pesanan Saya</a>. Nomor resi akan muncul setelah status berubah menjadi “Dikirim”. 📦`;
    }
    if (/(bayar|pembayaran|transfer|qris|cod|voucher|diskon)/.test(t)) {
      return `Kami menerima BCA Virtual Account, QRIS/e-wallet, dan COD. Voucher aktif: <strong>NPX10</strong>, <strong>SNACK15</strong>, dan <strong>GRATISONGKIR</strong>. Masukkan kodenya di halaman keranjang ya! 🎟️`;
    }
    if (/(halo|hai|hello|pagi|siang|malam)/.test(t)) {
      return `Hai juga! 😊 Mau aku bantu cari buket snack untuk hadiah, atau sparepart untuk kendaraanmu?`;
    }
    return `Terima kasih pesannya! Tim kami akan bantu jawab. Sementara itu kamu bisa cek <a class="chat-link" href="products.html">semua produk</a> atau <a class="chat-link" href="orders.html">status pesanan</a>. Untuk respons lebih cepat, tulis kata kunci seperti “ongkir”, “snack”, atau “oli”.`;
  }

  /* ---------- expose ---------- */
  window.NPX = {
    $, $$, escapeHTML, rupiah, compact, starsHTML, formatDate, qrSvg, getParam, debounce,
    store, icons: ICONS,
    getUser, setUser, logout,
    getCart, saveCart, cartCount, cartDetails, addToCart,
    getWishlist, isWishlisted, toggleWishlist,
    getVoucher, saveVoucher, clearVoucher, validateVoucher, VOUCHERS,
    getAddress, saveAddress, getOrders, saveOrders, newOrderId, STATUS, SHIPPING, PAYMENTS,
    productCard, productImage, refreshBadges,
    toast, openModal, confirmDialog,
    openChat, openDrawer, closeDrawer,
    initLayout
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initLayout();
    });
  } else {
    initLayout();
  }
})();
