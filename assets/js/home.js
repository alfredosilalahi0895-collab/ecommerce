/* Home page interactions */
(function () {
  'use strict';
  const { $, $$, productCard } = window.NPX;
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

  /* ---------- product sections ---------- */
  const flashGrid = $('#flash-grid');
  if (flashGrid) {
    flashGrid.innerHTML = D.flashProducts.slice(0, 6).map(productCard).join('');
  }

  const buketGrid = $('#home-buket');
  if (buketGrid) {
    const picks = ['bq-01', 'bq-03', 'bq-09', 'bq-07', 'bq-06'];
    buketGrid.innerHTML = picks.map(id => D.findProduct(id)).filter(Boolean).map(productCard).join('');
  }

  const autoGrid = $('#home-auto');
  if (autoGrid) {
    const picks = ['ot-02', 'ot-01', 'ot-06', 'ot-10', 'ot-04'];
    autoGrid.innerHTML = picks.map(id => D.findProduct(id)).filter(Boolean).map(productCard).join('');
  }

  const recoGrid = $('#home-reco');
  const moreBtn = $('#load-more');
  let recoExpanded = false;
  if (recoGrid) {
    const sorted = [...D.products].sort((a, b) => b.sold - a.sold);
    const initial = sorted.slice(0, 10);
    recoGrid.innerHTML = initial.map(productCard).join('');
    if (moreBtn) {
      const rest = sorted.slice(10);
      if (!rest.length) moreBtn.hidden = true;
      moreBtn.textContent = 'Muat lebih banyak (' + rest.length + ')';
      moreBtn.addEventListener('click', () => {
        if (recoExpanded) return;
        recoExpanded = true;
        recoGrid.insertAdjacentHTML('beforeend', rest.map(productCard).join(''));
        moreBtn.textContent = 'Semua produk sudah tampil';
        moreBtn.disabled = true;
      });
    }
  }
})();
