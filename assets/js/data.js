/* ============================================================
   NPX E-Commerce, Katalog data
   Katalog sengaja KOSONG. Produk hanya masuk lewat dashboard penjual
   dan disimpan di Supabase (lihat vantage-supabase.js).
   ============================================================ */
(function () {
  'use strict';

  /* Toko berasal dari seller_profiles di Supabase, bukan data statis. */
  const shops = [];

  const categories = [
    { id: 'buket', label: 'Buket Snack', icon: '🍬', tint: 'rose' },
    { id: 'jajan', label: 'Jajan & Cokelat', icon: '🍫', tint: 'amber' },
    { id: 'oli', label: 'Oli & Cairan', icon: '🛢️', tint: 'amber' },
    { id: 'sparepart', label: 'Sparepart', icon: '⚙️', tint: 'steel' },
    { id: 'aksesoris', label: 'Helm & Aksesoris', icon: '🪖', tint: 'blue' },
    { id: 'jasa', label: 'Jasa Bengkel', icon: '🔧', tint: 'green' }
  ];

  /* Kosong: tidak ada produk, rating, "terjual", atau ulasan contoh. */
  const products = [];
  const flashProducts = [];
  const reviewPool = { snack: [], auto: [] };

  function findProduct(id) {
    return products.find(p => p.id === id) || null;
  }

  function findShop(id) {
    return shops.find(s => s.id === id) || null;
  }

  function shopProducts(shopId) {
    return products.filter(p => p.shop === shopId);
  }

  /* Belum ada ulasan sampai pembeli sungguhan memberi rating. */
  function generateReviews() {
    return [];
  }

  window.NPXData = {
    shops,
    products,
    categories,
    flashProducts,
    findProduct,
    findShop,
    shopProducts,
    generateReviews,
    reviewPool
  };
})();
