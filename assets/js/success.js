/* Order success page, ringkasan pembayaran dan pengiriman */
(function () {
  'use strict';

  const {
    $, escapeHTML, rupiah, formatDate, getParam, productImage, icons, qrSvg,
    getOrders, toast
  } = window.NPX;
  const D = window.NPXData;
  const root = $('#success-page');
  if (!root) return;

  const orderId = getParam('order', '');
  const order = getOrders().find(item => item.id === orderId);

  if (!order) {
    root.innerHTML = `<div class="card empty-state success-page">
      <div class="empty-art">📦</div>
      <h2>Pesanan tidak ditemukan</h2>
      <p>Tautan pesanan tidak valid atau pesanan sudah tidak tersedia. Buka halaman pesanan untuk melihat riwayatmu.</p>
      <a class="btn btn-primary" href="orders.html">Lihat Pesanan Saya</a>
    </div>`;
    document.title = 'Pesanan tidak ditemukan, NPX E-Commerce';
    return;
  }

  const address = order.address || {};
  const payment = order.payment || 'Pembayaran';
  const paymentId = order.paymentId || '';
  const items = (order.items || []).map(item => {
    const product = D.findProduct(item.id);
    if (!product) return null;
    return { ...item, product: product };
  }).filter(Boolean);

  document.title = 'Pesanan ' + order.id + ', NPX E-Commerce';
  root.innerHTML = `<div class="success-card" id="success-card">
    <div class="success-check">${icons.check}</div>
    <h1>Pesanan berhasil dibuat!</h1>
    <p class="success-lead">Terima kasih, <strong>${escapeHTML(address.name || 'Kak')}</strong>. Pesananmu sudah kami terima dan akan segera diproses oleh penjual.</p>
    <div class="success-order-id">
      <span>${escapeHTML(order.id)}</span>
      <button type="button" data-copy-order aria-label="Salin nomor pesanan">⧉</button>
    </div>

    <div class="success-grid">
      <div class="success-box">
        <h3>Metode pembayaran</h3>
        ${paymentBox(order, payment, paymentId)}
      </div>
      <div class="success-box">
        <h3>Alamat pengiriman</h3>
        <p><strong>${escapeHTML(address.name || ' ')}</strong><br>
          ${escapeHTML(address.phone || '')}<br>
          ${escapeHTML(address.address || '')}<br>
          ${escapeHTML([address.city, address.province, address.postal].filter(Boolean).join(', '))}</p>
      </div>
    </div>

    <div class="success-items">
      <h3>Produk yang dipesan</h3>
      <div class="receipt">
        <div class="receipt-items">
          ${items.map(item => `
            <div class="receipt-item">
              <span class="ci-art"><img src="${escapeHTML(productImage(item.product))}" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='assets/img/placeholder.jpg'"></span>
              <span class="receipt-item-main">
                <span class="receipt-item-name">${escapeHTML(item.product.name)}</span>
                <span class="receipt-item-meta">${escapeHTML(item.variant)} · ${item.qty}x</span>
              </span>
              <span class="receipt-item-price">${rupiah(item.price * item.qty)}</span>
            </div>`).join('')}
        </div>
        <div class="receipt-totals">
          <div class="receipt-line"><span>Subtotal</span><strong>${rupiah(order.subtotal || 0)}</strong></div>
          <div class="receipt-line"><span>Ongkir</span><strong>${order.shippingCost ? rupiah(order.shippingCost) : 'Gratis'}</strong></div>
          ${order.discount ? `<div class="receipt-line is-discount"><span>Diskon</span><strong>−${rupiah(order.discount)}</strong></div>` : ''}
          <div class="receipt-total"><span>Total bayar</span><strong>${rupiah(order.total || 0)}</strong></div>
        </div>
      </div>
    </div>

    <div class="success-actions">
      <a class="btn btn-primary" href="orders.html">Lihat Pesanan Saya</a>
      <a class="btn btn-outline" href="products.html">Belanja Lagi</a>
    </div>
    <p class="success-foot">Dibuat ${formatDate(order.date, true)}, ${escapeHTML(order.shipping || 'Pengiriman reguler')}. Semua transaksi di situs ini adalah simulasi.</p>
  </div>`;

  const copyOrder = $('[data-copy-order]');
  if (copyOrder) copyOrder.addEventListener('click', () => copyText(order.id, 'Nomor pesanan disalin.'));

  const copyVa = $('[data-copy-va]');
  if (copyVa) copyVa.addEventListener('click', () => copyText(order.vaNumber, 'Nomor Virtual Account disalin.'));

  addConfetti();

  function paymentBox(order, payment, paymentId) {
    if (paymentId === 'va') {
      return `<p><strong>${escapeHTML(payment)}</strong></p>
        <p class="success-hint">Nomor Virtual Account</p>
        <div class="success-va">${escapeHTML(order.vaNumber || '8808 0000 0000 0000')}<button type="button" data-copy-va aria-label="Salin nomor VA">⧉</button></div>
        <p class="success-hint">a.n. NPX E-Commerce, bayar sebelum 24 jam.</p>`;
    }
    if (paymentId === 'qris') {
      return `<p><strong>${escapeHTML(payment)}</strong></p>
        <p class="success-hint">Pindai kode di bawah ini</p>
        <div class="success-qr">${qrSvg(order.qrToken || order.id)}</div>
        <p class="success-hint">Berlaku untuk semua e-wallet dan m-banking.</p>`;
    }
    return `<p><strong>${escapeHTML(payment)}</strong></p>
      <p>Siapkan uang tunai <strong>${rupiah(order.total || 0)}</strong> saat paket tiba. Kurir akan menghubungi nomor penerima.</p>
      <p class="success-hint">Pesanan akan dikonfirmasi penjual terlebih dahulu.</p>`;
  }

  function addConfetti() {
    const card = $('#success-card');
    if (!card) return;
    const colors = ['#ee4d2d', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#8b5cf6'];
    for (let i = 0; i < 20; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = (5 + Math.random() * 90) + '%';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.7) + 's';
      piece.style.animationDuration = (2.2 + Math.random() * 1.4) + 's';
      piece.style.transform = 'rotate(' + Math.random() * 180 + 'deg)';
      card.appendChild(piece);
    }
  }

  function copyText(text, message) {
    const done = () => toast(message, 'success');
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
      catch (e) { toast('Gagal menyalin. Salin manual: ' + text, 'error'); }
      input.remove();
    }
  }
})();
