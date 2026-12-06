/* Wishlist page, produk favorit dari localStorage */
(function () {
  'use strict';

  const { $, escapeHTML, productCard, getWishlist } = window.NPX;
  const D = window.NPXData;
  const root = $('#wishlist-root');
  if (!root || !D) return;

  const reco = $('#wishlist-reco');
  const recoGrid = $('#wishlist-reco-grid');

  function render() {
    const ids = getWishlist();
    const products = ids.map(id => D.findProduct(id)).filter(Boolean);
    const count = $('#wishlist-count');
    if (count) count.textContent = '(' + products.length + ' produk)';
    document.title = 'Wishlist' + (products.length ? ' (' + products.length + ')' : '') + ', NPX E-Commerce';

    if (!products.length) {
      root.innerHTML = `<div class="card empty-state">
        <div class="empty-art">💗</div>
        <h2>Wishlist kosong</h2>
        <p>Tekan ikon hati pada produk.</p>
        <a class="btn btn-primary" href="products.html">Jelajahi Produk</a>
      </div>`;
    } else {
      root.innerHTML = `<div class="product-grid">${products.map(productCard).join('')}</div>`;
    }

    renderReco(products);
  }

  function renderReco(wishlistProducts) {
    if (!reco || !recoGrid) return;
    const inWishlist = new Set(wishlistProducts.map(product => product.id));
    const picks = [...D.products]
      .filter(product => !inWishlist.has(product.id))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 6);
    reco.hidden = picks.length === 0;
    recoGrid.innerHTML = picks.map(productCard).join('');
  }

  document.addEventListener('npx:wishlist-change', render);
  document.addEventListener('npx:catalog-change', render);
  Promise.resolve(window.VSupa && window.VSupa.ready).then(render).catch(function () {});
  render();
})();
