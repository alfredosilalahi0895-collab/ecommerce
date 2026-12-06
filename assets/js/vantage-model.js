/* NPX hero: box pengiriman sebagai model 3D low-poly.
   Renderer kecil tanpa library — karton terbuka yang bisa diisi produk apa pun,
   bisa diputar dengan geser/panah, dan punya tampilan kerangka titik. */
(function () {
  'use strict';

  var canvas = document.querySelector('[data-vx-model-canvas]');
  var stage = canvas && canvas.parentElement;
  if (!canvas || !stage || !canvas.getContext) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = canvas.getContext('2d');
  var DPR = Math.min(devicePixelRatio || 1, 2);
  var w = 0, h = 0, unit = 160;

  var yaw = 0.12, pitch = -0.14, targetYaw = 0.12, targetPitch = -0.14;
  var mode = 'solid', paused = reduce, dragging = false, visible = true, dirty = true;
  var lastX = 0, lastY = 0, lastTime = 0;

  function shade(hex, factor) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, Math.round(((n >> 16) & 255) * factor));
    var g = Math.min(255, Math.round(((n >> 8) & 255) * factor));
    var b = Math.min(255, Math.round((n & 255) * factor));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  var vertices = [], faces = [], rims = [];

  function addBox(cx, cy, cz, sx, sy, sz, rotateY, rotateZ, color, rotateX) {
    var local = [];
    for (var zi = -1; zi <= 1; zi += 2) {
      for (var yi = -1; yi <= 1; yi += 2) {
        for (var xi = -1; xi <= 1; xi += 2) {
          local.push([xi * sx / 2, yi * sy / 2, zi * sz / 2]);
        }
      }
    }
    var base = vertices.length;
    var cyaw = Math.cos(rotateY), syaw = Math.sin(rotateY);
    var cz0 = Math.cos(rotateZ), sz0 = Math.sin(rotateZ);
    var crx = Math.cos(rotateX || 0), srx = Math.sin(rotateX || 0);
    local.forEach(function (p) {
      var y0 = p[1] * crx - p[2] * srx;
      var z0 = p[1] * srx + p[2] * crx;
      var x = p[0] * cyaw + z0 * syaw;
      var z = -p[0] * syaw + z0 * cyaw;
      var y = y0 * cz0 - x * sz0;
      x = y0 * sz0 + x * cz0;
      vertices.push([cx + x, cy + y, cz + z]);
    });
    var quads = [
      [0, 1, 3, 2, 0.6], [4, 6, 7, 5, 0.78], [0, 4, 5, 1, 0.9],
      [2, 3, 7, 6, 0.72], [0, 2, 6, 4, 0.8], [1, 5, 7, 3, 1]
    ];
    quads.forEach(function (q) {
      faces.push({
        idx: [base + q[0], base + q[1], base + q[2], base + q[3]],
        color: shade(color, q[4])
      });
    });
  }

  function buildParcel() {
    var kraft = '#b98452', dark = '#8c5e36', light = '#d6a775';

    /* Dasar dan empat dinding karton. */
    addBox(0, -0.22, 0, 1.5, 0.09, 1.1, 0, 0, dark);
    addBox(0, 0.20, 0.53, 1.5, 0.86, 0.08, 0, 0, kraft);
    addBox(0, 0.20, -0.53, 1.5, 0.86, 0.08, 0, 0, dark);
    addBox(0.71, 0.20, 0, 0.08, 0.86, 1.1, 0, 0, light);
    addBox(-0.71, 0.20, 0, 0.08, 0.86, 1.1, 0, 0, kraft);

    /* Empat flap dibuka ke luar. */
    addBox(0, 0.70, 0.70, 1.5, 0.56, 0.06, 0, 0, light, 0.95);
    addBox(0, 0.70, -0.70, 1.5, 0.56, 0.06, 0, 0, kraft, -0.95);
    addBox(0.82, 0.70, 0, 0.56, 0.56, 1.1, 0, 0.95, kraft);
    addBox(-0.82, 0.70, 0, 0.56, 0.56, 1.1, 0, -0.95, light);

    /* Garis tepi atas: batas bukaan box. */
    var rimBase = vertices.length;
    [[-0.71, 0.63, -0.53], [0.71, 0.63, -0.53],
     [0.71, 0.63, 0.53], [-0.71, 0.63, 0.53]].forEach(function (p) {
      vertices.push(p);
    });
    rims.push([rimBase, rimBase + 1, rimBase + 2, rimBase + 3, rimBase]);

    /* Isi yang menyembul: box bisa membawa produk apa pun. */
    addBox(0.10, 0.30, 0.08, 0.34, 0.58, 0.14, 0.3, -0.35, '#ff6b1a');
    addBox(-0.30, 0.18, -0.12, 0.30, 0.34, 0.18, -0.4, 0.2, '#2f7ce0');

    /* Lakban asam dan label pengiriman. */
    addBox(0, 0.20, 0.58, 0.16, 0.86, 0.03, 0, 0, '#c9ff3d');
    addBox(-0.35, 0.10, 0.59, 0.48, 0.28, 0.03, 0, 0, '#f4ebd6');
    addBox(-0.35, 0.19, 0.61, 0.34, 0.05, 0.02, 0, 0, '#c9ff3d');
  }
  buildParcel();

  function project(p) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var x = p[0] * cy + p[2] * sy;
    var z = -p[0] * sy + p[2] * cy;
    var y = p[1] * cp - z * sp;
    z = p[1] * sp + z * cp;
    var s = 6 / (6 - z);
    return [w * 0.5 + x * s * unit, h * 0.62 - y * s * unit, z];
  }

  function drawFloor() {
    var floorY = h * 0.88;
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(150, 128, 170, 0.28)';
    [0.45, 0.78, 1.1].forEach(function (r) {
      ctx.beginPath();
      ctx.ellipse(w * 0.5, floorY, r * unit, r * unit * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - unit * 1.25, floorY);
    ctx.lineTo(w * 0.5 + unit * 1.25, floorY);
    ctx.stroke();
  }

  function drawRim(points) {
    rims.forEach(function (ring) {
      ctx.beginPath();
      ring.forEach(function (index, i) {
        var p = points[index];
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      });
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(244, 235, 214, 0.45)';
      ctx.stroke();
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    drawFloor();
    var points = vertices.map(project);

    if (mode === 'points') {
      ctx.lineWidth = 1;
      faces.forEach(function (f) {
        for (var i = 0; i < 4; i++) {
          var a = points[f.idx[i]], b = points[f.idx[(i + 1) % 4]];
          var depth = (a[2] + b[2]) / 2;
          ctx.strokeStyle = depth > 0.4 ? 'rgba(201, 255, 61, 0.5)' : 'rgba(255, 138, 61, 0.22)';
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
      });
      points.forEach(function (p) {
        var z = p[2];
        var size = 2 + Math.max(0, z) * 1.8;
        ctx.globalAlpha = 0.55 + Math.min(0.45, Math.max(0, z) * 0.3);
        ctx.fillStyle = z > 0.45 ? '#c9ff3d' : z > 0 ? '#ff8a3d' : '#9a8bab';
        ctx.fillRect(p[0] - size / 2, p[1] - size / 2, size, size);
      });
      ctx.globalAlpha = 1;
      drawRim(points);
      return;
    }

    var ordered = faces.map(function (f) {
      var z = (points[f.idx[0]][2] + points[f.idx[1]][2] +
        points[f.idx[2]][2] + points[f.idx[3]][2]) / 4;
      return { face: f, depth: z };
    }).sort(function (a, b) { return a.depth - b.depth; });

    ordered.forEach(function (item) {
      var idx = item.face.idx;
      ctx.beginPath();
      ctx.moveTo(points[idx[0]][0], points[idx[0]][1]);
      for (var i = 1; i < idx.length; i++) ctx.lineTo(points[idx[i]][0], points[idx[i]][1]);
      ctx.closePath();
      ctx.fillStyle = item.face.color;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(20, 12, 26, 0.5)';
      ctx.stroke();
    });
    drawRim(points);
  }

  function resize() {
    var rect = stage.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * DPR);
    canvas.height = Math.round(h * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    unit = Math.min(w * 0.32, h * 0.35);
    dirty = true;
  }

  function frame(now) {
    var dt = Math.min(48, now - lastTime || 16);
    lastTime = now;
    if (visible) {
      var moving = !paused && !dragging && !reduce;
      if (moving) targetYaw += dt * 0.00035;
      yaw += (targetYaw - yaw) * 0.12;
      pitch += (targetPitch - pitch) * 0.12;
      if (moving || dirty || dragging) {
        draw();
        dirty = false;
      }
    }
    requestAnimationFrame(frame);
  }

  canvas.addEventListener('pointerdown', function (e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    stage.classList.add('is-touched');
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    targetYaw += (e.clientX - lastX) * 0.01;
    targetPitch = Math.max(-0.5, Math.min(0.5, targetPitch + (e.clientY - lastY) * 0.006));
    lastX = e.clientX;
    lastY = e.clientY;
    dirty = true;
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (name) {
    canvas.addEventListener(name, function () { dragging = false; });
  });
  canvas.addEventListener('keydown', function (e) {
    var step = 0.16;
    if (e.key === 'ArrowLeft') targetYaw -= step;
    else if (e.key === 'ArrowRight') targetYaw += step;
    else if (e.key === 'ArrowUp') targetPitch = Math.max(-0.5, targetPitch - step / 2);
    else if (e.key === 'ArrowDown') targetPitch = Math.min(0.5, targetPitch + step / 2);
    else if (e.key === 'Home') { targetYaw = 0.12; targetPitch = -0.14; }
    else return;
    e.preventDefault();
    stage.classList.add('is-touched');
    dirty = true;
  });

  var modeGroup = document.querySelector('[data-vx-render]');
  if (modeGroup) {
    Array.prototype.forEach.call(modeGroup.querySelectorAll('button[data-vx-render]'), function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-vx-render');
        Array.prototype.forEach.call(modeGroup.querySelectorAll('button[data-vx-render]'), function (other) {
          other.setAttribute('aria-pressed', String(other === btn));
        });
        dirty = true;
      });
    });
    var pause = modeGroup.querySelector('[data-vx-pause-model]');
    if (pause) {
      pause.textContent = paused ? 'Lanjut' : 'Jeda';
      pause.setAttribute('aria-pressed', String(paused));
      pause.addEventListener('click', function () {
        paused = !paused;
        pause.textContent = paused ? 'Lanjut' : 'Jeda';
        pause.setAttribute('aria-pressed', String(paused));
        dirty = true;
      });
    }
  }

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else addEventListener('resize', resize);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) dirty = true;
    }, { rootMargin: '60px' }).observe(canvas);
  }
  resize();
  requestAnimationFrame(frame);
})();
