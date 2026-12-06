/* Vantage instrument layer: a photographed product remeasured as points,
   working comparison, keyboard rail, live Supabase rack, and a scanned mast. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = getComputedStyle(document.documentElement);
  var token = function (n) { return css.getPropertyValue(n).trim(); };
  var COLORS = {
    lo: token('--point-lo'), mid: token('--point-mid'), hi: token('--point-hi'),
    acc: token('--color-accent'), ink: token('--color-ink')
  };
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* nav state and one reveal */
  var nav = $('.site-header');
  var onScroll = function () { if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24); };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var reveals = $$('[data-reveal]');
  if (reveals.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- hero: the product as points ---------- */
  function mountCloud() {
    var canvas = $('[data-vx-cloud]');
    var image = $('[data-vx-source]');
    if (!canvas || !image || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var points = [];
    var w = 0, h = 0, running = true, visible = true, paused = reduce;
    var px = 0, py = 0, tx = 0, ty = 0;
    var start = performance.now();

    function sample() {
      var iw = image.naturalWidth, ih = image.naturalHeight;
      if (!iw || !ih) return;
      var sw = 220, sh = Math.max(1, Math.round(sw * ih / iw));
      var off = document.createElement('canvas');
      off.width = sw; off.height = sh;
      var g = off.getContext('2d', { willReadFrequently: true });
      try {
        g.drawImage(image, 0, 0, sw, sh);
        var d = g.getImageData(0, 0, sw, sh).data;
      } catch (err) { return; }
      points = [];
      for (var y = 0; y < sh; y += 4) {
        for (var x = 0; x < sw; x += 4) {
          var i = (y * sw + x) * 4;
          var a = d[i + 3];
          if (a < 60) continue;
          var lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
          if (lum < 0.12 && a < 180) continue;
          points.push([x / sw - 0.5, y / sh - 0.5, lum, ((x * 7 + y * 13) % 11) / 11]);
        }
      }
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      draw(performance.now());
    }

    function draw(now) {
      ctx.clearRect(0, 0, w, h);
      if (!points.length) return;
      var t = reduce ? 3.4 : ((now - start) / 1000) % 8;
      var sweep = t <= 6.4 ? -0.62 + (t / 6.4) * 1.24 : 9;
      px += (tx - px) * 0.06; py += (ty - py) * 0.06;
      var scale = Math.min(w, h) * 1.55;
      var cos = Math.cos(px * 0.16), sin = Math.sin(px * 0.16);
      var tilt = py * 0.06;
      for (var i = 0; i < points.length; i++) {
        var p = points[i];
        var x0 = p[0] * scale, y0 = p[1] * scale;
        var x = x0 * cos - y0 * sin * 0.35;
        var y = (y0 * cos + x0 * sin * 0.35) * (1 + tilt);
        var sx = w * 0.5 + x, sy = h * 0.5 + y;
        if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
        var near = sweep - p[0];
        var lift = near >= 0 ? 0.55 * Math.exp(-near / 3) + 0.35 * Math.exp(-near / 22) : Math.exp(near / 2);
        var lum = Math.min(1, p[2] * 0.9 + lift * 0.85);
        ctx.globalAlpha = Math.min(0.8, 0.16 + lum * 0.5 + p[3] * 0.06);
        ctx.fillStyle = lift > 0.42 ? COLORS.hi : lum > 0.55 ? COLORS.mid : COLORS.lo;
        var size = lift > 0.42 ? 2.2 : lum > 0.55 ? 1.7 : 1.3;
        ctx.fillRect(sx, sy, size, size);
      }
      ctx.globalAlpha = 1;
      /* one lime measurement on the sweep */
      if (sweep < 1) {
        var lx = w * 0.5 + sweep * scale;
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = COLORS.acc;
        ctx.fillRect(lx, h * 0.16, 1, h * 0.68);
        ctx.globalAlpha = 1;
      }
    }

    function frame(now) {
      if (visible && running && !paused) draw(now);
      if (!reduce) requestAnimationFrame(frame);
    }
    function placeCallouts() {
      var host = canvas.parentElement;
      $$('[data-vx-callout]', host).forEach(function (el) {
        var mobile = el.getAttribute('data-vx-callout-mobile');
        var a = (mobile && innerWidth <= 640 ? mobile : el.getAttribute('data-vx-callout')).split(',');
        el.style.transform = 'translate3d(' + (w * Number(a[0])).toFixed(1) + 'px,' + (h * Number(a[1])).toFixed(1) + 'px,0)';
      });
    }

    if (image.complete && image.naturalWidth) sample();
    else image.addEventListener('load', sample, { once: true });
    addEventListener('resize', function () { resize(); placeCallouts(); });
    var pointer = canvas.closest('.vx-hero');
    if (pointer && !reduce) {
      pointer.addEventListener('pointermove', function (e) {
        var r = pointer.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
    }
    var toggle = $('[data-vx-pause]');
    if (toggle) {
      toggle.addEventListener('click', function () {
        paused = !paused;
        toggle.setAttribute('aria-pressed', String(paused));
        toggle.setAttribute('aria-label', paused ? 'Lanjutkan animasi' : 'Jeda animasi');
        if (paused) draw(performance.now());
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) { start = performance.now(); requestAnimationFrame(frame); }
      }, { rootMargin: '60px' }).observe(canvas);
    }
    resize();
    placeCallouts();
    requestAnimationFrame(frame);
  }

  /* photo / points switch */
  $$('[data-vx-mode]').forEach(function (group) {
    $$('button[data-vx-mode]', group).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('button[data-vx-mode]', group).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        var canvas = $('[data-vx-cloud]');
        var image = $('[data-vx-source]');
        var pointsOn = btn.getAttribute('data-vx-mode') === 'points';
        if (canvas) canvas.classList.toggle('is-off', !pointsOn);
        if (image) image.style.opacity = pointsOn ? '0.32' : '1';
      });
    });
  });

  /* ---------- comparison slider ---------- */
  $$('[data-vx-compare]').forEach(function (stage) {
    var knob = $('[role="slider"]', stage);
    var split = 0.36;
    function set(f) {
      split = Math.max(0.04, Math.min(0.96, f));
      stage.style.setProperty('--split', (split * 100) + '%');
      if (knob) {
        knob.setAttribute('aria-valuenow', Math.round(split * 100));
        knob.setAttribute('aria-valuetext', Math.round(split * 100) + '% tampilan kiri');
      }
    }
    function at(e) {
      var r = stage.getBoundingClientRect();
      set((e.clientX - r.left) / r.width);
    }
    stage.addEventListener('pointerdown', function (e) {
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-drag');
      at(e);
      stage.onpointermove = at;
    });
    stage.addEventListener('pointerup', function () { stage.onpointermove = null; stage.classList.remove('is-drag'); });
    if (knob) {
      knob.addEventListener('keydown', function (e) {
        var step = { ArrowLeft: -0.05, ArrowRight: 0.05, Home: -1, End: 1 }[e.key];
        if (step == null) return;
        e.preventDefault();
        set(Math.abs(step) === 1 ? (step < 0 ? 0.04 : 0.96) : split + step);
      });
    }
    set(0.36);
  });

  /* rails scroll with the keyboard when focused */
  $$('[data-vx-rail]').forEach(function (rail) {
    rail.setAttribute('tabindex', '0');
    rail.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      rail.scrollBy({ left: d * rail.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- live rack from Supabase ---------- */
  function money(n) { return 'Rp' + new Intl.NumberFormat('id-ID').format(Number(n) || 0); }
  function rack() {
    var host = $('#vx-rack');
    var bar = $('#vx-filter');
    if (!host || !window.VSupa) return;
    var filter = 'semua';
    var rows = [];
    var LABELS = {
      buket: 'Buket Snack', jajan: 'Jajan & Cokelat', oli: 'Oli & Cairan',
      sparepart: 'Sparepart', aksesoris: 'Helm & Aksesoris', jasa: 'Jasa Bengkel'
    };
    function label(key) {
      if (LABELS[key]) return LABELS[key];
      return String(key).replace(/[-_]/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    }
    function renderFilters() {
      if (!bar) return;
      bar.textContent = '';
      var categories = [];
      rows.forEach(function (r) {
        var key = String(r.category || 'buket');
        if (categories.indexOf(key) === -1) categories.push(key);
      });
      bar.hidden = categories.length === 0;
      if (categories.indexOf(filter) === -1 && filter !== 'semua') filter = 'semua';
      ['semua'].concat(categories).forEach(function (key) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-vx-filter', key);
        btn.setAttribute('aria-pressed', String(key === filter));
        btn.textContent = key === 'semua' ? 'Semua' : label(key);
        bar.appendChild(btn);
      });
    }
    function render() {
      host.textContent = '';
      var shown = rows.filter(function (r) {
        return filter === 'semua' || String(r.category || 'buket') === filter;
      });
      if (!shown.length) {
        var p = document.createElement('p');
        p.className = 'vx-note';
        p.textContent = 'Belum ada produk. Tambahkan dari dashboard penjual.';
        host.appendChild(p);
        return;
      }
      shown.slice(0, 3).forEach(function (r) {
        var art = document.createElement('div');
        art.className = 'art ticks';
        var img = document.createElement('img');
        img.src = r.image || 'assets/img/placeholder.jpg';
        img.alt = '';
        img.width = 600; img.height = 750; img.loading = 'lazy'; img.decoding = 'async';
        art.appendChild(img);
        var meta = document.createElement('div');
        meta.className = 'meta';
        var name = document.createElement('strong');
        name.textContent = r.name;
        var price = document.createElement('span');
        price.className = 'num';
        price.textContent = money(r.price);
        meta.appendChild(name); meta.appendChild(price);
        var sub = document.createElement('div');
        sub.className = 'sub';
        sub.textContent = 'Stok ' + (r.stock || 0);
        var card = document.createElement('article');
        card.className = 'vx-rack-card';
        card.appendChild(art); card.appendChild(meta); card.appendChild(sub);
        var add = document.createElement('button');
        add.type = 'button';
        add.className = 'btn btn-outline btn-sm';
        add.textContent = 'Tambah';
        add.setAttribute('data-quickadd', r.id);
        card.appendChild(add);
        host.appendChild(card);
      });
    }
    function update(data) {
      rows = data || [];
      renderFilters();
      render();
    }
    if (bar) {
      bar.addEventListener('click', function (event) {
        var btn = event.target.closest('button[data-vx-filter]');
        if (!btn || !bar.contains(btn)) return;
        filter = btn.getAttribute('data-vx-filter');
        Array.prototype.forEach.call(bar.querySelectorAll('button[data-vx-filter]'), function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        render();
      });
    }
    document.addEventListener('npx:catalog-change', function () {
      Promise.resolve(window.VSupa.getProducts()).then(update).catch(function () {});
    });
    window.VSupa.ready.then(function () { return window.VSupa.getProducts(); }).then(update);
  }

  /* ---------- scanned wordmark in the mast ---------- */
  function mast() {
    var host = $('[data-vx-mast]');
    if (!host || !host.querySelector('canvas')) return;
    var canvas = host.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var word = host.getAttribute('data-vx-mast') || 'NPX';
    var dots = [];
    function build() {
      var w = host.clientWidth, h = host.clientHeight;
      if (w < 8 || h < 8) return;
      canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var off = document.createElement('canvas');
      off.width = w; off.height = h;
      var g = off.getContext('2d');
      var font = token('--font-display');
      g.font = '200 100px ' + font;
      var size = Math.min(h * 1.25, (100 * w) / Math.max(1, g.measureText(word).width));
      g.font = '200 ' + size + 'px ' + font;
      g.textBaseline = 'alphabetic';
      g.fillStyle = COLORS.ink;
      g.fillText(word, -size * 0.03, h * 0.94);
      var d;
      try { d = g.getImageData(0, 0, w, h).data; } catch (err) { return; }
      var step = w < 700 ? 3.4 : 4.6;
      dots = [];
      var seed = 77;
      for (var y = 0; y < h; y += step) {
        for (var x = 0; x < w; x += step) {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          var jx = x + ((seed % 100) / 100 - 0.5) * step * 0.4;
          var jy = y + (((seed >> 8) % 100) / 100 - 0.5) * step * 0.3;
          var ix = Math.floor(jx), iy = Math.floor(jy);
          if (ix < 0 || iy < 0 || ix >= w || iy >= h) continue;
          if (d[(iy * w + ix) * 4 + 3] > 120) dots.push([jx, jy, (seed % 100) / 100]);
        }
      }
    }
    function paint() {
      var w = host.clientWidth, h = host.clientHeight;
      ctx.clearRect(0, 0, w, h);
      if (!dots.length) return;
      var sx = w * 0.55;
      dots.forEach(function (p) {
        var k = 1 - p[1] / h;
        var d = sx - p[0];
        var lit = d >= 0 ? 0.55 * Math.exp(-d / 12) + 0.3 * Math.exp(-d / 160) : Math.exp(d / 4);
        ctx.globalAlpha = Math.min(1, 0.35 + lit * 0.6);
        ctx.fillStyle = lit > 0.45 ? COLORS.hi : COLORS.mid;
        var s = 1.1 + p[2] * 0.8 + lit;
        ctx.fillRect(p[0], p[1], s, s);
      });
      ctx.globalAlpha = 1;
    }
    function run() {
      build(); paint();
      host.classList.add('is-on');
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
    else run();
    addEventListener('resize', run);
  }

  /* a quiet crosshair on the product stage */
  $$('.pdp-art-stage').forEach(function (stage) {
    if (reduce) return;
    var cross = document.createElement('span');
    cross.setAttribute('aria-hidden', 'true');
    cross.style.cssText = 'position:absolute;width:56px;height:56px;pointer-events:none;opacity:0;transition:opacity var(--dur-short);z-index:2';
    var a = document.createElement('i');
    var b = document.createElement('i');
    a.style.cssText = 'position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--color-accent)';
    b.style.cssText = 'position:absolute;top:50%;left:0;right:0;height:1px;background:var(--color-accent)';
    cross.appendChild(a); cross.appendChild(b);
    stage.appendChild(cross);
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      cross.style.opacity = '0.7';
      cross.style.transform = 'translate3d(' + (e.clientX - r.left - 28) + 'px,' + (e.clientY - r.top - 28) + 'px,0)';
    });
    stage.addEventListener('pointerleave', function () { cross.style.opacity = '0'; });
  });

  /* the instrument keeps no emoji as icons */
  function stripEmoji(root) {
    if (!root || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var v = n.nodeValue;
      if (!v) return;
      var out = v.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '').trim();
      if (out !== v) n.nodeValue = out;
    });
  }

  function init() {
    stripEmoji(document.body);
    mountCloud();
    rack();
    mast();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
