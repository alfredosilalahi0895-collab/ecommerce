/* Product detail page, galeri, varian, wishlist, ulasan, dan produk terkait */
(function () {
  'use strict';

  const {
    $, $$, escapeHTML, rupiah, starsHTML, formatDate, getParam,
    productCard, productImage, icons, isWishlisted, toggleWishlist,
    addToCart, toast
  } = window.NPX;
  const D = window.NPXData;
  const root = $('#pdp-root');
  if (!root || !D) return;

  const asked = getParam('id', '');

  function start() {
  const product = D.findProduct(asked) || (asked ? null : D.products[0]);
  if (!product) {
    renderNotFound();
    return;
  }
  const shop = D.findShop(product.shop);
  const reviews = D.generateReviews(product);
  const category = D.categories.find(c => c.id === product.type);
  let selected = product.variants.findIndex(v => v.stock > 0);
  if (selected < 0) selected = 0;
  let qty = 1;

  document.title = product.name + ', NPX E-Commerce';
  paintBreadcrumb();

  const galleryViews = [0, 1, 2];
  root.innerHTML = `
    <article class="card pdp-top fade-up">
      <div class="pdp-gallery">
        <div class="pdp-art-stage">
          <div class="pdp-main-art" id="pdp-main-art">
            <img src="${escapeHTML(productImage(product))}" alt="${escapeHTML(product.name)}" decoding="async">
          </div>
          <span class="pdp-disc-badge" id="pdp-disc-badge"></span>
          <span class="pdp-zoom-hint">🔍 Klik untuk zoom</span>
        </div>
        <div class="pdp-thumbs" role="group" aria-label="Pilih tampilan foto">
          ${galleryViews.map(view => `
            <button class="pdp-thumb${view === 0 ? ' is-active' : ''}" type="button" data-view="${view}" aria-label="Tampilan foto ${view + 1}">
              <img src="${escapeHTML(productImage(product))}" alt="" loading="lazy" decoding="async">
            </button>`).join('')}
        </div>
        <div class="pdp-share-row">
          <button class="pdp-share-btn" type="button" id="pdp-share">${icons.share}<span>Bagikan</span></button>
          <button class="pdp-share-btn" type="button" id="pdp-wish" aria-pressed="false">${icons.heart}<span>Wishlist</span></button>
        </div>
      </div>

      <div class="pdp-info">
        <div class="pdp-title-row">
          <h1>${escapeHTML(product.name)}</h1>
          ${product.badge ? `<span class="pill pill--orange">${escapeHTML(product.badge)}</span>` : ''}
        </div>
        <div class="pdp-meta-row">
          ${Number(product.rating) > 0 ? `<span class="pdp-meta-rating">${icons.star}${Number(product.rating).toFixed(1)}</span><span>(${reviews.length} ulasan)</span><span class="pdp-meta-dot"></span>` : '<span class="muted">Belum ada rating</span><span class="pdp-meta-dot"></span>'}
          ${Number(product.sold) > 0 ? `<span>${Number(product.sold).toLocaleString('id-ID')} terjual</span><span class="pdp-meta-dot"></span>` : ''}
          <a class="pdp-meta-link" href="shop.html?id=${encodeURIComponent(product.shop)}">${escapeHTML(shop ? shop.name : 'Toko NPX')}</a>
        </div>

        <div class="pdp-price-panel">
          <div class="pdp-price-row">
            <span class="pdp-price" id="pdp-price"></span>
            <span class="pdp-old" id="pdp-old"></span>
            <span class="pdp-disc" id="pdp-disc"></span>
          </div>
          <div class="pdp-promo-row">
            ${product.freeShipping ? `<span class="pdp-promo-chip">${icons.truck} Gratis ongkir</span>` : ''}
            ${product.flash ? '<span class="pdp-promo-chip">⚡ Flash Sale</span>' : ''}
            ${(shop && shop.vouchers ? shop.vouchers.slice(0, 2) : []).map(v => `
              <button class="pdp-promo-chip" type="button" data-copy="${escapeHTML(v.code)}">🎟️ ${escapeHTML(v.code)}</button>`).join('')}
          </div>
        </div>

        <div class="pdp-info-rows">
          <div class="pdp-info-row">
            <span class="pdp-info-label">Toko</span>
            <span class="pdp-info-val">
              <a class="pdp-meta-link" href="shop.html?id=${encodeURIComponent(product.shop)}">${escapeHTML(shop ? shop.name : 'NPX Store')}</a>
              ${shop ? `<span class="mall-badge">${escapeHTML(shop.badge)}</span>` : ''}
            </span>
          </div>
          <div class="pdp-info-row">
            <span class="pdp-info-label">Pengiriman</span>
            <span class="pdp-info-val">
              <span class="shipping-line">${icons.truck} Dikirim dari ${escapeHTML(shop ? shop.location : 'Medan')}</span>
              Estimasi 2-4 hari kerja
            </span>
          </div>
          <div class="pdp-info-row">
            <span class="pdp-info-label">Stok</span>
            <span class="pdp-info-val"><strong id="pdp-stock"></strong></span>
          </div>
          <div class="pdp-info-row">
            <span class="pdp-info-label">Layanan</span>
            <span class="pdp-info-val"><span class="pdp-protect">${icons.shield} Transaksi aman</span>, Bisa chat penjual sebelum membeli</span>
          </div>
        </div>

        <div class="pdp-variant">
          <div class="pdp-label">${escapeHTML(product.variantLabel || 'Varian')} <small id="pdp-variant-note"></small></div>
          <div class="pdp-opts" id="pdp-opts">
            ${product.variants.map((v, i) => `
              <button class="pdp-opt${i === selected ? ' is-active' : ''}" type="button" data-variant="${i}" ${v.stock <= 0 ? 'disabled' : ''}>
                ${escapeHTML(v.label)}${v.stock <= 0 ? ', Habis' : ''}
              </button>`).join('')}
          </div>
        </div>

        <div class="pdp-qty-line">
          <span class="pdp-label">Jumlah</span>
          <div class="stepper" aria-label="Atur jumlah">
            <button type="button" data-qty="minus" aria-label="Kurangi jumlah">−</button>
            <span id="pdp-qty-value">1</span>
            <button type="button" data-qty="plus" aria-label="Tambah jumlah">+</button>
          </div>
          <span class="pdp-stock" id="pdp-stock-note"></span>
        </div>

        <div class="pdp-actions">
          <button class="btn btn-outline" type="button" data-add-cart>${icons.cart}<span>Tambah ke Keranjang</span></button>
          <button class="btn btn-primary" type="button" data-buy-now>Beli Sekarang</button>
        </div>

        <div class="pdp-assurance">
          <span>${icons.shield} Pembayaran aman</span>
          <span>${icons.truck} Kirim se-Indonesia</span>
          <span>${icons.check} Produk dicek sebelum kirim</span>
        </div>
      </div>
    </article>

    <div class="card pdp-shop">
      <span class="pdp-shop-avatar">${escapeHTML((shop ? shop.name : 'N').charAt(0).toUpperCase())}</span>
      <div class="pdp-shop-main">
        <div class="pdp-shop-name">
          <strong>${escapeHTML(shop ? shop.name : 'NPX Store')}</strong>
          ${shop ? `<span class="mall-badge">${escapeHTML(shop.badge)}</span>` : ''}
          <span class="pdp-shop-status"><i></i>Online</span>
        </div>
        <div class="pdp-shop-stats">
          <span>⭐ <strong>${shop ? shop.rating : product.rating}</strong> rating</span>
          <span><strong>${shop ? shop.followers : ' '}</strong> pengikut</span>
          <span>Balas <strong>${shop ? shop.response : '< 15 menit'}</strong></span>
          <span>Sejak <strong>${shop ? shop.since : '2020'}</strong></span>
        </div>
      </div>
      <div class="pdp-shop-actions">
        <a class="btn btn-outline btn-sm" href="shop.html?id=${encodeURIComponent(product.shop)}">Kunjungi Toko</a>
        <button class="btn btn-primary btn-sm" type="button" data-chat-open="${escapeHTML(shop ? shop.name : 'Penjual')}">${icons.chat} Chat</button>
      </div>
    </div>

    <div class="pdp-lower">
      <section class="card pdp-card" aria-labelledby="pdp-desc-title">
        <h2 id="pdp-desc-title"><span class="title-ico">📝</span> Deskripsi Produk</h2>
        <p class="pdp-desc-text">${escapeHTML(product.description)}</p>
        <div class="pdp-spec-table">
          ${product.specs.map(row => `
            <div class="pdp-spec-row"><span>${escapeHTML(row[0])}</span><span>${escapeHTML(row[1])}</span></div>`).join('')}
        </div>
        <div class="pdp-desc-tags">
          ${(product.tags || []).map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}
        </div>
      </section>

      <section class="card pdp-card" aria-labelledby="pdp-review-title">
        <h2 id="pdp-review-title"><span class="title-ico">⭐</span> Ulasan Pembeli <small class="muted">(${reviews.length} ulasan)</small></h2>
        ${reviews.length ? `<div class="review-summary">
          <div class="review-score">
            <strong>${Number(product.rating).toFixed(1)}</strong>
            ${starsHTML(product.rating)}
            <span>dari 5 bintang</span>
          </div>
          <div class="review-bars">
            ${[5, 4, 3, 2, 1].map(star => {
              const count = reviews.filter(r => r.rating === star).length;
              return `<div class="review-bar"><span>${star}</span><div class="bar"><i style="width:${Math.round(count / reviews.length * 100)}%"></i></div><span>${count}</span></div>`;
            }).join('')}
          </div>
        </div>` : '<p class="muted">Belum ada ulasan untuk produk ini.</p>'}
        <div class="review-list" id="review-list"></div>
        <button class="review-more" type="button" id="review-more"></button>
      </section>
    </div>

    <div class="mobile-buybar">
      <button class="mini-shop" type="button" data-chat-open="${escapeHTML(shop ? shop.name : 'Penjual')}">${icons.chat}<span>Chat</span></button>
      <button class="btn btn-outline" type="button" data-add-cart>+ Keranjang</button>
      <button class="btn btn-primary" type="button" data-buy-now>Beli</button>
    </div>`;

  const priceEl = $('#pdp-price');
  const oldEl = $('#pdp-old');
  const discEl = $('#pdp-disc');
  const stockEl = $('#pdp-stock');
  const stockNote = $('#pdp-stock-note');
  const qtyValue = $('#pdp-qty-value');
  const variantNote = $('#pdp-variant-note');
  const mainArt = $('#pdp-main-art');
  const wishBtn = $('#pdp-wish');

  function currentVariant() {
    return product.variants[selected] || product.variants[0];
  }

  function maxQty() {
    const v = currentVariant();
    return Math.min(10, Math.max(1, v.stock || 1));
  }

  function updatePrice() {
    const v = currentVariant();
    const disc = v.original > v.price ? Math.round((1 - v.price / v.original) * 100) : 0;
    priceEl.textContent = rupiah(v.price);
    oldEl.textContent = v.original > v.price ? rupiah(v.original) : '';
    oldEl.hidden = !(v.original > v.price);
    discEl.textContent = disc ? '-' + disc + '%' : '';
    discEl.hidden = !disc;
    const badge = $('#pdp-disc-badge');
    if (badge) {
      badge.textContent = disc ? '-' + disc + '%' : '';
      badge.hidden = !disc;
    }
    stockEl.textContent = v.stock > 0 ? v.stock + ' tersedia' : 'Stok habis';
    stockNote.innerHTML = v.stock > 0 ? 'Stok <strong>' + v.stock + '</strong>' : '<strong>Stok habis</strong>';
    variantNote.textContent = v.label;
    qty = Math.min(qty, maxQty());
    qtyValue.textContent = qty;
    const minus = $('[data-qty="minus"]');
    const plus = $('[data-qty="plus"]');
    if (minus) minus.disabled = qty <= 1;
    if (plus) plus.disabled = qty >= maxQty() || v.stock <= 0;
    $$('[data-add-cart], [data-buy-now]').forEach(btn => { btn.disabled = v.stock <= 0; });
  }

  function paintWish() {
    if (!wishBtn) return;
    const active = isWishlisted(product.id);
    wishBtn.classList.toggle('active', active);
    wishBtn.setAttribute('aria-pressed', String(active));
    wishBtn.innerHTML = (active ? icons.heartFill : icons.heart) + '<span>' + (active ? 'Tersimpan' : 'Wishlist') + '</span>';
  }

  $$('#pdp-opts [data-variant]').forEach(btn => {
    btn.addEventListener('click', () => {
      const index = Number(btn.getAttribute('data-variant'));
      if (!product.variants[index] || product.variants[index].stock <= 0) return;
      selected = index;
      qty = 1;
      $$('#pdp-opts [data-variant]').forEach(b => b.classList.toggle('is-active', b === btn));
      updatePrice();
    });
  });

  $$('[data-qty]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.getAttribute('data-qty') === 'minus') qty = Math.max(1, qty - 1);
      else qty = Math.min(maxQty(), qty + 1);
      qtyValue.textContent = qty;
      const minus = $('[data-qty="minus"]');
      const plus = $('[data-qty="plus"]');
      if (minus) minus.disabled = qty <= 1;
      if (plus) plus.disabled = qty >= maxQty();
    });
  });

  function addCurrent() {
    const v = currentVariant();
    if (v.stock <= 0) {
      toast('Stok varian ini sedang habis.', 'error');
      return false;
    }
    return addToCart(product.id, v.label, qty);
  }

  $$('[data-add-cart]').forEach(btn => {
    btn.addEventListener('click', () => { addCurrent(); });
  });
  $$('[data-buy-now]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (addCurrent()) location.href = 'checkout.html';
    });
  });

  if (wishBtn) wishBtn.addEventListener('click', () => toggleWishlist(product.id));
  document.addEventListener('npx:wishlist-change', e => {
    if (e.detail && e.detail.id === product.id) paintWish();
  });

  const shareBtn = $('#pdp-share');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = location.href;
      const data = { title: product.name, text: product.name + ' di NPX E-Commerce', url: url };
      if (navigator.share) {
        try { await navigator.share(data); return; } catch (e) { /* lanjut ke copy */ }
      }
      copyText(url);
    });
  }

  function copyText(text) {
    const done = () => toast('Tautan produk disalin.', 'success');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
    function fallback() {
      const input = document.createElement('textarea');
      input.value = text;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { toast('Gagal menyalin tautan. Salin manual dari address bar.', 'error'); }
      input.remove();
    }
  }

  if (mainArt) {
    mainArt.addEventListener('click', () => mainArt.classList.toggle('is-zoomed'));
  }
  $$('.pdp-thumb').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = Number(btn.getAttribute('data-view'));
      $$('.pdp-thumb').forEach(b => b.classList.toggle('is-active', b === btn));
      if (!mainArt) return;
      mainArt.classList.remove('view-1', 'view-2', 'is-zoomed');
      if (view === 1) mainArt.classList.add('view-1');
      if (view === 2) mainArt.classList.add('view-2');
    });
  });

  let reviewsExpanded = false;
  function reviewHTML(review, index) {
    const initial = escapeHTML(review.name.charAt(0).toUpperCase());
    return `<article class="review-item">
      <div class="review-head">
        <span class="review-avatar${index % 2 ? ' review-avatar--blue' : ''}">${initial}</span>
        <div class="review-meta">
          <strong>${escapeHTML(review.name)}</strong>
          <small>${formatDate(review.date)}, ${escapeHTML(review.variant)}</small>
        </div>
        ${starsHTML(review.rating)}
      </div>
      <p class="review-text">${escapeHTML(review.text)}</p>
      <div class="review-tags"><span>${escapeHTML(review.variant)}</span><span>Pembelian terverifikasi</span></div>
      ${review.reply ? `<div class="review-reply"><strong>Balasan penjual</strong>${escapeHTML(review.reply)}</div>` : ''}
      <div class="review-helpful">👍 ${review.helpful} orang merasa terbantu</div>
    </article>`;
  }

  function paintReviews() {
    const list = $('#review-list');
    const more = $('#review-more');
    if (!list) return;
    const shown = reviewsExpanded ? reviews : reviews.slice(0, 3);
    list.innerHTML = shown.map(reviewHTML).join('');
    if (more) {
      more.hidden = reviews.length <= 3;
      more.textContent = reviewsExpanded ? 'Tampilkan lebih sedikit' : 'Lihat semua ' + reviews.length + ' ulasan';
    }
  }
  const moreBtn = $('#review-more');
  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      reviewsExpanded = !reviewsExpanded;
      paintReviews();
    });
  }

  updatePrice();
  paintWish();
  paintReviews();
  renderRelated();

  function renderRelated() {
    const wrap = $('#related-wrap');
    const grid = $('#related-grid');
    if (!wrap || !grid) return;
    const related = D.products
      .filter(item => item.id !== product.id && (item.shop === product.shop || item.group === product.group))
      .sort((a, b) => Number(b.shop === product.shop) - Number(a.shop === product.shop) || b.sold - a.sold)
      .slice(0, 6);
    if (!related.length) return;
    grid.innerHTML = related.map(productCard).join('');
    wrap.hidden = false;
  }

  function paintBreadcrumb() {
    const crumb = $('#pdp-breadcrumb');
    if (!crumb) return;
    crumb.innerHTML = '<a href="index.html">Beranda</a><span>›</span>' +
      (category ? `<a href="products.html?cat=${encodeURIComponent(category.id)}">${escapeHTML(category.label)}</a><span>›</span>` : '<a href="products.html">Semua Produk</a><span>›</span>') +
      '<span class="current">' + escapeHTML(product.name.split(', ')[0]) + '</span>';
  }

  }

  /* Tunggu katalog Supabase sebelum merender detail produk. */
  Promise.resolve(window.VSupa && window.VSupa.ready).then(start).catch(start);

  function renderNotFound() {
    document.title = 'Produk tidak ditemukan, NPX E-Commerce';
    const crumb = $('#pdp-breadcrumb');
    if (crumb) crumb.innerHTML = '<a href="index.html">Beranda</a><span>›</span><a href="products.html">Semua Produk</a><span>›</span><span class="current">Tidak ditemukan</span>';
    root.innerHTML = `<div class="pdp-notfound empty-state">
      <div class="empty-art">🔍</div>
      <h2>Produk tidak ditemukan</h2>
      <p>Produk yang kamu cari mungkin sudah dihapus atau tautannya tidak lengkap. Coba lihat katalog kami, ada banyak buket snack, jajan, dan sparepart menarik.</p>
      <a class="btn btn-primary" href="products.html">Lihat Semua Produk</a>
    </div>`;
    const related = $('#related-wrap');
    if (related) related.hidden = true;
  }
})();
