/* Halaman pembayaran: baca pesanan, tampilkan instruksi, minta keputusan,
   lalu berhenti. Tidak ada simulasi pengiriman setelah pembayaran. */
(function () {
  'use strict';

  const {
    $, escapeHTML, rupiah, formatDate, getParam, qrSvg, icons,
    PAYMENTS, getOrders, saveOrders, confirmDialog, toast
  } = window.NPX;
  const D = window.NPXData;
  const root = $('#payment-page');
  if (!root) return;

  const orderId = getParam('order', '');
  const order = getOrders().find(item => item.id === orderId);

  if (!order) {
    root.innerHTML = `<div class="card empty-state success-page">
      <div class="empty-art">🧾</div>
      <h2>Pembayaran tidak ditemukan</h2>
      <p>Tautan pesanan tidak valid, atau pesanan sudah tidak tersedia di perangkat ini. Cek riwayat pesanan untuk melihat yang masih aktif.</p>
      <div class="success-actions">
        <a class="btn btn-primary" href="orders.html">Lihat Pesanan Saya</a>
        <a class="btn btn-outline" href="products.html">Belanja Lagi</a>
      </div>
    </div>`;
    document.title = 'Pembayaran tidak ditemukan, NPX E-Commerce';
    return;
  }

  const paymentId = order.paymentId || '';
  const payment = order.payment || 'Pembayaran';
  const method = PAYMENTS.find(item => item.id === paymentId) || { icon: '💳', note: '' };
  const items = (order.items || []).map(item => {
    const product = D.findProduct(item.id);
    return product ? { ...item, product: product } : null;
  }).filter(Boolean);
  const decided = order.status === 'dibayar' || order.status === 'dibatalkan';

  document.title = 'Pembayaran ' + order.id + ', NPX E-Commerce';

  function deadline() {
    const date = new Date(order.date);
    if (isNaN(date.getTime())) return '24 jam setelah pesanan dibuat';
    return formatDate(new Date(date.getTime() + 24 * 60 * 60 * 1000), true);
  }

  function instruction() {
    if (paymentId === 'va') {
      return `<p class="pay-step">Transfer ke Virtual Account BCA di bawah ini.</p>
        <div class="pay-slip">
          <span class="pay-slip-label">Nomor Virtual Account</span>
          <div class="pay-slip-code">${escapeHTML(order.vaNumber || '8808 0000 0000 0000')}<button type="button" data-copy-va aria-label="Salin nomor Virtual Account">Salin</button></div>
        </div>
        <p class="pay-fine">a.n. NPX E-Commerce. Bayar sebelum ${escapeHTML(deadline())}.</p>`;
    }
    if (paymentId === 'qris') {
      return `<p class="pay-step">Pindai kode dengan e-wallet atau m-banking.</p>
        <div class="pay-qr">${qrSvg(order.qrToken || order.id)}</div>
        <p class="pay-fine">Kode berlaku untuk semua e-wallet dan m-banking. Selesaikan sebelum ${escapeHTML(deadline())}.</p>`;
    }
    return `<p class="pay-step">Siapkan uang tunai <strong>${rupiah(order.total || 0)}</strong> dan bayar kepada kurir saat paket tiba.</p>
      <p class="pay-fine">Tekan konfirmasi setelah pembayaran tunai diterima.</p>`;
  }

  function decisionBand() {
    return `<div class="pay-decision">
      <p class="pay-prompt">Sudah menyelesaikan pembayaran?</p>
      <div class="pay-decision-row">
        <button class="btn btn-primary" type="button" data-pay-confirm>Konfirmasi pembayaran</button>
        <button class="btn btn-danger" type="button" data-pay-cancel>Batalkan pesanan</button>
      </div>
      <p class="pay-fine">Konfirmasi menandai pesanan dibayar. Pembatalan menghentikan pesanan ini. Alur berakhir di sini.</p>
    </div>`;
  }

  function finalBand() {
    const paid = order.status === 'dibayar';
    return `<div class="pay-final">
      <div class="pay-stamp">${paid ? 'LUNAS' : 'BATAL'}</div>
      <p>${paid
        ? 'Pembayaran dikonfirmasi. Pesanan selesai pada tahap pembayaran.'
        : 'Pesanan dibatalkan. Tidak ada pembayaran yang diproses.'}</p>
      <div class="success-actions">
        <a class="btn btn-primary" href="orders.html">Lihat Pesanan Saya</a>
        <a class="btn btn-outline" href="products.html">Belanja Lagi</a>
      </div>
    </div>`;
  }

  function render() {
    root.innerHTML = `<div class="pay-page">
      <article class="pay-ticket${decided ? ' is-stamped' : ''}${order.status === 'dibatalkan' ? ' is-cancelled' : ''}" id="pay-ticket">
        <div class="pay-ticket-head">
          <div><h1>Pembayaran</h1><p>Selesaikan pesanan ${escapeHTML(order.id)}.</p></div>
          <span class="pay-ticket-id">${escapeHTML(order.id)}</span>
        </div>
        <div class="pay-ticket-total"><span>Total bayar</span><strong>${rupiah(order.total || 0)}</strong></div>
        <div class="pay-instruction">
          <div class="pay-method">
            <span class="pay-method-icon" aria-hidden="true">${escapeHTML(method.icon)}</span>
            <div><strong>${escapeHTML(payment)}</strong><small>${escapeHTML(method.note || order.shipping || '')}</small></div>
          </div>
          ${instruction()}
        </div>
        <div class="pay-items">
          <span class="pay-items-label">Isi pesanan</span>
          ${items.length ? items.map(item => `
            <div class="pay-item"><span>${escapeHTML(item.product.name)} · ${item.qty}x</span><strong>${rupiah(item.price * item.qty)}</strong></div>`).join('')
            : '<p class="pay-fine">Rincian produk tidak tersedia di perangkat ini.</p>'}
        </div>
        ${decided ? finalBand() : decisionBand()}
      </article>
      <p class="pay-fine pay-page-note">${icons.shield} Semua transaksi di situs ini adalah simulasi. Tidak ada uang yang benar-benar dipindahkan.</p>
    </div>`;
    wire();
  }

  function setStatus(status) {
    const orders = getOrders();
    const found = orders.find(item => item.id === order.id);
    if (!found) return;
    found.status = status;
    saveOrders(orders);
    order.status = status;
    render();
    toast(status === 'dibayar' ? 'Pembayaran dikonfirmasi.' : 'Pesanan dibatalkan.', status === 'dibayar' ? 'success' : 'info');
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

  function wire() {
    const copyVa = $('[data-copy-va]');
    if (copyVa) copyVa.addEventListener('click', () => copyText(order.vaNumber, 'Nomor Virtual Account disalin.'));

    const confirmBtn = $('[data-pay-confirm]');
    if (confirmBtn) confirmBtn.addEventListener('click', () => setStatus('dibayar'));

    const cancelBtn = $('[data-pay-cancel]');
    if (cancelBtn) cancelBtn.addEventListener('click', async () => {
      const ok = await confirmDialog({
        title: 'Batalkan pesanan',
        message: 'Pesanan ' + escapeHTML(order.id) + ' akan dibatalkan. Kamu tidak perlu melakukan pembayaran.',
        okLabel: 'Ya, batalkan',
        danger: true
      });
      if (ok) setStatus('dibatalkan');
    });
  }

  render();
})();
