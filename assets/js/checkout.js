/* Checkout page, alamat, pengiriman, pembayaran, dan pembuatan pesanan */
(function () {
  'use strict';

  const {
    $, $$, escapeHTML, rupiah, productImage, icons,
    getUser, getCart, saveCart, cartDetails, getAddress, saveAddress,
    getVoucher, clearVoucher, validateVoucher, newOrderId, getOrders, saveOrders,
    SHIPPING, PAYMENTS, toast
  } = window.NPX;

  const root = $('#checkout-root');
  if (!root) return;

  if (!getUser()) {
    root.innerHTML = `<div class="card empty-state checkout-empty">
      <div class="empty-art">🔐</div>
      <h2>Masuk dulu untuk checkout</h2>
      <p>Demo: email apa pun, kata sandi minimal 6 karakter.</p>
      <div class="success-actions">
        <a class="btn btn-primary" href="login.html?next=${encodeURIComponent('checkout.html')}">Masuk ke Akun</a>
        <a class="btn btn-outline" href="cart.html">Kembali ke Keranjang</a>
      </div>
    </div>`;
    return;
  }

  const details = cartDetails().filter(item => item.selected !== false);
  if (!details.length) {
    root.innerHTML = `<div class="card empty-state checkout-empty">
      <div class="empty-art">🛒</div>
      <h2>Belum ada produk yang dipilih</h2>
      <p>Pilih minimal satu produk di keranjang, lalu lanjutkan ke checkout.</p>
      <a class="btn btn-primary" href="cart.html">Buka Keranjang</a>
    </div>`;
    return;
  }

  const form = $('#address-form');
  const summary = $('#checkout-summary');
  const shipBox = $('#ship-options');
  const payBox = $('#pay-options');
  const noteInput = $('#order-note');

  const subtotal = details.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = details.reduce((sum, item) => sum + item.qty, 0);
  const stored = getVoucher();
  let voucher = null;

  if (stored && stored.code) {
    const result = validateVoucher(stored.code, subtotal);
    if (result.error) clearVoucher();
    else voucher = result;
  }

  let shippingId = SHIPPING[0].id;
  let paymentId = PAYMENTS[0].id;
  let placing = false;

  const address = getAddress();
  setValue('#co-name', address.name);
  setValue('#co-phone', address.phone);
  setValue('#co-address', address.address);
  setValue('#co-city', address.city);
  setValue('#co-province', address.province);
  setValue('#co-postal', address.postal);
  setValue('#co-label', address.label || 'Rumah');

  function setValue(selector, value) {
    const input = $(selector);
    if (input) input.value = value || '';
  }

  function currentShipping() {
    return SHIPPING.find(item => item.id === shippingId) || SHIPPING[0];
  }

  function currentPayment() {
    return PAYMENTS.find(item => item.id === paymentId) || PAYMENTS[0];
  }

  function shippingCost() {
    return voucher && voucher.freeShipping ? 0 : currentShipping().price;
  }

  function discount() {
    return voucher ? voucher.discount : 0;
  }

  function total() {
    return Math.max(0, subtotal + shippingCost() - discount());
  }

  function renderShipping() {
    if (!shipBox) return;
    const free = Boolean(voucher && voucher.freeShipping);
    shipBox.innerHTML = SHIPPING.map(option => `
      <label class="ship-option${option.id === shippingId ? ' is-active' : ''}">
        <input type="radio" name="shipping" value="${option.id}" ${option.id === shippingId ? 'checked' : ''}>
        <span><strong>${escapeHTML(option.label)}</strong><small>${escapeHTML(option.note)}</small></span>
        <span class="ship-price${free ? ' free' : ''}">${free ? 'Gratis' : rupiah(option.price)}</span>
      </label>`).join('');
  }

  function renderPayments() {
    if (!payBox) return;
    payBox.innerHTML = PAYMENTS.map(option => `
      <label class="pay-option${option.id === paymentId ? ' is-active' : ''}">
        <input type="radio" name="payment" value="${option.id}" ${option.id === paymentId ? 'checked' : ''}>
        <span class="pay-icon">${option.icon}</span>
        <span><strong>${escapeHTML(option.label)}</strong><small>${escapeHTML(option.note)}</small></span>
      </label>`).join('');
  }

  function paymentNote() {
    const payment = currentPayment();
    if (payment.id === 'va') return 'Nomor Virtual Account BCA akan muncul di halaman berikutnya. Selesaikan pembayaran dalam 24 jam.';
    if (payment.id === 'qris') return 'Kode QRIS akan ditampilkan setelah pesanan dibuat. Scan dengan aplikasi e-wallet atau m-banking.';
    return 'Pesanan COD akan dikonfirmasi penjual. Siapkan uang tunai saat paket tiba.';
  }

  function renderSummary() {
    if (!summary) return;
    const ship = currentShipping();
    const payment = currentPayment();
    const shipCost = shippingCost();
    const disc = discount();
    const shopNames = [...new Set(details.map(item => item.shop ? item.shop.name : 'NPX Store'))].join(', ');

    summary.innerHTML = `<div class="receipt">
      <div class="receipt-head">
        <h2>Ringkasan pesanan</h2>
        <div class="receipt-shop">${icons.bag}<span>Dari ${escapeHTML(shopNames)}</span></div>
      </div>
      <div class="receipt-items">
        ${details.map(item => `
          <div class="receipt-item">
            <span class="ci-art"><img src="${escapeHTML(productImage(item.product))}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'"></span>
            <span class="receipt-item-main">
              <span class="receipt-item-name">${escapeHTML(item.product.name)}</span>
              <span class="receipt-item-meta">${escapeHTML(item.variant)} · ${item.qty}x</span>
            </span>
            <span class="receipt-item-price">${rupiah(item.lineTotal)}</span>
          </div>`).join('')}
      </div>
      <div class="receipt-totals">
        <div class="receipt-line"><span>Subtotal (${itemCount} barang)</span><strong>${rupiah(subtotal)}</strong></div>
        <div class="receipt-line"><span>Ongkir · ${escapeHTML(ship.label)}</span><strong>${shipCost ? rupiah(shipCost) : 'Gratis'}</strong></div>
        ${voucher ? `<div class="receipt-line is-discount"><span>Diskon ${escapeHTML(voucher.code)}</span><strong>−${rupiah(disc)}</strong></div>` : ''}
        <div class="receipt-total"><span>Total bayar</span><strong>${rupiah(total())}</strong></div>
      </div>
      <div class="receipt-foot">
        <div class="receipt-pay">
          <span class="receipt-pay-label">${escapeHTML(payment.label)}</span>
          <p>${escapeHTML(paymentNote())}</p>
        </div>
        <button class="btn btn-primary btn-block" type="button" id="place-order" ${placing ? 'disabled' : ''}>${placing ? 'Memproses…' : 'Lanjut ke Pembayaran'}</button>
        <p class="receipt-fine">${icons.shield} Data pesanan disimpan di perangkat ini (demo).</p>
      </div>
    </div>`;
  }

  function fieldOf(name) {
    return form ? $('[data-field="' + name + '"]', form) : null;
  }

  function clearFieldError(field) {
    if (!field) return;
    field.classList.remove('has-error');
    const input = $('input, textarea, select', field);
    if (input) input.removeAttribute('aria-invalid');
  }

  function setFieldError(name, message) {
    const field = fieldOf(name);
    if (!field) return;
    field.classList.add('has-error');
    const error = $('.field-error', field);
    if (error && message) error.textContent = message;
    const input = $('input, textarea, select', field);
    if (input) input.setAttribute('aria-invalid', 'true');
  }

  const rules = {
    name: { test: value => value.trim().length >= 2, message: 'Masukkan nama penerima minimal 2 karakter.' },
    phone: { test: value => value.replace(/\D/g, '').length >= 8, message: 'Masukkan nomor HP yang valid, minimal 8 digit.' },
    address: { test: value => value.trim().length >= 10, message: 'Alamat minimal 10 karakter agar kurir mudah menemukan.' },
    city: { test: value => value.trim().length >= 2, message: 'Masukkan kota atau kabupaten.' },
    province: { test: value => value.trim().length >= 2, message: 'Masukkan provinsi.' },
    postal: { test: value => /^\d{5}$/.test(value.trim()), message: 'Kode pos harus 5 digit angka.' }
  };

  function validateAddress() {
    let firstInvalid = null;
    Object.keys(rules).forEach(name => {
      const field = fieldOf(name);
      if (!field) return;
      clearFieldError(field);
      const input = $('input, textarea, select', field);
      const value = input ? input.value : '';
      if (!rules[name].test(value)) {
        setFieldError(name, rules[name].message);
        if (!firstInvalid) firstInvalid = input;
      }
    });
    if (firstInvalid) {
      firstInvalid.focus();
      toast('Lengkapi alamat pengiriman terlebih dahulu.', 'error');
      return false;
    }
    return true;
  }

  function readAddress() {
    const value = selector => {
      const input = $(selector);
      return input ? input.value.trim() : '';
    };
    return {
      name: value('#co-name'),
      phone: value('#co-phone'),
      address: value('#co-address'),
      city: value('#co-city'),
      province: value('#co-province'),
      postal: value('#co-postal'),
      label: value('#co-label') || 'Rumah'
    };
  }

  function digitsFrom(seed, length) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
    let out = '';
    let value = Math.abs(hash) || 1;
    while (out.length < length) {
      value = (value * 1103515245 + 12345) >>> 0;
      out += String(value % 10);
    }
    return out.slice(0, length);
  }

  function generateVA(id) {
    const digits = digitsFrom(id + Date.now(), 12);
    return '8808 ' + digits.slice(0, 4) + ' ' + digits.slice(4, 8) + ' ' + digits.slice(8, 12);
  }

  function placeOrder() {
    if (placing) return;
    if (!validateAddress()) return;

    const ship = currentShipping();
    const payment = currentPayment();
    const courier = ship.id === 'instant' ? 'GoSend' : ship.id === 'next' ? 'J&T Express' : 'JNE';
    const orderId = newOrderId();
    const addr = readAddress();
    const order = {
      id: orderId,
      date: new Date().toISOString(),
      status: payment.id === 'cod' ? 'dikemas' : 'belum_bayar',
      payment: payment.label,
      paymentId: payment.id,
      shipping: ship.label + ' (' + courier + ')',
      shippingId: ship.id,
      subtotal: subtotal,
      discount: discount(),
      shippingCost: shippingCost(),
      total: total(),
      items: details.map(item => ({
        id: item.id,
        variant: item.variant,
        qty: item.qty,
        price: item.variantData.price
      })),
      address: addr,
      note: noteInput ? noteInput.value.trim() : '',
      courier: courier,
      tracking: '',
      vaNumber: payment.id === 'va' ? generateVA(orderId) : '',
      qrToken: payment.id === 'qris' ? 'NPX-QRIS-' + orderId : ''
    };

    saveAddress(addr);
    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);

    const keys = new Set(details.map(item => item.id + '::' + item.variant));
    saveCart(getCart().filter(item => !keys.has(item.id + '::' + item.variant)));
    clearVoucher();

    placing = true;
    renderSummary();
    location.href = 'payment.html?order=' + encodeURIComponent(orderId);
  }

  renderShipping();
  renderPayments();
  renderSummary();

  if (shipBox) {
    shipBox.addEventListener('change', event => {
      const radio = event.target.closest('input[name="shipping"]');
      if (!radio) return;
      shippingId = radio.value;
      $$('.ship-option', shipBox).forEach(option => option.classList.toggle('is-active', Boolean($('input:checked', option))));
      renderSummary();
    });
  }

  if (payBox) {
    payBox.addEventListener('change', event => {
      const radio = event.target.closest('input[name="payment"]');
      if (!radio) return;
      paymentId = radio.value;
      $$('.pay-option', payBox).forEach(option => option.classList.toggle('is-active', Boolean($('input:checked', option))));
      renderSummary();
    });
  }

  if (summary) {
    summary.addEventListener('click', event => {
      if (event.target.closest('#place-order')) placeOrder();
    });
  }

  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      placeOrder();
    });
    form.addEventListener('input', event => {
      const field = event.target.closest('.field');
      clearFieldError(field);
    });
    form.addEventListener('change', event => {
      const field = event.target.closest('.field');
      clearFieldError(field);
    });
  }
})();
