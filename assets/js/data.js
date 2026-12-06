/* ============================================================
   NPX E-Commerce, Katalog data
   Katalog sengaja KOSONG. Produk hanya masuk lewat dashboard penjual
   dan disimpan di Supabase (lihat vantage-supabase.js).
   ============================================================ */
(function () {
  'use strict';

  const shops = [
    {
      id: 'bloom',
      image: 'assets/img/snack/buket-biru.jpg',
      name: 'Roku Star',
      tagline: 'Buket snack & jajan studio',
      location: 'Medan',
      rating: 0,
      ratingCount: 0,
      followers: '0',
      response: '< 5 menit',
      since: 2019,
      badge: 'Mall',
      description: 'Roku Star merangkai buket snack dan hampers jajanan pilihan. Melayani buket custom, box snack, hingga paket hadiah untuk momen spesialmu.',
      vouchers: []
    },
    {
      id: 'bengkel',
      image: 'assets/img/shops/bengkel.jpg',
      name: 'Bengkel Mamak',
      tagline: 'Oli & sparepart original',
      location: 'Medan',
      rating: 0,
      ratingCount: 0,
      followers: '0',
      response: '< 10 menit',
      since: 2016,
      badge: 'Star+',
      description: 'Bengkel Mamak menyediakan oli, sparepart, dan aksesoris original untuk motor dan mobil. Semua produk dicek sebelum dikirim.',
      vouchers: []
    }
  ];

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
