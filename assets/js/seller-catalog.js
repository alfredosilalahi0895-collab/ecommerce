/* ============================================================
   NPX E-Commerce — adapter katalog penjual.

   Sumber kebenaran adalah Supabase (shop_products). localStorage tidak
   dipakai lagi supaya produk yang ditambahkan penjual tampil di akun
   pembeli, bukan hanya di browser penjual.
   ============================================================ */
(function () {
  'use strict';

  function all() {
    var D = window.NPXData;
    if (!D || !Array.isArray(D.products)) return [];
    return D.products.filter(function (p) { return p && p.source === 'supabase'; });
  }

  function get(id) {
    return all().find(function (p) { return p.id === id; }) || null;
  }

  function save(product) {
    var V = window.VSupa;
    if (!V) return Promise.resolve({ ok: false, error: 'Supabase belum siap.' });
    return V.saveProduct(product);
  }

  function remove(id) {
    var V = window.VSupa;
    if (!V) return Promise.resolve({ ok: false, error: 'Supabase belum siap.' });
    return V.removeProduct(id);
  }

  function normalize(raw) {
    var p = Object.assign({}, raw || {});
    p.name = String(p.name || 'Produk tanpa nama').trim();
    p.shop = p.shop === 'bengkel' ? 'bengkel' : 'bloom';
    p.type = String(p.type || 'buket');
    p.variants = Array.isArray(p.variants) && p.variants.length ? p.variants : [];
    p.specs = Array.isArray(p.specs) ? p.specs : [];
    p.tags = Array.isArray(p.tags) ? p.tags : [];
    return p;
  }

  window.NPXCatalog = {
    read: all,
    get: get,
    save: save,
    remove: remove,
    sync: function () {},
    seedDemo: function () {},
    normalize: normalize
  };
})();
