/* Shop page, profil toko, voucher, produk, dan tentang toko */
(function () {
  'use strict';

  const { $, $$, escapeHTML, productCard, icons, getParam, store, toast } = window.NPX;
  const D = window.NPXData;
  const root = $('#shop-root');
  if (!root || !D) return;

  function start() {
  const shop = D.findShop(getParam('id', ''));
  if (!shop) {
    root.innerHTML = `<div class="card empty-state">
      <div class="empty-art">🏪</div>
      <h2>Toko tidak ditemukan</h2>
      <p>Toko yang kamu cari tidak tersedia atau tautannya sudah berubah. Coba jelajahi toko lain di NPX.</p>
      <div class="success-actions">
        <a class="btn btn-primary" href="index.html">Ke Beranda</a>
        <a class="btn btn-outline" href="products.html">Semua Produk</a>
      </div>
    </div>`;
    document.title = 'Toko tidak ditemukan, NPX E-Commerce';
    return;
  }

  const products = D.shopProducts(shop.id);
  const initial = escapeHTML(shop.name.charAt(0).toUpperCase());
  const follows = store.get('npx_follows', []);
  let followed = follows.indexOf(shop.id) !== -1;

  document.title = shop.name + ', NPX E-Commerce';
  const crumb = $('#shop-breadcrumb');
  if (crumb) {
    crumb.innerHTML = '<a href="index.html">Beranda</a><span>›</span><a href="products.html">Toko</a><span>›</span><span class="current">' + escapeHTML(shop.name) + '</span>';
  }

  root.innerHTML = `
    <section class="shop-hero fade-up">
      <div class="shop-banner${shop.id === 'bengkel' ? ' shop-banner--bengkel' : ''}">
        <div class="shop-banner-copy">
          <span class="shop-kicker">${escapeHTML(shop.tagline)}, Sejak ${shop.since}</span>
          <h1>${escapeHTML(shop.name)}</h1>
          <p>${escapeHTML(shop.description)}</p>
        </div>
        <div class="shop-banner-art">
          <img src="${escapeHTML(shop.image)}" alt="${escapeHTML(shop.name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'">
        </div>
      </div>

      <div class="shop-identity">
        <span class="shop-avatar">${initial}</span>
        <div class="shop-info">
          <h2>${escapeHTML(shop.name)} <span class="mall-badge">${escapeHTML(shop.badge)}</span></h2>
          <div class="shop-sub">${icons.pin} ${escapeHTML([shop.address, shop.city, shop.province, shop.postalCode].filter(Boolean).join(', '))}</div>
          <div class="shop-stats">
            <div class="shop-stat"><strong>${escapeHTML(shop.ownerName || 'Penjual')}</strong><span>Pemilik</span></div>
            <div class="shop-stat"><strong>${escapeHTML(shop.phone || '—')}</strong><span>Kontak</span></div>
            <div class="shop-stat"><strong>${escapeHTML(shop.operatingHours || '—')}</strong><span>Jam buka</span></div>
            <div class="shop-stat"><strong>Since ${shop.since}</strong><span>Bergabung</span></div>
          </div>
        </div>
        <div class="shop-actions">
          <button class="btn btn-primary" type="button" data-chat-open="${escapeHTML(shop.name)}">${icons.chat} Chat Penjual</button>
          <button class="btn ${followed ? 'btn-ghost' : 'btn-outline'}" type="button" id="follow-shop">${followed ? 'Diikuti ✓' : 'Ikuti Toko'}</button>
        </div>
      </div>

      <div class="shop-vouchers">
        ${shop.vouchers.map(voucher => `
          <span class="shop-voucher-chip">🎟️ ${escapeHTML(voucher.code)}, ${escapeHTML(voucher.label)}
            <button type="button" data-copy="${escapeHTML(voucher.code)}">Salin</button>
          </span>`).join('')}
      </div>

      <div class="shop-tabs" role="tablist" aria-label="Informasi toko">
        <button class="shop-tab is-active" type="button" role="tab" aria-selected="true" data-shop-tab="products">Produk (${products.length})</button>
        <button class="shop-tab" type="button" role="tab" aria-selected="false" data-shop-tab="about">Tentang Toko</button>
      </div>
    </section>

    <section class="shop-products" id="shop-products">
      <div class="section-head">
        <div>
          <h2 class="section-title"><span class="title-ico">🛍️</span> Produk ${escapeHTML(shop.name)}</h2>
          <p class="section-sub">Semua produk pilihan dari toko ini.</p>
        </div>
        <span class="pill pill--orange">${products.length} produk</span>
      </div>
      ${products.length
        ? `<div class="product-grid">${products.map(productCard).join('')}</div>`
        : '<div class="card empty-state"><div class="empty-art">📦</div><h2>Belum ada produk</h2><p>Toko ini belum menambahkan produk.</p></div>'}
    </section>

    <section class="card pdp-card shop-about" id="shop-about" hidden>
      <h2><span class="title-ico">🏪</span> Tentang ${escapeHTML(shop.name)}</h2>
      <p>${escapeHTML(shop.description)}</p>
      <div class="pdp-spec-table">
        <div class="pdp-spec-row"><span>Alamat</span><span>${escapeHTML([shop.address, shop.city, shop.province, shop.postalCode].filter(Boolean).join(', '))}</span></div>
        <div class="pdp-spec-row"><span>Bergabung</span><span>Sejak ${shop.since}</span></div>
        <div class="pdp-spec-row"><span>Jam operasional</span><span>${escapeHTML(shop.operatingHours || '—')}</span></div>
        <div class="pdp-spec-row"><span>Kontak</span><span>${escapeHTML(shop.phone || '—')}</span></div>
        <div class="pdp-spec-row"><span>Pemilik</span><span>${escapeHTML(shop.ownerName || '—')}</span></div>
      </div>
      <div class="address-note">Semua transaksi di halaman ini adalah simulasi demo. Untuk pertanyaan produk, gunakan tombol Chat Penjual di atas.</div>
    </section>`;

  const followBtn = $('#follow-shop');
  if (followBtn) {
    followBtn.addEventListener('click', () => {
      followed = !followed;
      const list = store.get('npx_follows', []);
      const index = list.indexOf(shop.id);
      if (followed && index === -1) list.push(shop.id);
      if (!followed && index !== -1) list.splice(index, 1);
      store.set('npx_follows', list);
      followBtn.textContent = followed ? 'Diikuti ✓' : 'Ikuti Toko';
      followBtn.classList.toggle('btn-ghost', followed);
      followBtn.classList.toggle('btn-outline', !followed);
      toast(followed ? 'Kamu mengikuti ' + shop.name + '.' : 'Berhenti mengikuti ' + shop.name + '.', followed ? 'success' : 'info');
    });
  }

  $$('[data-shop-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-shop-tab');
      $$('[data-shop-tab]').forEach(item => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });
      const productsSection = $('#shop-products');
      const aboutSection = $('#shop-about');
      if (productsSection) productsSection.hidden = target !== 'products';
      if (aboutSection) aboutSection.hidden = target !== 'about';
    });
  });

  /* Katalog toko ikut berubah saat penjual menambah produk. */
  function paintProducts() {
    const list = D.shopProducts(shop.id);
    const section = $('#shop-products');
    if (section) {
      section.innerHTML = `
        <div class="section-head">
          <div>
            <h2 class="section-title"><span class="title-ico">🛍️</span> Produk ${escapeHTML(shop.name)}</h2>
            <p class="section-sub">Semua produk pilihan dari toko ini.</p>
          </div>
          <span class="pill pill--orange">${list.length} produk</span>
        </div>
        ${list.length
          ? `<div class="product-grid">${list.map(productCard).join('')}</div>`
          : '<div class="card empty-state"><div class="empty-art">📦</div><h2>Belum ada produk</h2><p>Toko ini belum menambahkan produk.</p></div>'}`;
    }
    const tab = $('[data-shop-tab="products"]');
    if (tab) tab.textContent = `Produk (${list.length})`;
  }
  document.addEventListener('npx:catalog-change', paintProducts);
  Promise.resolve(window.VSupa && window.VSupa.ready).then(paintProducts).catch(function () {});
  }

  Promise.resolve(window.VSupa && window.VSupa.ready).then(start).catch(start);
})();
