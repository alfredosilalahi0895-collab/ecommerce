/* ============================================================
   NPX E-Commerce, Dashboard penjual
   Menambah & mengedit produk, melihat penjualan, mengubah status order.
   Semua data disimpan di localStorage (mode demo).
   ============================================================ */
(function () {
  'use strict';

  const NPX = window.NPX;
  const Catalog = window.NPXCatalog;
  if (!NPX || !Catalog || !NPX.getUser) return;

  const { $, escapeHTML, rupiah, formatDate, getOrders, saveOrders, STATUS, toast, icons } = NPX;
  const root = $('#seller-root');
  if (!root) return;

  const user = NPX.getUser();
  const isSeller = Boolean(user && user.role === 'seller');

  /* Foto natural: buket snack milik penjual + foto bengkel dari Pinterest. Tanpa foto AI. */
  const IMAGES = [
    'assets/img/snack/buket-biru.jpg', 'assets/img/snack/buket-putih.jpg',
    'assets/img/snack/buket-coklat.jpg', 'assets/img/snack/buket-pink.jpg',
    'assets/img/snack/buket-kuning.jpg', 'assets/img/snack/keripik-mangkok.jpg',
    'assets/img/snack/keripik-kantong.jpg',
    'assets/img/pins/ot-01.jpg', 'assets/img/pins/ot-02.jpg',
    'assets/img/pins/ot-04.jpg', 'assets/img/pins/ot-06.jpg',
    'assets/img/pins/ot-07.jpg'
  ];

  const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  const SHOP_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9 5 4h14l2 5M4 9v11h16V9M9 20v-6h6v6"/></svg>';

  let tab = 'overview';
  let editingId = null;
  let customImage = '';
  /* Draft formulir "Tambah produk" dipakai supaya isian tidak hilang saat
     katalog disegarkan otomatis atau halaman dimuat ulang. */
  let draftActive = false;
  let draftTimer = null;
  const DRAFT_KEY = 'npx_seller_product_draft';

  function isFormOpen() {
    return Boolean($('#seller-product-form', root));
  }

  function readDraft() {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const draft = JSON.parse(raw);
      return draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : null;
    } catch (e) { return null; }
  }

  function writeDraft(draft) {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch (e) { /* noop */ }
  }

  function clearDraft() {
    try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) { /* noop */ }
  }

  function formValues(form) {
    const val = sel => { const el = $(sel, form); return el ? el.value : ''; };
    const checked = sel => { const el = $(sel, form); return Boolean(el && el.checked); };
    const chosen = form.querySelector('input[name="f-image"]:checked');
    return {
      id: editingId || null,
      name: val('#f-name'),
      type: val('#f-type'),
      shop: val('#f-shop'),
      sku: val('#f-sku'),
      condition: val('#f-condition'),
      weight: val('#f-weight'),
      badge: val('#f-badge'),
      description: val('#f-desc'),
      tags: val('#f-tags'),
      variantLabel: val('#f-variant-label'),
      imageUrl: val('#f-image-url'),
      image: chosen ? chosen.value : '',
      customImage: customImage,
      freeShipping: checked('#f-ship'),
      flash: checked('#f-flash'),
      variants: Array.from(form.querySelectorAll('.variant-row')).map(row => ({
        label: $('.v-label', row).value,
        price: $('.v-price', row).value,
        original: $('.v-original', row).value,
        stock: $('.v-stock', row).value
      })),
      specs: Array.from(form.querySelectorAll('.spec-row')).map(row => [
        $('.s-key', row).value,
        $('.s-value', row).value
      ])
    };
  }

  function saveDraftNow() {
    clearTimeout(draftTimer);
    draftTimer = null;
    if (!draftActive) return;
    const form = $('#seller-product-form', root);
    if (!form) return;
    const draft = formValues(form);
    draft.savedAt = Date.now();
    writeDraft(draft);
  }

  function saveDraftSoon() {
    if (!draftActive) return;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraftNow, 200);
  }

  function applyDraft(form, draft) {
    const set = (sel, value) => { const el = $(sel, form); if (el) el.value = value == null ? '' : value; };
    set('#f-name', draft.name);
    set('#f-type', draft.type || 'buket');
    set('#f-shop', draft.shop || (myShop() ? myShop().id : 'bloom'));
    set('#f-sku', draft.sku);
    set('#f-condition', draft.condition || 'Baru');
    set('#f-weight', draft.weight);
    set('#f-badge', draft.badge);
    set('#f-desc', draft.description);
    set('#f-tags', draft.tags);
    set('#f-variant-label', draft.variantLabel || 'Pilihan');
    set('#f-image-url', draft.imageUrl);
    $('#f-ship', form).checked = Boolean(draft.freeShipping);
    $('#f-flash', form).checked = Boolean(draft.flash);

    if (Array.isArray(draft.variants) && draft.variants.length) {
      const box = $('#variant-rows', form);
      if (box) box.innerHTML = draft.variants.map(variantRow).join('');
    }
    if (Array.isArray(draft.specs) && draft.specs.length) {
      const box = $('#spec-rows', form);
      if (box) box.innerHTML = draft.specs.map(specRow).join('');
    }
    Array.from(form.querySelectorAll('.variant-row')).forEach((row, i) => {
      const v = (draft.variants || [])[i];
      if (!v) return;
      $('.v-label', row).value = v.label || '';
      $('.v-price', row).value = v.price || '';
      $('.v-original', row).value = v.original || '';
      $('.v-stock', row).value = v.stock || '';
    });
    Array.from(form.querySelectorAll('.spec-row')).forEach((row, i) => {
      const s = (draft.specs || [])[i];
      if (!s) return;
      $('.s-key', row).value = s[0] || '';
      $('.s-value', row).value = s[1] || '';
    });

    if (draft.image) {
      const radio = Array.from(form.querySelectorAll('input[name="f-image"]'))
        .find(r => r.value === draft.image);
      if (radio) { radio.checked = true; customImage = ''; }
    }
    const preview = $('#f-image-preview', form);
    const status = $('#f-image-status', form);
    if (preview) {
      if (customImage) { preview.src = customImage; preview.hidden = false; }
      else { preview.hidden = true; preview.removeAttribute('src'); }
    }
    if (status) status.textContent = customImage
      ? 'Foto dari perangkat siap dipakai.' : 'Belum ada foto dari perangkat.';
  }

  function ownProducts() {
    return Catalog.read().filter(p => !p.owner || p.owner === user.email || p.owner === '__seed__');
  }
  function ownIds() {
    return ownProducts().map(p => p.id);
  }
  function ownOrderItems(order, ids) {
    return order.items.filter(i => ids.indexOf(i.id) !== -1);
  }
  function ownOrders() {
    const ids = ownIds();
    return getOrders().filter(o => o.items.some(i => ids.indexOf(i.id) !== -1));
  }

  function renderGate() {
    root.innerHTML = `<div class="gate-card">
      <span class="seller-kicker">Ruang penjual</span>
      <h1 class="seller-title">Dashboard penjual</h1>
      <p>Masuk atau daftar sebagai penjual untuk menambah produk, memperbarui harga dan stok, serta mengelola pesanan.</p>
      <a class="btn btn-primary" href="login.html?role=seller&next=seller.html">Masuk sebagai penjual</a>
      <a class="btn btn-outline" href="index.html">Kembali ke toko</a>
    </div>`;
  }

  function shell() {
    const name = escapeHTML((user.name || 'Penjual').split(' ')[0]);
    root.innerHTML = `
      <header class="seller-head">
        <div>
          <span class="seller-kicker">Ruang penjual</span>
          <h1 class="seller-title">Selamat datang, ${name}.</h1>
          <p class="seller-sub">Kelola katalog dan penjualanmu dalam satu tempat. Perubahan langsung terlihat di halaman belanja pembeli.</p>
        </div>
        <a class="btn btn-outline" href="products.html">Lihat katalog pembeli</a>
      </header>
      <div class="seller-layout">
        <aside class="seller-side">
          <div class="seller-shop">
            <span class="seller-shop-avatar">${escapeHTML((user.name || 'N').trim().charAt(0).toUpperCase())}</span>
            <div><strong>${escapeHTML(user.name || 'Penjual NPX')}</strong><small>${escapeHTML(user.email || '')}</small></div>
          </div>
          <nav class="seller-nav" aria-label="Menu penjual">
            <button type="button" class="${tab === 'overview' ? 'is-active' : ''}" data-tab="overview">${icons.grid}<span>Ringkasan</span></button>
            <button type="button" class="${tab === 'shop' ? 'is-active' : ''}" data-tab="shop">${SHOP_ICON}<span>Toko Saya</span></button>
            <button type="button" class="${tab === 'products' ? 'is-active' : ''}" data-tab="products">${icons.bag}<span>Produk Saya</span></button>
            <button type="button" class="${tab === 'sales' ? 'is-active' : ''}" data-tab="sales">${icons.receipt}<span>Penjualan</span></button>
          </nav>
        </aside>
        <section class="seller-panel" id="seller-panel"></section>
      </div>`;
    renderPanel();
  }

  function renderPanel() {
    const panel = $('#seller-panel', root);
    if (!panel) return;
    if (tab === 'products') panel.innerHTML = productsPanel();
    else if (tab === 'shop') panel.innerHTML = shopPanel();
    else if (tab === 'sales') panel.innerHTML = salesPanel();
    else panel.innerHTML = overviewPanel();
  }

  function stats() {
    const list = ownProducts();
    const orders = ownOrders();
    const ids = ownIds();
    let revenue = 0;
    let units = 0;
    orders.forEach(o => {
      if (o.status === 'dibatalkan') return;
      ownOrderItems(o, ids).forEach(i => {
        revenue += (Number(i.price) || 0) * (Number(i.qty) || 0);
        units += Number(i.qty) || 0;
      });
    });
    return {
      products: list.length,
      orders: orders.length,
      revenue: revenue,
      units: units,
      lowStock: list.filter(p => p.stock < 10).length
    };
  }

  function statCards() {
    const s = stats();
    return `<div class="seller-stats">
      <div class="seller-stat"><span class="seller-stat-value">${s.products}</span><span class="seller-stat-label">Produk dijual</span></div>
      <div class="seller-stat"><span class="seller-stat-value">${s.orders}</span><span class="seller-stat-label">Pesanan masuk</span></div>
      <div class="seller-stat"><span class="seller-stat-value">${rupiah(s.revenue)}</span><span class="seller-stat-label">Penjualan</span></div>
      <div class="seller-stat"><span class="seller-stat-value">${s.units}</span><span class="seller-stat-label">Unit terjual</span></div>
    </div>`;
  }

  function myShop() {
    return window.VSupa && window.VSupa.myShop ? window.VSupa.myShop(user.email) : null;
  }

  function shopOptions(selected) {
    const mine = myShop();
    const options = [];
    if (mine) options.push({ id: mine.id, name: mine.name });
    options.push({ id: 'bloom', name: 'Roku Star (lama)' }, { id: 'bengkel', name: 'Bengkel Mamak (lama)' });
    const chosen = selected || (mine ? mine.id : 'bloom');
    if (!options.some(o => o.id === chosen)) options.unshift({ id: chosen, name: 'Toko ini' });
    return options.map(o => `<option value="${escapeHTML(o.id)}" ${o.id === chosen ? 'selected' : ''}>${escapeHTML(o.name)}</option>`).join('');
  }

  function shopPanel() {
    const shop = myShop();
    if (!shop) return '<div class="seller-empty">Toko belum tersedia. Periksa koneksi, lalu muat ulang halaman ini.</div>';
    const list = (NPXData.shopProducts(shop.id) || []).filter(p => !p.owner || p.owner === user.email);
    const elsewhere = ownProducts().filter(p => p.shop !== shop.id).length;
    const rows = list.length ? list.map(p => {
      const price = p.variants[0] ? p.variants[0].price : 0;
      return `<div class="seller-product">
        <img class="seller-thumb" src="${escapeHTML(p.image)}" alt="" loading="lazy" onerror="this.src='assets/img/placeholder.jpg'">
        <div>
          <div class="seller-product-name">${escapeHTML(p.name)}</div>
          <div class="seller-product-meta">${rupiah(price)}, Stok ${p.stock}</div>
        </div>
        <div class="seller-actions">
          <button class="btn btn-outline btn-sm" type="button" data-edit="${escapeHTML(p.id)}">${PENCIL} Edit</button>
          <button class="btn btn-ghost btn-sm" type="button" data-delete="${escapeHTML(p.id)}">${icons.trash} Hapus</button>
        </div>
      </div>`;
    }).join('') : '<div class="seller-empty">Belum ada produk di toko ini.</div>';

    return `<div class="seller-panel-head">
        <div><h2>Toko Saya</h2><p>Profil toko dan produk yang tampil di halaman pembeli.</p></div>
        <div class="seller-actions">
          <button class="btn btn-outline btn-sm" type="button" data-shop-edit>${PENCIL} Ubah profil</button>
          <a class="btn btn-primary btn-sm" href="shop.html?id=${encodeURIComponent(shop.id)}">Lihat halaman toko</a>
        </div>
      </div>
      <div id="seller-shop-form-slot"></div>
      <div class="shop-card">
        <div class="shop-card-top">
          <img src="${escapeHTML(shop.image)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'">
          <div><h3>${escapeHTML(shop.name)}</h3><p>${escapeHTML(shop.description || '')}</p></div>
          <span class="shop-card-code">${escapeHTML(shop.id)}</span>
        </div>
        <div class="shop-card-meta">
          <span>${icons.pin} ${escapeHTML([shop.address, shop.city, shop.province, shop.postalCode].filter(Boolean).join(', '))}</span>
          <span>Pemilik ${escapeHTML(shop.ownerName || user.name || '—')}</span>
          <span>Kontak ${escapeHTML(shop.phone || '—')}</span>
          <span>Jam buka ${escapeHTML(shop.operatingHours || '—')}</span>
        </div>
      </div>
      ${elsewhere ? `<div class="seller-note">${elsewhere} produk masih tersimpan di toko lain. Edit produk lalu pilih ${escapeHTML(shop.name)} agar tampil di sini.</div>` : ''}
      <div class="seller-panel-head"><div><h2>Produk di toko ini</h2><p>${list.length} produk tampil di halaman toko.</p></div>
        <button class="btn btn-primary btn-sm" type="button" data-add>${icons.plus} Tambah produk</button></div>
      <div class="product-list">${rows}</div>`;
  }

  function openShopForm() {
    const shop = myShop();
    if (!shop) return;
    const slot = $('#seller-shop-form-slot', root);
    if (!slot) return;
    slot.innerHTML = `<form class="seller-form" id="seller-shop-form" novalidate>
      <div class="seller-panel-head"><div><h2>Ubah profil toko</h2><p>Perubahan langsung tampil di halaman toko pembeli.</p></div>
        <button class="icon-btn" type="button" data-shop-close aria-label="Tutup formulir">${icons.close}</button></div>
      <div class="seller-form-grid">
        <div class="field"><label for="s-name">Nama toko</label><input id="s-name" value="${escapeHTML(shop.name)}" required></div>
        <div class="field"><label for="s-owner">Nama pemilik</label><input id="s-owner" value="${escapeHTML(shop.ownerName || '')}"></div>
        <div class="field"><label for="s-phone">Nomor kontak</label><input id="s-phone" type="tel" value="${escapeHTML(shop.phone || '')}"></div>
        <div class="field"><label for="s-hours">Jam buka</label><input id="s-hours" value="${escapeHTML(shop.operatingHours || '')}"></div>
        <div class="field span-2"><label for="s-address">Alamat</label><input id="s-address" value="${escapeHTML(shop.address || '')}"></div>
        <div class="field"><label for="s-city">Kota</label><input id="s-city" value="${escapeHTML(shop.city || '')}"></div>
        <div class="field"><label for="s-province">Provinsi</label><input id="s-province" value="${escapeHTML(shop.province || '')}"></div>
        <div class="field"><label for="s-postal">Kode pos</label><input id="s-postal" inputmode="numeric" value="${escapeHTML(shop.postalCode || '')}"></div>
        <div class="field span-2"><label for="s-desc">Deskripsi</label><textarea id="s-desc" rows="2">${escapeHTML(shop.description || '')}</textarea></div>
      </div>
      <div class="seller-form-foot"><button class="btn btn-ghost" type="button" data-shop-close>Batal</button>
        <button class="btn btn-primary" type="submit">Simpan profil</button></div>
    </form>`;
    slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#s-name', slot).focus({ preventScroll: true });
  }

  async function submitShopForm(e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button[type="submit"]');
    const val = id => { const el = $(id, form); return el ? el.value.trim() : ''; };
    if (!val('#s-name')) { toast('Nama toko wajib diisi.', 'error'); $('#s-name', form).focus(); return; }
    if (!/^\d{4,6}$/.test(val('#s-postal'))) { toast('Kode pos harus 4 sampai 6 digit.', 'error'); $('#s-postal', form).focus(); return; }
    if (btn) btn.disabled = true;
    let result;
    try {
      result = await window.VSupa.updateShop({
        shopName: val('#s-name'), ownerName: val('#s-owner'), phone: val('#s-phone'),
        address: val('#s-address'), city: val('#s-city'), province: val('#s-province'),
        postalCode: val('#s-postal'), operatingHours: val('#s-hours'), description: val('#s-desc')
      }, user.email);
    } catch (err) {
      result = { ok: false, error: err && err.message ? err.message : 'Gagal menyimpan.' };
    }
    if (btn) btn.disabled = false;
    if (!result || !result.ok) {
      toast('Gagal menyimpan profil: ' + ((result && result.error) || 'Periksa koneksi.'), 'error');
      return;
    }
    renderPanel();
    toast('Profil toko diperbarui.', 'success');
  }

  function overviewPanel() {
    const s = stats();
    return `${statCards()}
      <div class="seller-note">Produk disimpan di Supabase dan langsung tampil di katalog pembeli. Stok menipis: <strong>${s.lowStock} produk</strong>.</div>
      <div class="seller-panel-head"><div><h2>Cara kerja singkat</h2><p>Tiga langkah untuk mulai berjualan.</p></div></div>
      <div class="product-list">
        <div class="seller-product"><span class="seller-shop-avatar">1</span><div><div class="seller-product-name">Tambah produk</div><div class="seller-product-meta">Isi nama, kategori, varian, harga, stok, dan pilih foto.</div></div></div>
        <div class="seller-product"><span class="seller-shop-avatar">2</span><div><div class="seller-product-name">Perbarui data</div><div class="seller-product-meta">Edit produk kapan saja untuk menyesuaikan harga atau stok.</div></div></div>
        <div class="seller-product"><span class="seller-shop-avatar">3</span><div><div class="seller-product-name">Pantau penjualan</div><div class="seller-product-meta">Lihat pesanan masuk dan ubah statusnya di tab Penjualan.</div></div></div>
      </div>`;
  }

  function productsPanel() {
    const list = ownProducts();
    const rows = list.length ? list.map(p => {
      const price = p.variants[0] ? p.variants[0].price : 0;
      return `<div class="seller-product">
        <img class="seller-thumb" src="${escapeHTML(p.image)}" alt="" loading="lazy" onerror="this.src='assets/img/placeholder.jpg'">
        <div>
          <div class="seller-product-name">${escapeHTML(p.name)}</div>
          <div class="seller-product-meta">${rupiah(price)}, Stok ${p.stock}, ${escapeHTML(NPXData.findShop(p.shop) ? NPXData.findShop(p.shop).name : p.shop)}</div>
        </div>
        <div class="seller-actions">
          <button class="btn btn-outline btn-sm" type="button" data-edit="${escapeHTML(p.id)}">${PENCIL} Edit</button>
          <button class="btn btn-ghost btn-sm" type="button" data-delete="${escapeHTML(p.id)}">${icons.trash} Hapus</button>
        </div>
      </div>`;
    }).join('') : '<div class="seller-empty">Belum ada produk. Tambahkan produk pertamamu.</div>';

    return `<div class="seller-panel-head">
        <div><h2>Produk Saya</h2><p>${list.length} produk terdaftar di katalog.</p></div>
        <button class="btn btn-primary btn-sm" type="button" data-add>${icons.plus} Tambah produk</button>
      </div>
      <div id="seller-form-slot"></div>
      <div class="product-list">${rows}</div>`;
  }

  function salesPanel() {
    const orders = ownOrders().slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const ids = ownIds();
    const rows = orders.length ? orders.map(o => {
      const items = ownOrderItems(o, ids);
      const summary = items.map(i => {
        const p = Catalog.get(i.id);
        return `${escapeHTML(p ? p.name : i.id)} × ${i.qty}`;
      }).join('<br>');
      const amount = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);
      const options = Object.keys(STATUS).map(k => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${STATUS[k].label}</option>`).join('');
      return `<tr>
        <td><strong>${escapeHTML(o.id)}</strong><br><small class="seller-product-meta">${formatDate(o.date)}</small></td>
        <td>${escapeHTML((o.address && o.address.name) || 'Pembeli')}</td>
        <td>${summary}</td>
        <td><strong>${rupiah(amount)}</strong></td>
        <td><select class="seller-status-select" data-order-status data-order-id="${escapeHTML(o.id)}" aria-label="Status pesanan ${escapeHTML(o.id)}">${options}</select></td>
      </tr>`;
    }).join('') : '<tr><td colspan="5" class="seller-empty">Belum ada pesanan untuk produkmu.</td></tr>';

    return `${statCards()}
      <div class="seller-panel-head"><div><h2>Penjualan</h2><p>Ubah status pesanan agar pembeli bisa memantau pengiriman.</p></div></div>
      <div class="sales-wrap"><table class="sales-table">
        <thead><tr><th>Pesanan</th><th>Pembeli</th><th>Produkmu</th><th>Nilai</th><th>Status</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;
  }

  function variantRow(v) {
    v = v || { label: '', price: '', original: '', stock: '' };
    return `<div class="variant-row">
      <div class="field"><label>Nama varian</label><input type="text" class="v-label" value="${escapeHTML(v.label)}" placeholder="Standar"></div>
      <div class="field"><label>Harga</label><input type="number" class="v-price" min="0" value="${v.price || ''}" placeholder="0"></div>
      <div class="field"><label>Harga coret</label><input type="number" class="v-original" min="0" value="${v.original || ''}" placeholder="0"></div>
      <div class="field"><label>Stok</label><input type="number" class="v-stock" min="0" value="${v.stock || ''}" placeholder="0"></div>
      <button class="icon-btn" type="button" data-remove-variant aria-label="Hapus varian">${icons.trash}</button>
    </div>`;
  }

  function specRow(s) {
    s = s || ['', ''];
    return `<div class="spec-row">
      <div class="field"><label>Spesifikasi</label><input type="text" class="s-key" value="${escapeHTML(s[0] || '')}" placeholder="Contoh: Viskositas"></div>
      <div class="field"><label>Nilai</label><input type="text" class="s-value" value="${escapeHTML(s[1] || '')}" placeholder="Contoh: 10W-40"></div>
      <button class="icon-btn" type="button" data-remove-spec aria-label="Hapus spesifikasi">${icons.trash}</button>
    </div>`;
  }

  function clearCustomImage() {
    customImage = '';
    const preview = $('#f-image-preview', root);
    const status = $('#f-image-status', root);
    if (preview) { preview.hidden = true; preview.removeAttribute('src'); }
    if (status) status.textContent = 'Belum ada foto dari perangkat.';
  }

  function prepareImage(file) {
    return new Promise((resolve, reject) => {
      if (!/^image\//i.test(file.type)) {
        reject(new Error('Pilih file gambar JPG atau PNG.'));
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        reject(new Error('Ukuran foto maksimal 8 MB.'));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const max = 1400;
        const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Foto tidak bisa dibaca. Coba file lain.'));
      };
      img.src = objectUrl;
    });
  }

  function openForm(product) {
    clearTimeout(draftTimer);
    draftTimer = null;
    const draft = product ? null : readDraft();
    draftActive = !product;
    editingId = draft ? (draft.id || null) : (product ? product.id : null);
    customImage = draft
      ? String(draft.customImage || '')
      : (String((product && product.image) || '').startsWith('data:image/') ? product.image : '');
    const slot = $('#seller-form-slot', root);
    if (!slot) return;
    const p = product || {};
    const image = p.image || IMAGES[0];
    const types = [['buket', 'Buket Snack'], ['jajan', 'Jajan & Cokelat'], ['oli', 'Oli & Cairan'], ['sparepart', 'Sparepart'], ['aksesoris', 'Helm & Aksesoris'], ['jasa', 'Jasa Bengkel']];
    slot.innerHTML = `<form class="seller-form" id="seller-product-form" novalidate>
      <div class="seller-panel-head"><div><h2>${product ? 'Edit produk' : 'Tambah produk'}</h2><p>Isi data yang ingin ditampilkan di katalog pembeli. Isian tersimpan otomatis dan dipulihkan jika terputus.</p></div>
        <button class="btn btn-ghost btn-sm" type="button" data-reset-form title="Kosongkan isian formulir">Mulai dari kosong</button>
        <button class="icon-btn" type="button" data-close-form aria-label="Tutup formulir">${icons.close}</button></div>
      <div class="seller-form-grid">
        <div class="field full"><label for="f-name">Nama produk</label><input id="f-name" type="text" value="${escapeHTML(p.name || '')}" placeholder="Contoh: Buket snack cokelat kraft" required></div>
        <div class="field"><label for="f-type">Kategori</label><select id="f-type">${types.map(t => `<option value="${t[0]}" ${p.type === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></div>
        <div class="field"><label for="f-shop">Toko</label><select id="f-shop">${shopOptions(draft ? draft.shop : p.shop)}</select></div>
        <div class="field"><label for="f-sku">SKU / kode produk</label><input id="f-sku" type="text" value="${escapeHTML(p.sku || '')}" placeholder="BUKET-12-CFR"></div>
        <div class="field"><label for="f-condition">Kondisi</label><select id="f-condition">${['Baru', 'Original', 'Bekas'].map(c => `<option ${p.condition === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label for="f-weight">Berat (gram)</label><input id="f-weight" type="number" min="0" value="${p.weight || ''}" placeholder="500"></div>
        <div class="field"><label for="f-badge">Label (opsional)</label><input id="f-badge" type="text" value="${escapeHTML(p.badge || '')}" placeholder="Handmade"></div>
        <div class="field full"><label for="f-desc">Deskripsi</label><textarea id="f-desc" rows="3" placeholder="Ceritakan singkat tentang produk ini">${escapeHTML(p.description || '')}</textarea></div>
        <div class="field full"><span class="field-label">Spesifikasi produk</span><div id="spec-rows">${(p.specs && p.specs.length ? p.specs : [['', '']]).map(specRow).join('')}</div>
          <button class="btn btn-ghost btn-sm" type="button" data-add-spec>${icons.plus} Tambah spesifikasi</button></div>
        <div class="field full"><label for="f-tags">Tag, pisahkan dengan koma</label><input id="f-tags" type="text" value="${escapeHTML((p.tags || []).join(', '))}" placeholder="Handmade, Same day Medan"></div>
        <div class="field full"><span class="field-label">Foto produk</span>
          <div class="seller-file">
            <div class="seller-file-row">
              <input type="file" id="f-image-file" class="vx-sr" accept="image/*">
              <label for="f-image-file" class="btn btn-outline btn-sm">Pilih foto dari perangkat</label>
              <div class="seller-file-info">
                <span class="seller-file-status" id="f-image-status">${customImage ? 'Foto dari perangkat siap dipakai.' : 'Belum ada foto dari perangkat.'}</span>
                <span class="seller-file-hint">JPG atau PNG, maksimal 8 MB. Foto dikecilkan otomatis.</span>
              </div>
            </div>
            <img class="seller-file-preview" id="f-image-preview" src="${customImage ? escapeHTML(customImage) : ''}" alt="Pratinjau foto produk" ${customImage ? '' : 'hidden'}>
          </div>
          <span class="field-label seller-file-sub">Atau pilih foto yang tersedia</span>
          <div class="seller-images">${IMAGES.map(src => `<label class="seller-image-opt" title="${escapeHTML(src)}"><input type="radio" name="f-image" value="${src}" ${image === src ? 'checked' : ''}><img src="${src}" alt="" loading="lazy"></label>`).join('')}</div>
          <label for="f-image-url">Atau tempel URL foto</label><input id="f-image-url" type="url" value="${String(image).startsWith('http') ? escapeHTML(image) : ''}" placeholder="https://..."></div>
        <div class="field"><label for="f-variant-label">Nama pilihan varian</label><input id="f-variant-label" type="text" value="${escapeHTML(p.variantLabel || 'Pilihan')}" placeholder="Ukuran"></div>
        <div class="field full"><span class="field-label">Varian, harga & stok</span><div id="variant-rows">${(p.variants && p.variants.length ? p.variants : [{ label: 'Standar', price: '', original: '', stock: '' }]).map(variantRow).join('')}</div>
          <button class="btn btn-ghost btn-sm" type="button" data-add-variant>${icons.plus} Tambah varian</button></div>
        <div class="field full">
          <label class="check-row"><input type="checkbox" id="f-ship" ${p.freeShipping ? 'checked' : ''}> Gratis ongkir</label>
          <label class="check-row"><input type="checkbox" id="f-flash" ${p.flash ? 'checked' : ''}> Tampilkan di Flash Sale</label>
        </div>
      </div>
      <div class="seller-form-foot">
        <button class="btn btn-ghost" type="button" data-close-form>Batal</button>
        <button class="btn btn-primary" type="submit">${product ? 'Simpan perubahan' : 'Tambah produk'}</button>
      </div>
    </form>`;
    if (draft) applyDraft($('#seller-product-form', slot), draft);
    slot.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#f-name', slot).focus({ preventScroll: true });
  }

  async function submitForm(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn && submitBtn.disabled) return;
    const name = $('#f-name', form).value.trim();
    if (!name) { toast('Nama produk wajib diisi.', 'error'); $('#f-name', form).focus(); return; }
    const variants = Array.from(form.querySelectorAll('.variant-row')).map(row => ({
      label: row.querySelector('.v-label').value.trim(),
      price: Number(row.querySelector('.v-price').value) || 0,
      original: Number(row.querySelector('.v-original').value) || 0,
      stock: Number(row.querySelector('.v-stock').value) || 0
    })).filter(v => v.label && v.price > 0);
    if (!variants.length) { toast('Isi minimal satu varian dengan harga lebih dari nol.', 'error'); return; }
    const existing = editingId ? Catalog.get(editingId) : null;
    const checked = form.querySelector('input[name="f-image"]:checked');
    const imageUrl = $('#f-image-url', form).value.trim();
    const specs = Array.from(form.querySelectorAll('.spec-row')).map(row => [
      row.querySelector('.s-key').value.trim(),
      row.querySelector('.s-value').value.trim()
    ]).filter(s => s[0] && s[1]);
    const tags = $('#f-tags', form).value.split(',').map(t => t.trim()).filter(Boolean);
    const data = {
      id: editingId || ('seller-' + Date.now().toString(36)),
      owner: (existing && existing.owner) || user.email,
      name: name,
      sku: $('#f-sku', form).value.trim(),
      condition: $('#f-condition', form).value,
      weight: Number($('#f-weight', form).value) || 0,
      shop: $('#f-shop', form).value,
      type: $('#f-type', form).value,
      image: customImage || imageUrl || (checked ? checked.value : IMAGES[0]),
      badge: $('#f-badge', form).value.trim(),
      description: $('#f-desc', form).value.trim(),
      freeShipping: $('#f-ship', form).checked,
      flash: $('#f-flash', form).checked,
      variantLabel: $('#f-variant-label', form).value.trim() || 'Pilihan',
      variants: variants,
      rating: (existing && existing.rating) || 0,
      sold: (existing && existing.sold) || 0,
      specs: specs,
      tags: tags
    };
    if (submitBtn) submitBtn.disabled = true;
    let result;
    try {
      result = await Catalog.save(data);
    } catch (err) {
      result = { ok: false, error: err && err.message ? err.message : 'Gagal menyimpan.' };
    }
    if (submitBtn) submitBtn.disabled = false;
    if (!result || !result.ok) {
      toast('Gagal menyimpan: ' + ((result && result.error) || 'Periksa koneksi dan akun penjualmu.'), 'error');
      return;
    }
    const wasAdd = !editingId;
    tab = 'products';
    clearTimeout(draftTimer);
    draftTimer = null;
    clearDraft();
    draftActive = false;
    renderPanel();
    toast(wasAdd ? 'Produk baru ditambahkan ke katalog pembeli.' : 'Perubahan produk disimpan.', 'success');
    editingId = null;
  }

  root.addEventListener('change', async e => {
    const target = e.target;
    if (draftActive && target.closest && target.closest('#seller-product-form')) saveDraftSoon();
    if (target.id === 'f-image-file') {
      const file = target.files && target.files[0];
      if (!file) return;
      const status = $('#f-image-status', root);
      if (status) status.textContent = 'Menyiapkan foto…';
      try {
        customImage = await prepareImage(file);
        const preview = $('#f-image-preview', root);
        if (preview) { preview.src = customImage; preview.hidden = false; }
        if (status) status.textContent = 'Foto dari perangkat siap dipakai.';
        Array.from(root.querySelectorAll('input[name="f-image"]')).forEach(radio => { radio.checked = false; });
        const urlInput = $('#f-image-url', root);
        if (urlInput) urlInput.value = '';
        saveDraftNow();
      } catch (err) {
        toast(err && err.message ? err.message : 'Gagal menyiapkan foto.', 'error');
        if (status) status.textContent = 'Belum ada foto dari perangkat.';
      } finally {
        target.value = '';
      }
      return;
    }
    if (target.name === 'f-image') clearCustomImage();
  });

  root.addEventListener('input', e => {
    if (e.target.id === 'f-image-url') clearCustomImage();
    if (draftActive && e.target.closest && e.target.closest('#seller-product-form')) saveDraftSoon();
  });

  root.addEventListener('click', e => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      saveDraftNow();
      tab = tabBtn.dataset.tab;
      shell();
      return;
    }
    if (e.target.closest('[data-add]')) { openForm(null); return; }
    if (e.target.closest('[data-shop-edit]')) { openShopForm(); return; }
    if (e.target.closest('[data-shop-close]')) {
      const shopSlot = $('#seller-shop-form-slot', root);
      if (shopSlot) shopSlot.innerHTML = '';
      return;
    }
    const editBtn = e.target.closest('[data-edit]');
    if (editBtn) { openForm(Catalog.get(editBtn.dataset.edit)); return; }
    const delBtn = e.target.closest('[data-delete]');
    if (delBtn) {
      const p = Catalog.get(delBtn.dataset.delete);
      if (!p) return;
      NPX.confirmDialog({
        title: 'Hapus produk',
        message: `“${escapeHTML(p.name)}” akan dihapus dari katalog. Barang ini juga akan dikeluarkan dari keranjang dan wishlist.`,
        okLabel: 'Ya, hapus',
        danger: true
      }).then(async ok => {
        if (!ok) return;
        const result = await Catalog.remove(p.id);
        if (!result || !result.ok) {
          toast('Gagal menghapus produk.', 'error');
          return;
        }
        renderPanel();
        toast('Produk dihapus dari katalog.', 'info');
      });
      return;
    }
    if (e.target.closest('[data-reset-form]')) {
      clearDraft();
      draftActive = false;
      editingId = null;
      openForm(null);
      return;
    }
    if (e.target.closest('[data-close-form]')) {
      saveDraftNow();
      const slot = $('#seller-form-slot', root);
      if (slot) slot.innerHTML = '';
      editingId = null;
      draftActive = false;
      renderPanel();
      return;
    }
    if (e.target.closest('[data-add-variant]')) {
      const box = $('#variant-rows', root);
      if (box) box.insertAdjacentHTML('beforeend', variantRow());
      return;
    }
    if (e.target.closest('[data-add-spec]')) {
      const box = $('#spec-rows', root);
      if (box) box.insertAdjacentHTML('beforeend', specRow());
      return;
    }
    const rms = e.target.closest('[data-remove-spec]');
    if (rms) {
      const rows = root.querySelectorAll('.spec-row');
      if (rows.length > 1) rms.closest('.spec-row').remove();
      else toast('Minimal satu baris spesifikasi harus tersisa.', 'info');
      return;
    }
    const rm = e.target.closest('[data-remove-variant]');
    if (rm) {
      const rows = root.querySelectorAll('.variant-row');
      if (rows.length > 1) rm.closest('.variant-row').remove();
      else toast('Minimal satu varian harus tersisa.', 'info');
    }
  });

  root.addEventListener('submit', e => {
    if (e.target && e.target.id === 'seller-product-form') submitForm(e);
    else if (e.target && e.target.id === 'seller-shop-form') submitShopForm(e);
  });

  root.addEventListener('change', e => {
    if (!e.target.matches('[data-order-status]')) return;
    const orders = getOrders();
    const order = orders.find(o => o.id === e.target.dataset.orderId);
    if (!order) return;
    order.status = e.target.value;
    saveOrders(orders);
    toast('Status pesanan diperbarui.', 'success');
    renderPanel();
  });

  function init() {
    document.addEventListener('npx:catalog-change', function (e) {
      /* Perubahan profil toko tidak perlu menggambar ulang daftar produk. */
      if (e && e.detail && e.detail.source === 'shops') return;
      if (tab !== 'products' || !$('#seller-panel', root)) return;
      /* Penyegaran otomatis (polling 60 detik / fokus jendela / realtime)
         tidak boleh menimpa formulir yang sedang diisi. Isian juga tetap
         tersimpan sebagai draft bila halaman benar-benar dimuat ulang. */
      if (isFormOpen()) return;
      renderPanel();
    });
    /* Akun demo cukup tersimpan lokal; katalog Supabase tetap dimuat di latar.
       Toko dibuat otomatis juga jika penjual masuk lewat sesi lama. */
    Promise.resolve(window.VSupa && window.VSupa.ready).then(function () {
      if (!isSeller) return;
      if (window.VSupa && window.VSupa.ensureShop) {
        return window.VSupa.ensureShop(user).catch(function () { return null; });
      }
    }).then(function () {
      if (isSeller) shell();
    }).catch(function () { renderGate(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
