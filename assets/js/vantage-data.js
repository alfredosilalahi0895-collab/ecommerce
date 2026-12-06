/* Data tampilan: katalog kosong sampai penjual mengisi lewat Supabase. */
(function () {
  'use strict';
  var data = window.NPXData;
  if (!data || !Array.isArray(data.shops)) return;
  data.shops.forEach(function (s) {
    if (s.id === 'bloom') s.image = 'assets/img/snack/buket-biru.jpg';
  });
})();
