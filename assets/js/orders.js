/* Orders page — riwayat, status, lacak paket, dan ulasan */
(function () {
  'use strict';

  const {
    $, $$, escapeHTML, rupiah, formatDate, getParam, productImage, icons,
    getOrders, saveOrders, getCart, saveCart, STATUS, confirmDialog, toast, openModal
  } = window.NPX;
  const D = window.NPXData;
  const root = $('#orders-root');
  if (!root || !D) return;

  const tabs = [
    { id: 'semua', label: 'Semua' },
    { id: 'belum_bayar', label: 'Belum Bayar' },
    { id: 'dikemas', label: 'Dikemas' },
    { id: 'dikirim', label: 'Dikirim' },
    { id: 'selesai', label: 'Selesai' },
    { id: 'dibatalkan', label: 'Dibatalkan' }
  ];

  let active = getParam('status', 'semua') || 'semua';
  if (!tabs.some(tab => tab.id === active)) active = 'semua';

  function findOrder(id) {
    return getOrders().find(order => order.id === id);
  }

  function orderItems(order) {
    return (order.items || []).map(item => {
      const product = D.findProduct(item.id);
      return product ? { ...item, product: product } : null;
    }).filter(Boolean);
  }

  function orderItemHTML(item) {
    return `<div class="order-item">
      <a class="ci-art" href="product.html?id=${encodeURIComponent(item.product.id)}" aria-label="${escapeHTML(item.product.name)}">
        <img src="${escapeHTML(productImage(item.product))}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'">
      </a>
      <div class="order-item-main">
        <strong>${escapeHTML(item.product.name)}</strong>
        <small>${escapeHTML(item.variant)} · ${item.qty}x</small>
      </div>
      <div class="order-item-price">${rupiah(item.price * item.qty)}</div>
    </div>`;
  }

  function orderActions(order) {
    const id = escapeHTML(order.id);
    let actions = `<button class="btn btn-ghost" type="button" data-detail="${id}">Rincian</button>`;
    if (order.status === 'belum_bayar') {
      actions += `<button class="btn btn-ghost" type="button" data-cancel="${id}">Batalkan</button>
        <button class="btn btn-primary" type="button" data-pay="${id}">Bayar Sekarang</button>`;
    } else if (order.status === 'dikemas') {
      actions += `<button class="btn btn-outline" type="button" data-chat-open="Penjual">${icons.chat} Chat Penjual</button>`;
    } else if (order.status === 'dikirim') {
      actions += `<button class="btn btn-outline" type="button" data-track="${id}">Lacak Paket</button>
        <button class="btn btn-primary" type="button" data-complete="${id}">Pesanan Diterima</button>`;
    } else if (order.status === 'selesai') {
      actions += `<button class="btn btn-outline" type="button" data-review="${id}">Nilai Produk</button>
        <button class="btn btn-primary" type="button" data-rebuy="${id}">Beli Lagi</button>`;
    } else if (order.status === 'dibatalkan') {
      actions += `<button class="btn btn-primary" type="button" data-rebuy="${id}">Beli Lagi</button>`;
    }
    return actions;
  }

  function orderCard(order) {
    const status = STATUS[order.status] || { label: order.status || 'Pesanan', tone: 'muted', step: 0 };
    const items = orderItems(order);
    const shops = [...new Set(items.map(item => item.product.shop))];
    const shop = shops.length === 1 ? D.findShop(shops[0]) : null;
    const shopName = shop ? shop.name : 'NPX E-Commerce';
    const badge = shop ? shop.badge : 'Official';

    return `<article class="card order-card">
      <div class="order-head">
        <span class="order-shop">${icons.bag} ${escapeHTML(shopName)} <span class="mall-badge">${escapeHTML(badge)}</span></span>
        <span class="order-date">${escapeHTML(order.id)} · ${formatDate(order.date)}</span>
        <span class="order-status order-status--${status.tone}"><i></i>${escapeHTML(status.label)}</span>
      </div>
      <div class="order-body">${items.map(orderItemHTML).join('')}</div>
      <div class="order-total"><span>Total ${items.length} produk</span><strong>${rupiah(order.total || 0)}</strong></div>
      <div class="order-foot">
        <span class="order-note">${icons.truck} ${escapeHTML(order.shipping || 'Pengiriman reguler')}${order.tracking ? ' · ' + escapeHTML(order.tracking) : ''}</span>
        ${orderActions(order)}
      </div>
    </article>`;
  }

  function tabsHTML(orders) {
    const counts = { semua: orders.length };
    orders.forEach(order => { counts[order.status] = (counts[order.status] || 0) + 1; });
    return `<div class="order-tabs" role="tablist" aria-label="Filter pesanan">
      ${tabs.map(tab => `<button class="order-tab${active === tab.id ? ' is-active' : ''}" type="button" role="tab" aria-selected="${active === tab.id}" data-tab="${tab.id}">
        ${tab.label}<span class="cnt">${counts[tab.id] || 0}</span>
      </button>`).join('')}
    </div>`;
  }

  function emptyHTML(hasOrders) {
    return `<div class="card empty-state">
      <div class="empty-art">📦</div>
      <h2>${hasOrders ? 'Tidak ada pesanan di tab ini' : 'Belum ada pesanan'}</h2>
      <p>${hasOrders ? 'Coba lihat tab lain untuk menemukan pesananmu.' : 'Setelah checkout, pesananmu akan muncul di sini lengkap dengan status pengiriman dan nomor resi.'}</p>
      ${hasOrders
        ? '<button class="btn btn-primary" type="button" data-tab="semua">Lihat Semua Pesanan</button>'
        : '<a class="btn btn-primary" href="products.html">Mulai Belanja</a>'}
    </div>`;
  }

  function render() {
    const orders = getOrders().slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const filtered = active === 'semua' ? orders : orders.filter(order => order.status === active);
    const count = $('#orders-count');
    if (count) count.textContent = '(' + orders.length + ' pesanan)';

    if (!orders.length) {
      root.innerHTML = emptyHTML(false);
      return;
    }

    root.innerHTML = tabsHTML(orders) + (filtered.length ? filtered.map(orderCard).join('') : emptyHTML(true));
  }

  function timelineHTML(order) {
    const status = STATUS[order.status] || { step: 0 };
    const step = status.step || 0;
    const steps = [
      { label: 'Pesanan dibuat', note: formatDate(order.date, true) },
      { label: 'Pembayaran', note: order.status === 'belum_bayar' ? 'Menunggu pembayaran' : order.status === 'dibatalkan' ? 'Pesanan dibatalkan' : 'Pembayaran diterima' },
      { label: 'Dikemas', note: step >= 2 ? 'Penjual menyiapkan pesanan' : 'Menunggu' },
      { label: 'Dikirim', note: order.tracking ? 'Resi ' + order.tracking : step >= 3 ? 'Dalam perjalanan' : 'Menunggu' },
      { label: 'Selesai', note: step >= 4 ? 'Pesanan diterima' : 'Menunggu' }
    ];
    return `<div class="timeline">
      ${steps.map((item, index) => {
        const done = step > 0 && index < step;
        const current = step > 0 && index === step;
        return `<div class="timeline-step${done ? ' is-done' : ''}${current ? ' is-current' : ''}">
          <span class="timeline-dot">${done ? '✓' : index + 1}</span>
          <div class="timeline-txt"><strong>${item.label}</strong><small>${escapeHTML(item.note)}</small></div>
        </div>`;
      }).join('')}
    </div>`;
  }

  function openDetail(id) {
    const order = findOrder(id);
    if (!order) return;
    const items = orderItems(order);
    const address = order.address || {};
    const status = STATUS[order.status] || { label: order.status || 'Pesanan' };
    const body = `
      <div class="modal-section">
        <div class="modal-kv"><span>Nomor pesanan</span><strong>${escapeHTML(order.id)}</strong></div>
        <div class="modal-kv"><span>Tanggal</span><strong>${formatDate(order.date, true)}</strong></div>
        <div class="modal-kv"><span>Status</span><strong>${escapeHTML(status.label)}</strong></div>
      </div>
      <div class="modal-section">
        <h3>Status pengiriman</h3>
        ${timelineHTML(order)}
      </div>
      <div class="modal-section">
        <h3>Produk</h3>
        ${items.map(item => `<div class="modal-kv"><span>${escapeHTML(item.product.name)} · ${escapeHTML(item.variant)} × ${item.qty}</span><strong>${rupiah(item.price * item.qty)}</strong></div>`).join('')}
        <div class="modal-kv"><span>Ongkir</span><strong>${order.shippingCost ? rupiah(order.shippingCost) : 'Gratis'}</strong></div>
        <div class="modal-kv"><span>Diskon</span><strong>${order.discount ? '-' + rupiah(order.discount) : rupiah(0)}</strong></div>
        <div class="modal-kv"><span>Total</span><strong>${rupiah(order.total || 0)}</strong></div>
      </div>
      <div class="modal-section">
        <h3>Pembayaran & pengiriman</h3>
        <div class="modal-kv"><span>Pembayaran</span><strong>${escapeHTML(order.payment || '—')}</strong></div>
        <div class="modal-kv"><span>Pengiriman</span><strong>${escapeHTML(order.shipping || '—')}</strong></div>
        ${order.tracking ? `<div class="tracking-no">${escapeHTML(order.tracking)}<span class="muted">${escapeHTML(order.courier || '')}</span></div>` : ''}
      </div>
      <div class="modal-section">
        <h3>Alamat pengiriman</h3>
        <p class="modal-text"><strong>${escapeHTML(address.name || '—')}</strong><br>${escapeHTML(address.phone || '')}<br>${escapeHTML(address.address || '')}<br>${escapeHTML([address.city, address.province, address.postal].filter(Boolean).join(', '))}</p>
      </div>
      ${order.note ? `<div class="modal-section"><h3>Catatan</h3><p class="modal-text">${escapeHTML(order.note)}</p></div>` : ''}`;

    const modal = openModal({
      title: 'Rincian Pesanan',
      size: 'lg',
      body: body,
      footer: '<button class="btn btn-ghost" type="button" data-modal-close>Tutup</button>'
    });
    modal.el.querySelector('[data-modal-close]').addEventListener('click', modal.close);
  }

  function openTracking(id) {
    const order = findOrder(id);
    if (!order) return;
    const body = `
      <div class="tracking-no">${escapeHTML(order.tracking || 'Nomor resi belum tersedia')}<span class="muted">${escapeHTML(order.courier || '')}</span></div>
      ${timelineHTML(order)}
      <p class="modal-text muted" style="margin-top:14px">Status pengiriman adalah simulasi demo dan tidak terhubung ke kurir sungguhan.</p>`;
    openModal({ title: 'Lacak Paket', body: body });
  }

  function openReview(id) {
    const order = findOrder(id);
    if (!order) return;
    let rating = 5;
    const stars = [1, 2, 3, 4, 5].map(value =>
      `<button type="button" class="${value <= rating ? 'is-on' : ''}" data-star="${value}" aria-label="${value} bintang">${icons.star}</button>`
    ).join('');
    const modal = openModal({
      title: 'Nilai Produk',
      body: `<form class="review-form" id="order-review-form">
        <div>
          <div class="pdp-label">Beri rating</div>
          <div class="review-stars-input" id="review-stars">${stars}</div>
        </div>
        <div class="field">
          <label for="review-text">Ulasan</label>
          <textarea id="review-text" placeholder="Ceritakan pengalamanmu berbelanja di NPX..."></textarea>
        </div>
        <p class="modal-text muted" style="font-size:10.5px">Ulasan akan membantu pembeli lain menemukan produk yang tepat.</p>
      </form>`,
      footer: '<button class="btn btn-ghost" type="button" data-cancel>Batal</button><button class="btn btn-primary" type="button" data-submit>Kirim Ulasan</button>'
    });

    const starsBox = modal.el.querySelector('#review-stars');
    starsBox.addEventListener('click', event => {
      const btn = event.target.closest('[data-star]');
      if (!btn) return;
      rating = Number(btn.getAttribute('data-star'));
      $$('[data-star]', starsBox).forEach(star => star.classList.toggle('is-on', Number(star.getAttribute('data-star')) <= rating));
    });
    modal.el.querySelector('[data-cancel]').addEventListener('click', modal.close);
    modal.el.querySelector('[data-submit]').addEventListener('click', () => {
      const text = modal.el.querySelector('#review-text').value.trim();
      if (!text) {
        toast('Tulis ulasan singkat terlebih dahulu.', 'error');
        modal.el.querySelector('#review-text').focus();
        return;
      }
      modal.close();
      toast('Terima kasih! Ulasan ' + rating + ' bintangmu sudah dikirim.', 'success');
    });
  }

  function rebuy(id) {
    const order = findOrder(id);
    if (!order) return;
    const cart = getCart();
    orderItems(order).forEach(item => {
      const variant = item.product.variants.find(v => v.label === item.variant) || item.product.variants[0];
      const max = Math.min(10, Math.max(1, variant.stock || 10));
      const found = cart.find(entry => entry.id === item.product.id && entry.variant === variant.label);
      if (found) found.qty = Math.min(max, found.qty + item.qty);
      else cart.push({ id: item.product.id, variant: variant.label, qty: Math.min(item.qty, max), selected: true });
    });
    saveCart(cart);
    toast('Produk dari pesanan ditambahkan ke keranjang.', 'success');
    setTimeout(() => { location.href = 'cart.html'; }, 550);
  }

  root.addEventListener('click', event => {
    const tab = event.target.closest('[data-tab]');
    if (tab) {
      active = tab.getAttribute('data-tab');
      history.replaceState(null, '', 'orders.html' + (active === 'semua' ? '' : '?status=' + encodeURIComponent(active)));
      render();
      return;
    }

    const pay = event.target.closest('[data-pay]');
    if (pay) {
      location.href = 'success.html?order=' + encodeURIComponent(pay.getAttribute('data-pay'));
      return;
    }

    const cancel = event.target.closest('[data-cancel]');
    if (cancel) {
      const id = cancel.getAttribute('data-cancel');
      confirmDialog({
        title: 'Batalkan pesanan',
        message: 'Yakin ingin membatalkan pesanan ini? Tindakan ini tidak bisa dibatalkan.',
        okLabel: 'Ya, batalkan',
        danger: true
      }).then(ok => {
        if (!ok) return;
        const orders = getOrders();
        const order = orders.find(item => item.id === id);
        if (!order) return;
        order.status = 'dibatalkan';
        saveOrders(orders);
        toast('Pesanan dibatalkan.', 'info');
        render();
      });
      return;
    }

    const complete = event.target.closest('[data-complete]');
    if (complete) {
      const id = complete.getAttribute('data-complete');
      confirmDialog({
        title: 'Pesanan diterima',
        message: 'Konfirmasi bahwa paket sudah kamu terima dengan baik.',
        okLabel: 'Ya, sudah diterima'
      }).then(ok => {
        if (!ok) return;
        const orders = getOrders();
        const order = orders.find(item => item.id === id);
        if (!order) return;
        order.status = 'selesai';
        saveOrders(orders);
        toast('Terima kasih! Pesanan ditandai selesai.', 'success');
        render();
      });
      return;
    }

    const detail = event.target.closest('[data-detail]');
    if (detail) { openDetail(detail.getAttribute('data-detail')); return; }

    const track = event.target.closest('[data-track]');
    if (track) { openTracking(track.getAttribute('data-track')); return; }

    const review = event.target.closest('[data-review]');
    if (review) { openReview(review.getAttribute('data-review')); return; }

    const again = event.target.closest('[data-rebuy]');
    if (again) { rebuy(again.getAttribute('data-rebuy')); }
  });

  render();
})();
