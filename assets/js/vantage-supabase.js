/* ============================================================
   NPX E-Commerce — jembatan Supabase.

   - Pembeli: baca katalog produk aktif dengan publishable key (anon).
   - Penjual: masuk dengan OTP email, lalu tulis produk sendiri.
   - Perubahan penjual langsung muncul di akun pembeli lewat Realtime
     + penyegaran saat halaman dibuka/fokus.
   - Jika Supabase belum dikonfigurasi, halaman tetap berfungsi dengan
     katalog kosong (tidak ada data contoh).
   ============================================================ */
(function () {
  'use strict';

  var CFG = window.NPX_CONFIG || {};
  var URL = String(CFG.supabaseUrl || '');
  var KEY = String(CFG.supabaseKey || '');
  var CONFIGURED = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(URL) &&
    (KEY.indexOf('sb_publishable_') === 0 || KEY.indexOf('eyJ') === 0);

  var SOURCES = [
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm',
    'https://esm.sh/@supabase/supabase-js@2.120.0'
  ];

  var bridge = {
    ready: null,
    client: null,
    online: false,
    sessionEmail: '',
    rows: [],
    shops: []
  };
  window.VSupa = bridge;

  function load() {
    if (!CONFIGURED) {
      bridge.online = false;
      return Promise.resolve(null);
    }
    var chain = Promise.reject(new Error('no source'));
    SOURCES.forEach(function (src) {
      chain = chain.catch(function () { return import(src); });
    });
    return chain.then(function (mod) {
      var createClient = mod.createClient || (mod.default && mod.default.createClient);
      if (!createClient) throw new Error('supabase-js unavailable');
      bridge.client = createClient(URL, KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      bridge.online = true;
      return bridge.client;
    }).catch(function () {
      bridge.online = false;
      bridge.client = null;
      return null;
    });
  }

  function nameFromEmail(email) {
    var local = String(email || '').split('@')[0].replace(/[._-]+/g, ' ');
    return local.replace(/\b\w/g, function (c) { return c.toUpperCase(); }).trim() || 'Pengguna NPX';
  }

  function localEmail() {
    var u = window.NPX && window.NPX.getUser ? window.NPX.getUser() : null;
    return (u && u.email) || '';
  }

  /* Saat kembali dari magic link, sesi Supabase sudah aktif tetapi user lokal
     belum tersimpan — pakai email dari sesi agar dashboard penjual tetap tahu
     pemilik produk. */
  bridge.currentEmail = function () { return bridge.sessionEmail || localEmail(); };

  bridge.currentEmailAsync = function () {
    if (!bridge.client) return Promise.resolve(localEmail());
    return bridge.client.auth.getUser().then(function (r) {
      return (r.data && r.data.user && r.data.user.email) || localEmail();
    }).catch(function () { return localEmail(); });
  };

  bridge.isSignedIn = function () {
    return Boolean(bridge.online && bridge.sessionEmail);
  };

  function rowToProduct(row) {
    var type = String(row.category || 'buket');
    var group = (type === 'buket' || type === 'jajan') ? 'snack' : 'otomotif';
    var variants = Array.isArray(row.variants) && row.variants.length
      ? row.variants.map(function (v) {
          return {
            label: String(v.label || 'Standar'),
            price: Math.max(0, Number(v.price) || 0),
            original: Math.max(0, Number(v.original) || 0),
            stock: Math.max(0, Number(v.stock) || 0)
          };
        })
      : [{
          label: 'Standar',
          price: Number(row.price) || 0,
          original: Number(row.original_price) || 0,
          stock: Number(row.stock) || 0
        }];
    return {
      id: String(row.id),
      owner: String(row.owner_email || ''),
      source: 'supabase',
      name: String(row.name || 'Produk tanpa nama'),
      shop: String(row.shop || 'bloom'),
      type: type,
      group: group,
      image: String(row.image || 'assets/img/placeholder.jpg'),
      badge: String(row.badge || ''),
      description: String(row.description || ''),
      specs: Array.isArray(row.specs) ? row.specs : [],
      tags: Array.isArray(row.tags) ? row.tags : [],
      freeShipping: Boolean(row.free_shipping),
      flash: Boolean(row.flash),
      rating: 0,
      sold: 0,
      variantLabel: String(row.variant_label || 'Pilihan'),
      variants: variants,
      stock: variants.reduce(function (n, v) { return n + v.stock; }, 0),
      sku: String(row.sku || ''),
      condition: String(row.condition || 'Baru'),
      weight: Number(row.weight) || 0
    };
  }

  /* Ambil ulang katalog dan masukkan ke NPXData.products (referensi tetap sama). */
  bridge.refreshProducts = function () {
    if (!bridge.client) return Promise.resolve([]);
    return bridge.client.from('shop_products')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .then(function (r) {
        if (r.error) return bridge.rows;
        var nextRows = r.data || [];
        /* Beri sinyal hanya jika data benar-benar berubah. Polling tiap 60 detik
           dan event focus tidak boleh memicu render ulang tanpa perubahan. */
        var changed = JSON.stringify(nextRows) !== JSON.stringify(bridge.rows);
        bridge.rows = nextRows;
        var D = window.NPXData;
        if (!D || !Array.isArray(D.products)) return bridge.rows;
        var kept = D.products.filter(function (p) { return p.source !== 'supabase'; });
        D.products.length = 0;
        kept.forEach(function (p) { D.products.push(p); });
        bridge.rows.forEach(function (row) {
          var p = rowToProduct(row);
          if (!D.products.some(function (x) { return x.id === p.id; })) D.products.push(p);
        });
        if (Array.isArray(D.flashProducts)) {
          D.flashProducts.length = 0;
          D.products.forEach(function (p) { if (p.flash) D.flashProducts.push(p); });
        }
        if (changed) document.dispatchEvent(new CustomEvent('npx:catalog-change'));
        return bridge.rows;
      })
      .catch(function () { return bridge.rows; });
  };

  bridge.getProducts = function () { return Promise.resolve(bridge.rows.slice()); };

  /* Simpan akun demo ke Supabase supaya tercatat di tabel shop_users.
     Tidak memakai auth.users karena alur ini tanpa OTP. */
  bridge.saveUser = function (user) {
    if (!bridge.client || !user || !user.email) return Promise.resolve(false);
    return bridge.client.from('shop_users').upsert({
      email: String(user.email).trim().toLowerCase(),
      name: String(user.name || '').trim() || 'Pengguna NPX',
      role: user.role === 'seller' ? 'seller' : 'buyer',
      provider: user.provider || 'demo'
    }, { onConflict: 'email' }).then(function (r) { return !r.error; })
      .catch(function () { return false; });
  };

  /* Profil penjual = satu-satunya sumber data toko yang tampil di pembeli. */
  function rowToShop(row) {
    var created = new Date(row.created_at);
    return {
      id: String(row.id),
      name: String(row.shop_name || 'Toko NPX'),
      tagline: String(row.description || '').split('.')[0].slice(0, 60),
      location: String(row.city || ''),
      rating: 0,
      ratingCount: 0,
      followers: '0',
      response: '—',
      since: isNaN(created.getTime()) ? new Date().getFullYear() : created.getFullYear(),
      badge: 'Penjual',
      description: String(row.description || ''),
      vouchers: [],
      image: String(row.logo_url || 'assets/img/placeholder.jpg'),
      owner: String(row.owner_email || ''),
      ownerName: String(row.owner_name || ''),
      phone: String(row.phone || ''),
      address: String(row.address || ''),
      city: String(row.city || ''),
      province: String(row.province || ''),
      postalCode: String(row.postal_code || ''),
      operatingHours: String(row.operating_hours || '')
    };
  }

  bridge.refreshShops = function () {
    if (!bridge.client) return Promise.resolve([]);
    return bridge.client.from('seller_profiles')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: true })
      .then(function (r) {
        if (r.error) return bridge.shops;
        var nextShops = r.data || [];
        var changed = JSON.stringify(nextShops) !== JSON.stringify(bridge.shops);
        bridge.shops = nextShops;
        var D = window.NPXData;
        if (D && Array.isArray(D.shops)) {
          D.shops.length = 0;
          bridge.shops.forEach(function (row) { D.shops.push(rowToShop(row)); });
        }
        if (changed) document.dispatchEvent(new CustomEvent('npx:catalog-change', { detail: { source: 'shops' } }));
        return bridge.shops;
      })
      .catch(function () { return bridge.shops; });
  };

  bridge.getShops = function () { return Promise.resolve(bridge.shops.slice()); };

  bridge.myShop = function (emailOverride) {
    var email = String(emailOverride || bridge.currentEmail() || '').trim().toLowerCase();
    if (!email) return null;
    var row = bridge.shops.find(function (s) {
      return String(s.owner_email || '').trim().toLowerCase() === email;
    });
    return row ? rowToShop(row) : null;
  };

  /* Dipanggil halaman pendaftaran penjual setelah OTP terverifikasi. */
  bridge.registerShop = function (profile, emailOverride) {
    if (!bridge.client) return Promise.resolve({ ok: false, error: 'Supabase belum terhubung.' });
    return Promise.resolve(emailOverride || bridge.currentEmailAsync()).then(function (email) {
      if (!email) return { ok: false, error: 'Verifikasi email dulu sebelum mengisi data toko.' };
      var slug = String(profile.shopName || 'toko').toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'toko';
      var row = {
        id: 'toko-' + slug + '-' + Math.random().toString(36).slice(2, 6),
        owner_email: email,
        owner_name: String(profile.ownerName || '').trim(),
        shop_name: String(profile.shopName || '').trim(),
        phone: String(profile.phone || '').trim(),
        address: String(profile.address || '').trim(),
        city: String(profile.city || '').trim(),
        province: String(profile.province || '').trim(),
        postal_code: String(profile.postalCode || '').trim(),
        operating_hours: String(profile.operatingHours || '').trim(),
        description: String(profile.description || '').trim(),
        logo_url: String(profile.logoUrl || '').trim() || null
      };
      return bridge.client.from('seller_profiles').insert(row).then(function (r) {
        if (r.error) return { ok: false, error: r.error.message };
        return bridge.refreshShops().then(function () { return { ok: true }; });
      });
    }).catch(function (e) { return { ok: false, error: e.message || String(e) }; });
  };

  /* Ubah profil toko yang sudah ada. Kunci owner_email tidak diubah. */
  bridge.updateShop = function (profile, emailOverride) {
    if (!bridge.client) return Promise.resolve({ ok: false, error: 'Supabase belum terhubung.' });
    return Promise.resolve(emailOverride || bridge.currentEmailAsync()).then(function (email) {
      if (!email) return { ok: false, error: 'Akun penjual belum dikenali.' };
      return bridge.client.from('seller_profiles').update({
        owner_name: String(profile.ownerName || '').trim(),
        shop_name: String(profile.shopName || '').trim(),
        phone: String(profile.phone || '').trim(),
        address: String(profile.address || '').trim(),
        city: String(profile.city || '').trim(),
        province: String(profile.province || '').trim(),
        postal_code: String(profile.postalCode || '').trim(),
        operating_hours: String(profile.operatingHours || '').trim(),
        description: String(profile.description || '').trim(),
        logo_url: String(profile.logoUrl || '').trim() || null
      }).eq('owner_email', email).then(function (r) {
        if (r.error) return { ok: false, error: r.error.message };
        return bridge.refreshShops().then(function () { return { ok: true }; });
      });
    }).catch(function (e) { return { ok: false, error: e.message || String(e) }; });
  };

  /* Produk lama masih memakai id toko contoh. Pindahkan ke toko penjual
     supaya tampil di halaman tokonya sendiri. */
  bridge.attachLegacyProducts = function (email, shopId) {
    if (!bridge.client || !email || !shopId) return Promise.resolve(false);
    return bridge.client.from('shop_products')
      .update({ shop: shopId })
      .eq('owner_email', email)
      .in('shop', ['bloom', 'bengkel'])
      .then(function (r) {
        if (r.error) return false;
        return bridge.refreshProducts().then(function () { return true; });
      })
      .catch(function () { return false; });
  };

  /* Dijalankan setelah masuk/daftar penjual. Toko dibuat sekali dari email,
     lalu dipakai ulang pada login berikutnya. */
  bridge.ensureShop = function (user) {
    if (!bridge.client || !user || !user.email) return Promise.resolve(null);
    var email = String(user.email).trim().toLowerCase();
    var name = String(user.name || '').trim() || nameFromEmail(email);
    return Promise.resolve(bridge.ready).then(function () {
      return bridge.refreshShops();
    }).then(function () {
      var existing = bridge.myShop(email);
      if (existing) return existing;
      var mine = bridge.rows.filter(function (r) {
        return String(r.owner_email || '').trim().toLowerCase() === email;
      });
      var snack = mine.some(function (r) {
        return ['buket', 'jajan'].indexOf(String(r.category)) !== -1;
      });
      var auto = mine.some(function (r) {
        return ['oli', 'sparepart', 'aksesoris', 'jasa'].indexOf(String(r.category)) !== -1;
      });
      var logo = snack ? 'assets/img/snack/buket-biru.jpg'
        : auto ? 'assets/img/pins/ot-01.jpg' : 'assets/img/placeholder.jpg';
      return bridge.registerShop({
        shopName: 'Toko ' + name,
        ownerName: name,
        phone: '08120000000',
        address: 'Alamat toko belum diisi',
        city: 'Medan',
        province: 'Sumatera Utara',
        postalCode: '20111',
        operatingHours: '08.00 - 20.00',
        description: 'Toko milik ' + name + '. Produk dan pesanan dikelola dari dashboard penjual.',
        logoUrl: logo
      }, email).then(function (result) {
        if (!result || !result.ok) return null;
        var made = bridge.myShop(email);
        if (!made) return null;
        return bridge.attachLegacyProducts(email, made.id).then(function () { return made; });
      });
    }).catch(function () { return null; });
  };

  function toRow(product, email) {
    var variants = Array.isArray(product.variants) && product.variants.length
      ? product.variants.map(function (v) {
          return {
            label: String(v.label || 'Standar'),
            price: Math.max(0, Number(v.price) || 0),
            original: Math.max(0, Number(v.original) || 0),
            stock: Math.max(0, Number(v.stock) || 0)
          };
        })
      : [{ label: 'Standar', price: 0, original: 0, stock: 0 }];
    return {
      id: String(product.id || ('seller-' + Date.now().toString(36))),
      owner_email: email,
      name: String(product.name || 'Produk tanpa nama').slice(0, 200),
      shop: String(product.shop || 'bloom'),
      category: String(product.type || 'buket'),
      image: String(product.image || 'assets/img/placeholder.jpg'),
      variants: variants,
      price: variants[0].price,
      original_price: variants[0].original || null,
      stock: variants.reduce(function (n, v) { return n + v.stock; }, 0),
      badge: product.badge || null,
      description: String(product.description || ''),
      specs: Array.isArray(product.specs) ? product.specs : [],
      tags: Array.isArray(product.tags) ? product.tags : [],
      free_shipping: Boolean(product.freeShipping),
      flash: Boolean(product.flash),
      active: true,
      sku: product.sku || null,
      condition: product.condition || 'Baru',
      weight: Math.max(0, Number(product.weight) || 0),
      variant_label: product.variantLabel || 'Pilihan'
    };
  }

  /* Dipanggil dashboard penjual. Hanya berhasil jika penjual login via OTP. */
  bridge.saveProduct = function (product) {
    if (!bridge.client) return Promise.resolve({ ok: false, error: 'Supabase belum terhubung.' });
    return bridge.currentEmailAsync().then(function (email) {
      if (!email) return { ok: false, error: 'Masuk sebagai penjual dulu.' };
      return bridge.client.from('shop_products')
        .upsert(toRow(product, email), { onConflict: 'id' })
        .then(function (r) {
          if (r.error) return { ok: false, error: r.error.message };
          return bridge.refreshProducts().then(function () { return { ok: true }; });
        });
    }).catch(function (e) { return { ok: false, error: e.message || String(e) }; });
  };

  bridge.removeProduct = function (id) {
    if (!bridge.client) return Promise.resolve({ ok: false, error: 'Supabase belum terhubung.' });
    return bridge.client.from('shop_products')
      .delete().eq('id', String(id))
      .then(function (r) {
        if (r.error) return { ok: false, error: r.error.message };
        return bridge.refreshProducts().then(function () { return { ok: true }; });
      })
      .catch(function (e) { return { ok: false, error: e.message || String(e) }; });
  };

  /* OTP email untuk penjual. Email sungguhan diperlukan agar bisa verifikasi. */
  bridge.signInSeller = function (address) {
    if (!bridge.client) return Promise.resolve({ ok: false, error: 'Supabase belum terhubung.' });
    var redirectTo = location.origin + location.pathname + '?role=seller&next=seller.html';
    return bridge.client.auth.signInWithOtp({
      email: String(address || '').trim(),
      options: { shouldCreateUser: true, emailRedirectTo: redirectTo }
    }).then(function (r) { return { ok: !r.error, error: r.error && r.error.message }; })
      .catch(function (e) { return { ok: false, error: e.message || String(e) }; });
  };
  bridge.sendOtp = bridge.signInSeller;

  bridge.verifySeller = function (address, token) {
    if (!bridge.client) return Promise.resolve({ ok: false, error: 'Supabase belum terhubung.' });
    return bridge.client.auth.verifyOtp({
      email: String(address || '').trim(),
      token: String(token || '').trim(),
      type: 'otp'
    }).then(function (r) {
      if (r.error || !r.data || !r.data.session) {
        return { ok: false, error: (r.error && r.error.message) || 'Kode tidak valid.' };
      }
      var email = (r.data.user && r.data.user.email) || String(address || '').trim();
      if (window.NPX && window.NPX.setUser) {
        window.NPX.setUser({ name: nameFromEmail(email), email: email, role: 'seller', provider: 'supabase' });
      }
      return { ok: true };
    }).catch(function (e) { return { ok: false, error: e.message || String(e) }; });
  };

  bridge.signOut = function () {
    if (!bridge.client) return Promise.resolve();
    return bridge.client.auth.signOut();
  };

  function statusOf(s) {
    if (s === 'selesai') return 'selesai';
    if (s === 'dikirim' || s === 'diproses' || s === 'dikemas') return 'dikirim';
    if (s === 'dibayar' || s === 'lunas') return 'dibayar';
    if (s === 'batal' || s === 'dibatalkan') return 'batal';
    return 'baru';
  }

  bridge.insertOrder = function (order) {
    if (!bridge.client || !order || !order.id) return Promise.resolve(false);
    return bridge.currentEmailAsync().then(function (email) {
      return bridge.client.from('shop_orders').insert({
        id: String(order.id),
        email: email || 'guest@npx.id',
        items: Array.isArray(order.items) ? order.items : [],
        total: Number(order.total) || 0,
        status: statusOf(order.status)
      }).then(function (r) { return !r.error; });
    }).catch(function () { return false; });
  };

  /* Wrap checkout agar pesanan juga masuk Supabase tanpa mengubah logikanya. */
  bridge.ready = load().then(function () {
    var NPX = window.NPX;
    if (NPX && typeof NPX.saveOrders === 'function') {
      var original = NPX.saveOrders;
      NPX.saveOrders = function (orders) {
        original(orders);
        if (Array.isArray(orders) && orders.length) bridge.insertOrder(orders[0]);
      };
    }
    if (!bridge.client) return null;

    /* Sesi lama yang sudah tersimpan di browser ikut disinkronkan. */
    var localUser = NPX && NPX.getUser ? NPX.getUser() : null;
    if (localUser && localUser.email) bridge.saveUser(localUser);

    return bridge.client.auth.getSession().then(function (r) {
      var session = r.data && r.data.session;
      if (session && session.user && session.user.email) {
        bridge.sessionEmail = session.user.email;
        if (NPX && !NPX.getUser()) {
          NPX.setUser({ name: nameFromEmail(session.user.email), email: session.user.email, role: 'buyer', provider: 'supabase' });
        }
      }
      return Promise.all([bridge.refreshProducts(), bridge.refreshShops()]);
    }).catch(function () { return null; }).then(function () {
      /* Realtime: katalog dan profil toko ikut berubah saat penjual menyimpan data. */
      try {
        bridge.client.channel('npx-catalog')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'shop_products' },
            function () { bridge.refreshProducts(); })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'seller_profiles' },
            function () { bridge.refreshShops(); })
          .subscribe();
      } catch (e) { /* fallback: polling di bawah */ }
      function refreshAll() {
        if (document.hidden) return;
        bridge.refreshProducts();
        bridge.refreshShops();
      }
      setInterval(refreshAll, 60000);
      window.addEventListener('focus', refreshAll);
      return bridge.rows;
    });
  });
})();
