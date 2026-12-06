/* Home page interactions. Semua angka dan produk berasal dari katalog
   (Supabase) yang diisi penjual — tidak ada data contoh. */
(function () {
  'use strict';
  const { $, $$, productCard, rupiah, escapeHTML } = window.NPX;
  const D = window.NPXData;

  /* ---------- hero carousel ---------- */
  const slides = $$('.hero-slide');
  const dotsBox = $('#hero-dots');
  let current = 0;
  let timer = null;

  function setSlide(index) {
    if (!slides.length) return;
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
    if (dotsBox) {
      Array.from(dotsBox.children).forEach((d, i) => d.classList.toggle('is-active', i === current));
    }
  }

  if (dotsBox && slides.length) {
    slides.forEach((s, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'hero-dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Ke promo ' + (i + 1));
      dot.addEventListener('click', () => { setSlide(i); restart(); });
      dotsBox.appendChild(dot);
    });
  }

  function restart() {
    clearInterval(timer);
    timer = setInterval(() => setSlide(current + 1), 6500);
  }

  const prev = $('[data-hero="prev"]');
  const next = $('[data-hero="next"]');
  if (prev) prev.addEventListener('click', () => { setSlide(current - 1); restart(); });
  if (next) next.addEventListener('click', () => { setSlide(current + 1); restart(); });

  const carousel = $('#hero-carousel');
  if (carousel) {
    carousel.addEventListener('mouseenter', () => clearInterval(timer));
    carousel.addEventListener('mouseleave', restart);
  }
  if (slides.length) restart();

  /* ---------- countdown ---------- */
  function tickCountdowns() {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    const diff = Math.max(0, Math.floor((end - now) / 1000));
    const h = String(Math.floor(diff / 3600)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const s = String(diff % 60).padStart(2, '0');
    $$('[data-countdown]').forEach(box => {
      const set = (unit, val) => {
        const el = box.querySelector('[data-unit="' + unit + '"]');
        if (el) el.textContent = val;
      };
      set('hours', h); set('minutes', m); set('seconds', s);
    });
  }
  tickCountdowns();
  setInterval(tickCountdowns, 1000);

  /* ---------- rail arrows ---------- */
  $$('[data-rail]').forEach(btn => {
    btn.addEventListener('click', () => {
      const rail = $('[data-vx-rail]');
      if (!rail) return;
      const dir = btn.getAttribute('data-rail') === 'next' ? 1 : -1;
      rail.scrollBy({ left: dir * rail.clientWidth * 0.7, behavior: 'smooth' });
    });
  });

  /* ---------- semua bagian katalog mengikuti data penjual ---------- */
  const priceOf = p => (p.variants[0] && p.variants[0].price) || 0;

  function emptyNote(text) {
    return `<p class="vx-note">${escapeHTML(text)}</p>`;
  }

  function renderTicker() {
    const ticker = $('#vx-ticker-track');
    if (!ticker) return;
    const picks = D.products.slice(0, 4);
    if (!picks.length) { ticker.innerHTML = emptyNote('Belum ada produk. Katalog akan terisi setelah penjual menambah produk.'); return; }
    const tile = p => `
      <div class="vx-tick">
        <a class="vx-tick-link" href="product.html?id=${encodeURIComponent(p.id)}">
          <b>${escapeHTML(p.name)}</b><span class="num">${rupiah(priceOf(p))}</span>
        </a>
        <button type="button" class="vx-tick-add" data-quickadd="${p.id}" aria-label="Tambah ${escapeHTML(p.name)} ke keranjang">+</button>
      </div>`;
    const row = picks.map(tile).join('');
    ticker.innerHTML = row + row;
  }

  function renderGrids() {
    const flashGrid = $('#flash-grid');
    if (flashGrid) flashGrid.innerHTML = D.flashProducts.length
      ? D.flashProducts.slice(0, 6).map(productCard).join('')
      : emptyNote('Belum ada produk flash sale.');

    const buketGrid = $('#home-buket');
    if (buketGrid) {
      const picks = D.products.filter(p => p.group === 'snack').slice(0, 5);
      buketGrid.innerHTML = picks.length ? picks.map(productCard).join('') : emptyNote('Belum ada buket snack di katalog.');
    }

    const autoGrid = $('#home-auto');
    if (autoGrid) {
      const picks = D.products.filter(p => p.group === 'otomotif').slice(0, 5);
      autoGrid.innerHTML = picks.length ? picks.map(productCard).join('') : emptyNote('Belum ada produk otomotif di katalog.');
    }
  }

  function renderReco() {
    const recoGrid = $('#home-reco');
    const moreBtn = $('#load-more');
    if (!recoGrid) return;
    const sorted = D.products.slice();
    recoGrid.innerHTML = sorted.length
      ? sorted.slice(0, 4).map(productCard).join('')
      : '<div class="empty-state"><h2>Belum ada produk</h2><p>Produk akan muncul di sini setelah penjual menambahkannya.</p><a class="btn btn-outline" href="products.html">Lihat katalog</a></div>';
    if (!moreBtn) return;
    const rest = sorted.slice(4);
    moreBtn.hidden = !rest.length;
    moreBtn.disabled = false;
    moreBtn.textContent = 'Muat lebih banyak (' + rest.length + ')';
    moreBtn.onclick = () => {
      moreBtn.hidden = true;
      recoGrid.insertAdjacentHTML('beforeend', rest.map(productCard).join(''));
    };
  }

  function renderDynamicSections() {
    const first = D.products[0] || null;

    const callout = $('#vx-callout');
    if (callout) {
      if (first) {
        callout.hidden = false;
        callout.href = 'product.html?id=' + encodeURIComponent(first.id);
        callout.innerHTML = `<b class="num">${rupiah(priceOf(first))}</b><span>${escapeHTML((first.variants[0] && first.variants[0].label) || 'Lihat produk')}</span>`;
      } else {
        callout.hidden = true;
      }
    }

    const duo = $('#vx-duo');
    if (duo) {
      const picks = D.products.slice(0, 2);
      duo.innerHTML = picks.length
        ? picks.map(p => `<a class="vx-duo-card" href="product.html?id=${encodeURIComponent(p.id)}"><b class="num">${rupiah(priceOf(p))}</b><span>Beli</span></a>`).join('')
        : '';
      const section = duo.closest('#vx-banding');
      if (section) section.hidden = !picks.length;
    }

    const priceCopy = $('#vx-price-copy');
    if (priceCopy) {
      if (first) {
        priceCopy.innerHTML = `
          <p class="vx-figure">${rupiah(priceOf(first))}</p>
          <div class="vx-price-tags"><span>${escapeHTML((first.variants[0] && first.variants[0].label) || 'Produk')}</span><span>${escapeHTML(D.findShop(first.shop) ? D.findShop(first.shop).name : 'NPX')}</span></div>
          <a class="btn" href="product.html?id=${encodeURIComponent(first.id)}">Beli</a>`;
      } else {
        priceCopy.innerHTML = '<p class="lead">Belum ada produk yang dijual.</p>';
      }
    }

    const map = $('#vx-map');
    if (map) {
      map.innerHTML = D.products.length
        ? D.products.slice(0, 5).map(p => `<a href="product.html?id=${encodeURIComponent(p.id)}"><span class="vx-map-name">${escapeHTML(p.name)}</span><div class="bar"><i style="--w: 100%"></i></div><b class="num">${rupiah(priceOf(p))}</b></a>`).join('')
        : emptyNote('Belum ada perbandingan harga karena katalog masih kosong.');
    }

    const tickerSection = $('#vx-ticker');
    if (tickerSection) tickerSection.hidden = !D.products.length;
  }

  function renderAll() {
    renderTicker();
    renderGrids();
    renderReco();
    renderDynamicSections();
  }

  renderAll();
  document.addEventListener('npx:catalog-change', renderAll);
  Promise.resolve(window.VSupa && window.VSupa.ready).then(renderAll).catch(function () {});
})();
