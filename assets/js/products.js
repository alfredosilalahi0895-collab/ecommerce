/* Products listing page, filter, urutkan, dan render katalog */
(function () {
  'use strict';

  const { $, $$, escapeHTML, productCard, toast } = window.NPX;
  const D = window.NPXData;
  const form = $('#filter-form');
  const grid = $('#listing-grid');
  if (!form || !grid || !D) return;

  const sortSelect = $('#sort-select');
  const emptyState = $('#listing-empty');
  const chipsBox = $('#active-chips');
  const filters = $('#filters');
  const overlay = $('#filter-overlay');

  const state = {
    cats: new Set(),
    shop: '',
    min: null,
    max: null,
    rating: 0,
    free: false,
    flash: false,
    q: '',
    sort: 'popular'
  };

  const priceOf = p => p.variants[0].price;
  const discountOf = p => p.variants.reduce((max, v) => {
    const d = v.original > v.price ? Math.round((1 - v.price / v.original) * 100) : 0;
    return Math.max(max, d);
  }, 0);

  function productMatches(p) {
    if (state.cats.size && !state.cats.has(p.type)) return false;
    if (state.shop && p.shop !== state.shop) return false;
    if (state.min !== null && priceOf(p) < state.min) return false;
    if (state.max !== null && priceOf(p) > state.max) return false;
    if (state.rating && p.rating < state.rating) return false;
    if (state.free && !p.freeShipping) return false;
    if (state.flash && !p.flash) return false;
    if (state.q) {
      const shop = D.findShop(p.shop);
      const hay = [p.name, p.description, p.type, p.group, shop ? shop.name : '', ...(p.tags || [])]
        .join(' ').toLowerCase();
      if (!state.q.toLowerCase().split(/\s+/).every(term => hay.includes(term))) return false;
    }
    return true;
  }

  function sortProducts(list) {
    const copy = list.slice();
    if (state.sort === 'price-asc') return copy.sort((a, b) => priceOf(a) - priceOf(b));
    if (state.sort === 'price-desc') return copy.sort((a, b) => priceOf(b) - priceOf(a));
    if (state.sort === 'rating') return copy.sort((a, b) => b.rating - a.rating);
    if (state.sort === 'discount') return copy.sort((a, b) => discountOf(b) - discountOf(a));
    if (state.sort === 'newest') return copy.sort((a, b) => D.products.indexOf(b) - D.products.indexOf(a));
    return copy.sort((a, b) => b.sold - a.sold);
  }

  function categoryLabel() {
    if (!state.cats.size) return 'Semua Produk';
    return [...state.cats].map(id => {
      const cat = D.categories.find(c => c.id === id);
      return cat ? cat.label : id;
    }).join(' & ');
  }

  function buildCategoryFilters() {
    const counts = {};
    D.products.forEach(p => {
      const id = String(p.type || 'buket');
      counts[id] = (counts[id] || 0) + 1;
    });
    const ids = Object.keys(counts);
    const box = $('#filter-cats');
    if (!box) return;
    if (!ids.length) {
      box.innerHTML = '<p class="small muted">Belum ada kategori.</p>';
      return;
    }
    box.innerHTML = ids.map(id => {
      const known = D.categories.find(c => c.id === id);
      return `
      <label class="filter-check">
        <input type="checkbox" name="cat" value="${escapeHTML(id)}">
        ${known ? known.icon : '📦'} ${escapeHTML(known ? known.label : id)}
        <span class="count">${counts[id]}</span>
      </label>`;
    }).join('');
  }

  function readStateFromURL() {
    const params = new URLSearchParams(location.search);
    state.q = (params.get('q') || '').trim();
    state.sort = params.get('sort') || 'popular';
    (params.get('cat') || '').split(',').filter(Boolean).forEach(id => {
      state.cats.add(id);
    });
    state.shop = params.get('shop') || '';
    state.min = params.get('min') !== null ? Number(params.get('min')) : null;
    state.max = params.get('max') !== null ? Number(params.get('max')) : null;
    state.rating = Number(params.get('rating')) || 0;
    state.free = params.get('free') === '1';
    state.flash = params.get('flash') === '1';
  }

  function writeForm() {
    $$('input[name="cat"]', form).forEach(input => {
      input.checked = state.cats.has(input.value);
    });
    $$('input[name="shop"]', form).forEach(input => {
      input.checked = input.value === state.shop;
    });
    const min = $('input[name="min"]', form);
    const max = $('input[name="max"]', form);
    if (min) min.value = state.min === null ? '' : state.min;
    if (max) max.value = state.max === null ? '' : state.max;
    $$('input[name="rating"]', form).forEach(input => {
      input.checked = Number(input.value) === state.rating;
    });
    const free = $('input[name="free"]', form);
    const flash = $('input[name="flash"]', form);
    if (free) free.checked = state.free;
    if (flash) flash.checked = state.flash;
    if (sortSelect) sortSelect.value = state.sort;
  }

  function readForm() {
    state.cats = new Set($$('input[name="cat"]:checked', form).map(input => input.value));
    const shop = $('input[name="shop"]:checked', form);
    state.shop = shop ? shop.value : '';
    const min = $('input[name="min"]', form);
    const max = $('input[name="max"]', form);
    state.min = min && min.value !== '' ? Math.max(0, Number(min.value) || 0) : null;
    state.max = max && max.value !== '' ? Math.max(0, Number(max.value) || 0) : null;
    if (state.min !== null && state.max !== null && state.min > state.max) {
      const swap = state.min;
      state.min = state.max;
      state.max = swap;
    }
    const rating = $('input[name="rating"]:checked', form);
    state.rating = rating ? Number(rating.value) || 0 : 0;
    const free = $('input[name="free"]', form);
    const flash = $('input[name="flash"]', form);
    state.free = Boolean(free && free.checked);
    state.flash = Boolean(flash && flash.checked);
  }

  function syncURL() {
    const params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.cats.size) params.set('cat', [...state.cats].join(','));
    if (state.shop) params.set('shop', state.shop);
    if (state.min !== null) params.set('min', state.min);
    if (state.max !== null) params.set('max', state.max);
    if (state.rating) params.set('rating', state.rating);
    if (state.free) params.set('free', '1');
    if (state.flash) params.set('flash', '1');
    if (state.sort !== 'popular') params.set('sort', state.sort);
    const qs = params.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  }

  function chip(label, key, value) {
    return `<span class="filter-chip">${escapeHTML(label)}<button type="button" data-chip="${key}" data-value="${escapeHTML(value == null ? '' : value)}" aria-label="Hapus filter ${escapeHTML(label)}">${window.NPX.icons.close}</button></span>`;
  }

  function renderChips() {
    if (!chipsBox) return;
    const chips = [];
    state.cats.forEach(id => {
      const cat = D.categories.find(c => c.id === id);
      chips.push(chip(cat ? cat.label : id, 'cat', id));
    });
    if (state.q) chips.push(chip('Cari: ' + state.q, 'q', ''));
    if (state.shop) {
      const shop = D.findShop(state.shop);
      chips.push(chip('Toko: ' + (shop ? shop.name : state.shop), 'shop', ''));
    }
    if (state.min !== null || state.max !== null) {
      const label = state.min !== null && state.max !== null
        ? 'Harga: Rp' + state.min.toLocaleString('id-ID') + '-Rp' + state.max.toLocaleString('id-ID')
        : state.min !== null
          ? 'Harga min. Rp' + state.min.toLocaleString('id-ID')
          : 'Harga maks. Rp' + state.max.toLocaleString('id-ID');
      chips.push(chip(label, 'price', ''));
    }
    if (state.rating) chips.push(chip('Rating ' + state.rating + '+', 'rating', ''));
    if (state.free) chips.push(chip('Gratis ongkir', 'free', ''));
    if (state.flash) chips.push(chip('Flash sale', 'flash', ''));
    chipsBox.innerHTML = chips.length
      ? chips.join('') + '<button type="button" class="chip-clear" data-clear-all>Hapus semua</button>'
      : '';
  }

  function render() {
    const list = sortProducts(D.products.filter(productMatches));
    grid.innerHTML = list.map(productCard).join('');
    grid.hidden = list.length === 0;
    if (emptyState) emptyState.hidden = list.length !== 0;

    const title = state.q
      ? 'Hasil untuk “' + state.q + '”'
      : state.flash && !state.cats.size
        ? '⚡ Flash Sale'
        : categoryLabel();
    const toolbar = $('#toolbar-title');
    if (toolbar) toolbar.innerHTML = escapeHTML(title) + ' <small>(' + list.length + ' produk)</small>';
    const meta = $('#result-meta');
    if (meta) meta.textContent = list.length
      ? 'Menampilkan ' + list.length + ' produk pilihan'
      : 'Tidak ada produk yang cocok dengan filter';

    const crumb = $('#listing-breadcrumb');
    if (crumb) crumb.innerHTML = '<a href="index.html">Beranda</a><span>›</span><span class="current">' + escapeHTML(title) + '</span>';
    document.title = title + ', NPX E-Commerce';

    renderChips();
  }

  function resetFilters() {
    state.cats.clear();
    state.shop = '';
    state.min = null;
    state.max = null;
    state.rating = 0;
    state.free = false;
    state.flash = false;
    state.q = '';
    state.sort = 'popular';
    writeForm();
    syncURL();
    render();
  }

  function openFilters() {
    if (!filters || !overlay) return;
    filters.classList.add('is-open');
    overlay.classList.add('is-open');
    document.body.classList.add('no-scroll');
  }

  function closeFilters() {
    if (!filters || !overlay) return;
    filters.classList.remove('is-open');
    overlay.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    readForm();
    syncURL();
    render();
    closeFilters();
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      state.sort = sortSelect.value;
      syncURL();
      render();
    });
  }

  $$('[data-price]', form).forEach(btn => {
    btn.addEventListener('click', () => {
      const parts = btn.getAttribute('data-price').split('-');
      const min = $('input[name="min"]', form);
      const max = $('input[name="max"]', form);
      if (min) min.value = parts[0];
      if (max) max.value = parts[1];
      readForm();
      syncURL();
      render();
    });
  });

  if (chipsBox) {
    chipsBox.addEventListener('click', e => {
      const clear = e.target.closest('[data-clear-all]');
      if (clear) { resetFilters(); return; }
      const btn = e.target.closest('[data-chip]');
      if (!btn) return;
      const key = btn.getAttribute('data-chip');
      if (key === 'cat') state.cats.delete(btn.getAttribute('data-value'));
      if (key === 'q') state.q = '';
      if (key === 'shop') state.shop = '';
      if (key === 'price') { state.min = null; state.max = null; }
      if (key === 'rating') state.rating = 0;
      if (key === 'free') state.free = false;
      if (key === 'flash') state.flash = false;
      writeForm();
      syncURL();
      render();
    });
  }

  const openBtn = $('#open-filters');
  if (openBtn) openBtn.addEventListener('click', openFilters);
  $$('[data-close-filters]').forEach(btn => btn.addEventListener('click', closeFilters));

  const resetEmpty = $('#reset-empty');
  if (resetEmpty) resetEmpty.addEventListener('click', resetFilters);

  buildCategoryFilters();
  readStateFromURL();
  writeForm();
  render();
  document.addEventListener('npx:catalog-change', function () {
    buildCategoryFilters();
    render();
  });
})();
