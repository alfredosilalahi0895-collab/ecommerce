/* Cart page, pilih item, atur jumlah, voucher, dan checkout */
(function () {
  'use strict';

  const {
    $, $$, escapeHTML, rupiah, productImage, productCard, icons,
    getCart, saveCart, cartDetails, getVoucher, saveVoucher, clearVoucher,
    validateVoucher, confirmDialog, toast, getUser
  } = window.NPX;
  const D = window.NPXData;

  const cartMain = $('#cart-main');
  const cartSummary = $('#cart-summary');
  const cartLayout = $('#cart-layout');
  const cartReco = $('#cart-reco');
  const cartRecoGrid = $('#cart-reco-grid');
  if (!cartMain || !cartSummary || !D) return;

  let voucherMessage = '';

  const keyOf = item => item.id + '::' + item.variant;
  const isSelected = item => item.selected !== false;

  function normalizeCart() {
    const cart = getCart();
    let changed = false;
    cart.forEach(item => {
      if (typeof item.selected !== 'boolean') {
        item.selected = true;
        changed = true;
      }
    });
    if (changed) saveCart(cart);
    return cart;
  }

  function selectedDetails() {
    return cartDetails().filter(isSelected);
  }

  function itemHTML(item) {
    const product = item.product;
    const variant = item.variantData;
    const key = keyOf(item);
    const selected = isSelected(item);
    const max = Math.min(10, Math.max(1, variant.stock || 1));
    const discount = variant.original > variant.price
      ? Math.round((1 - variant.price / variant.original) * 100)
      : 0;
    return `<div class="cart-item" data-item="${escapeHTML(key)}">
      <div class="ci-check">
        <label class="check-row">
          <input type="checkbox" data-item-check="${escapeHTML(key)}" ${selected ? 'checked' : ''} aria-label="Pilih ${escapeHTML(product.name)}">
        </label>
      </div>
      <a class="ci-art" href="product.html?id=${encodeURIComponent(product.id)}" aria-label="${escapeHTML(product.name)}">
        <img src="${escapeHTML(productImage(product))}" alt="${escapeHTML(product.name)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'">
      </a>
      <div class="ci-main">
        <div class="ci-top">
          <a class="ci-name" href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a>
          <button class="ci-remove" type="button" data-remove="${escapeHTML(key)}" aria-label="Hapus ${escapeHTML(product.name)}">${icons.trash}</button>
        </div>
        <div class="ci-variant">${escapeHTML(item.variant)}</div>
        <div class="ci-tags">
          ${product.freeShipping ? '<span class="tag tag-ship">Gratis Ongkir</span>' : ''}
          ${product.flash ? '<span class="tag tag-fresh">Flash Sale</span>' : ''}
          ${discount ? `<span class="tag tag-orig">-${discount}%</span>` : ''}
        </div>
        <div class="ci-bottom">
          <span class="ci-price">${rupiah(variant.price)}</span>
          ${variant.original > variant.price ? `<span class="ci-old">${rupiah(variant.original)}</span>` : ''}
          <div class="stepper" aria-label="Jumlah ${escapeHTML(product.name)}">
            <button type="button" data-qty="minus" data-key="${escapeHTML(key)}" aria-label="Kurangi jumlah" ${item.qty <= 1 ? 'disabled' : ''}>−</button>
            <span>${item.qty}</span>
            <button type="button" data-qty="plus" data-key="${escapeHTML(key)}" aria-label="Tambah jumlah" ${item.qty >= max ? 'disabled' : ''}>+</button>
          </div>
        </div>
        <div class="ci-note">${variant.stock > 0 ? 'Stok tersedia ' + variant.stock + ', maks. 10 per varian' : 'Stok varian ini sedang habis'}</div>
      </div>
    </div>`;
  }

  function shopHTML(shop, items) {
    const allSelected = items.every(isSelected);
    return `<section class="card cart-shop">
      <div class="cart-shop-head">
        <label class="check-row">
          <input type="checkbox" data-shop-check="${escapeHTML(shop.id)}" ${allSelected ? 'checked' : ''} aria-label="Pilih semua produk ${escapeHTML(shop.name)}">
          <a class="shop-name" href="shop.html?id=${encodeURIComponent(shop.id)}">${escapeHTML(shop.name)}</a>
        </label>
        <span class="shop-tag">${escapeHTML(shop.badge)}</span>
        <button class="chat-seller" type="button" data-chat-open="${escapeHTML(shop.name)}">${icons.chat} Chat Penjual</button>
      </div>
      ${items.map(itemHTML).join('')}
    </section>`;
  }

  function summaryHTML(details) {
    const selected = details.filter(isSelected);
    const itemCount = selected.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = selected.reduce((sum, item) => sum + item.lineTotal, 0);
    const stored = getVoucher();
    let voucher = null;
    let voucherError = '';

    if (stored && stored.code) {
      const result = validateVoucher(stored.code, subtotal);
      if (result.error) voucherError = result.error;
      else voucher = result;
    }

    const discount = voucher ? voucher.discount : 0;
    const total = Math.max(0, subtotal - discount);
    const message = voucherMessage || voucherError;
    const loggedIn = Boolean(getUser());

    return `<h2>Ringkasan Pesanan</h2>
      <div class="summary-row">
        <span>Total harga <span class="count">(${itemCount} barang)</span></span>
        <strong>${rupiah(subtotal)}</strong>
      </div>
      <div class="summary-row">
        <span>Diskon</span>
        <strong>${discount ? '-' + rupiah(discount) : rupiah(0)}</strong>
      </div>
      <div class="summary-row">
        <span>Ongkir</span>
        <strong>${voucher && voucher.freeShipping ? 'Gratis ongkir' : 'Dihitung saat checkout'}</strong>
      </div>
      <div class="summary-voucher">
        ${voucher ? `<div class="voucher-applied">${icons.check}<span>${escapeHTML(voucher.code)}, ${escapeHTML(voucher.label)}</span><button type="button" data-clear-voucher>Hapus</button></div>` : `
          <form class="voucher-input-row" id="voucher-form" autocomplete="off">
            <input id="voucher-input" type="text" placeholder="Kode voucher" value="${stored && stored.code ? escapeHTML(stored.code) : ''}" aria-label="Kode voucher">
            <button class="btn btn-soft" type="submit">Pakai</button>
          </form>
          <p class="voucher-hint"${message ? ' style="color:var(--red)"' : ''}>${message ? escapeHTML(message) : 'Coba NPX10, SNACK15, atau GRATISONGKIR.'}</p>`}
      </div>
      <div class="summary-total">
        <span>Total bayar</span>
        <strong>${rupiah(total)}</strong>
      </div>
      <button class="btn btn-primary btn-block" type="button" id="checkout-btn" ${selected.length ? '' : 'disabled'}>
        ${loggedIn ? 'Checkout' : 'Masuk untuk checkout'} (${itemCount})
      </button>
      <p class="summary-note">Ongkir dan metode pembayaran dipilih di halaman checkout. Transaksi demo, aman, dan tanpa biaya nyata.</p>`;
  }

  function renderEmpty() {
    if (cartLayout) cartLayout.classList.add('is-empty');
    cartSummary.hidden = true;
    const count = $('#cart-page-count');
    if (count) count.textContent = '(0 barang)';
    cartMain.innerHTML = `<div class="card empty-state cart-empty-wrap">
      <div class="empty-art">🛒</div>
      <h2>Keranjang kosong</h2>
      <a class="btn btn-primary" href="products.html">Mulai Belanja</a>
    </div>`;
  }

  function renderReco(details) {
    if (!cartReco || !cartRecoGrid) return;
    const inCart = new Set(details.map(item => item.id));
    const picks = [...D.products]
      .filter(product => !inCart.has(product.id))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 6);
    cartReco.hidden = picks.length === 0;
    cartRecoGrid.innerHTML = picks.map(productCard).join('');
  }

  function render() {
    normalizeCart();
    const details = cartDetails();
    renderReco(details);

    if (!details.length) {
      renderEmpty();
      return;
    }

    if (cartLayout) cartLayout.classList.remove('is-empty');
    cartSummary.hidden = false;
    const itemCount = details.reduce((sum, item) => sum + item.qty, 0);
    const selectedCount = details.filter(isSelected).reduce((sum, item) => sum + item.qty, 0);
    const count = $('#cart-page-count');
    if (count) count.textContent = '(' + itemCount + ' barang)';

    const groups = new Map();
    details.forEach(item => {
      const shop = item.shop || { id: 'npx', name: 'NPX Store', badge: 'Official' };
      if (!groups.has(shop.id)) groups.set(shop.id, { shop: shop, items: [] });
      groups.get(shop.id).items.push(item);
    });

    const allSelected = details.every(isSelected);
    cartMain.innerHTML = `<div class="card cart-toolbar">
      <label class="check-row">
        <input type="checkbox" id="cart-select-all" ${allSelected ? 'checked' : ''}>
        Pilih semua (${details.length})
      </label>
      <div class="toolbar-right">
        <span class="muted small">${selectedCount} barang dipilih</span>
        <button class="link-btn" type="button" data-remove-selected ${selectedCount ? '' : 'disabled'}>Hapus terpilih</button>
      </div>
    </div>` + Array.from(groups.values()).map(group => shopHTML(group.shop, group.items)).join('');

    cartSummary.innerHTML = summaryHTML(details);

    const selectAll = $('#cart-select-all');
    if (selectAll) {
      const checks = $$('[data-item-check]', cartMain);
      const checked = checks.filter(input => input.checked).length;
      selectAll.indeterminate = checked > 0 && checked < checks.length;
    }
  }

  function cartItemByKey(key) {
    return getCart().find(item => keyOf(item) === key);
  }

  if (cartMain) {
    cartMain.addEventListener('change', event => {
      const cart = getCart();
      const itemCheck = event.target.closest('[data-item-check]');
      const shopCheck = event.target.closest('[data-shop-check]');
      const selectAll = event.target.id === 'cart-select-all';

      if (itemCheck) {
        const key = itemCheck.getAttribute('data-item-check');
        const item = cart.find(entry => keyOf(entry) === key);
        if (item) item.selected = itemCheck.checked;
      } else if (shopCheck) {
        const shopId = shopCheck.getAttribute('data-shop-check');
        cart.forEach(entry => {
          const product = D.findProduct(entry.id);
          if (product && product.shop === shopId) entry.selected = shopCheck.checked;
        });
      } else if (selectAll) {
        cart.forEach(entry => { entry.selected = event.target.checked; });
      } else {
        return;
      }
      saveCart(cart);
      render();
    });

    cartMain.addEventListener('click', event => {
      const remove = event.target.closest('[data-remove]');
      if (remove) {
        const key = remove.getAttribute('data-remove');
        const item = cartItemByKey(key);
        const product = item ? D.findProduct(item.id) : null;
        confirmDialog({
          title: 'Hapus produk',
          message: `Hapus <strong>${escapeHTML(product ? product.name : 'produk ini')}</strong> dari keranjang?`,
          okLabel: 'Ya, hapus',
          danger: true
        }).then(ok => {
          if (!ok) return;
          saveCart(getCart().filter(entry => keyOf(entry) !== key));
          toast('Produk dihapus dari keranjang.', 'info');
          render();
        });
        return;
      }

      const removeSelected = event.target.closest('[data-remove-selected]');
      if (removeSelected) {
        const selected = getCart().filter(isSelected);
        if (!selected.length) return;
        confirmDialog({
          title: 'Hapus produk terpilih',
          message: `Hapus ${selected.length} produk yang dipilih dari keranjang?`,
          okLabel: 'Ya, hapus',
          danger: true
        }).then(ok => {
          if (!ok) return;
          saveCart(getCart().filter(item => !isSelected(item)));
          toast('Produk terpilih dihapus.', 'info');
          render();
        });
        return;
      }

      const qtyBtn = event.target.closest('[data-qty]');
      if (qtyBtn) {
        const key = qtyBtn.getAttribute('data-key');
        const cart = getCart();
        const item = cart.find(entry => keyOf(entry) === key);
        if (!item) return;
        const product = D.findProduct(item.id);
        if (!product) return;
        const variant = product.variants.find(v => v.label === item.variant) || product.variants[0];
        const max = Math.min(10, Math.max(1, variant.stock || 1));
        if (qtyBtn.getAttribute('data-qty') === 'minus') item.qty = Math.max(1, item.qty - 1);
        else item.qty = Math.min(max, item.qty + 1);
        saveCart(cart);
        render();
      }
    });
  }

  if (cartSummary) {
    cartSummary.addEventListener('submit', event => {
      if (event.target.id !== 'voucher-form') return;
      event.preventDefault();
      const input = $('#voucher-input');
      if (!input) return;
      const subtotal = selectedDetails().reduce((sum, item) => sum + item.lineTotal, 0);
      const result = validateVoucher(input.value, subtotal);
      if (result.error) {
        voucherMessage = result.error;
        toast(result.error, 'error');
        render();
        return;
      }
      saveVoucher(result);
      voucherMessage = '';
      toast('Voucher ' + result.code + ' berhasil dipakai.', 'success');
      render();
    });

    cartSummary.addEventListener('click', event => {
      if (event.target.closest('[data-clear-voucher]')) {
        clearVoucher();
        voucherMessage = '';
        toast('Voucher dihapus.', 'info');
        render();
        return;
      }
      const checkout = event.target.closest('#checkout-btn');
      if (checkout) {
        if (!selectedDetails().length) {
          toast('Pilih minimal satu produk untuk checkout.', 'error');
          return;
        }
        if (!getUser()) {
          location.href = 'login.html?next=' + encodeURIComponent('checkout.html');
          return;
        }
        location.href = 'checkout.html';
      }
    });
  }

  document.addEventListener('npx:catalog-change', render);
  Promise.resolve(window.VSupa && window.VSupa.ready).then(render).catch(function () {});
  render();
})();
