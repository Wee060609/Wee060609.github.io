/* ==========================================================================
   精修 E · 首屏细纹光（仅首页首屏）
   - 暖白纸面上的一片浅蓝灰斜纹：从右上斜掠到字标背后，疏密有变化，问候语附近渐淡
   - 鼠标（精细指针）靠近：约 140–200px 范围细纹轻轻转向、亮起，离开后延迟归位
   - 蓝点落到 i 时：纹理从落点向外回应一次（HeroLight.pulseAtDot）
   - 手机：轻扫 / 点按只是一次性回应，不吸走滚动（pointer-events: none 画布）
   - 复用 W6.frame 调度；离屏、切后台、离开首页、减少动效时停止刷新（只留静止一帧）
   ========================================================================== */
(function () {
  'use strict';
  var ST = { hero: null, cv: null, ctx: null, w: 0, h: 0, dpr: 1, slats: [], greet: null,
             ptr: null, cur: { x: 0, y: 0, a: 0 }, pulses: [], frameFn: null, running: false, visible: true,
             reduce: false, bound: false, lastT: 0, rect: null, raf: 0, frames: 0, hoverCap: null };
  var fineMq = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function isReduced() { return !!(reduceMq && reduceMq.matches); }

  /* 背景遮罩：右上主云 + 向字标背后延伸的第二云；问候语、边缘、底部渐淡 */
  function maskAt(x, y, st) {
    var w = st.w, h = st.h, nx = x / w, ny = y / h;
    var e1 = 1 - Math.pow((nx - 0.74) / 0.46, 2) - Math.pow((ny - 0.26) / 0.44, 2);
    var e2 = 1 - Math.pow((nx - 0.56) / 0.42, 2) - Math.pow((ny - 0.56) / 0.38, 2);
    var m = Math.max(0, e1) * 0.95 + Math.max(0, e2) * 0.72;
    m = clamp(m, 0, 1);
    var gf = 1;
    var g = st.greet;
    if (g) {
      var gdx = (x - g.cx) / g.rx, gdy = (y - g.cy) / g.ry;
      var gd = Math.sqrt(gdx * gdx + gdy * gdy);
      gf = 0.10 + 0.90 * smooth(0.58, 1.45, gd);
    }
    var bfade = 1 - 0.88 * smooth(0.80, 0.97, ny);
    var lfade = smooth(0.04, 0.22, nx);
    var tfade = smooth(0.0, 0.05, ny);
    return clamp(m * gf * bfade * lfade * tfade * 1.12, 0, 1);
  }

  function build(st) {
    var w = st.w, h = st.h;
    var ang = (112 + (w < 600 ? 4 : 0)) * Math.PI / 180;
    var dx = Math.cos(ang), dy = Math.sin(ang);
    var nx = -dy, ny = dx;
    var cx = w * 0.72, cy = h * 0.27;
    var mobile = w < 600;
    var baseStep = mobile ? 8.6 : 11.4;
    var span = Math.max(w, h) * (mobile ? 0.62 : 0.50);
    var halfLen = Math.hypot(w, h) * 0.56;
    var N = mobile ? 16 : 22;
    var slats = [];
    var u = -span;
    var idx = 0;
    while (u < span) {
      var step = baseStep * (0.68 + 0.70 * hash(idx * 3.31 + 1.7));
      u += step * 0.5;
      var pts = [], alphas = [];
      for (var j = 0; j <= N; j++) {
        var s = -halfLen + (2 * halfLen) * (j / N);
        var x = cx + dx * s + nx * u;
        var y = cy + dy * s + ny * u;
        pts.push(x, y);
        alphas.push(maskAt(x, y, st));
      }
      if (Math.max.apply(null, alphas) > 0.012) {
        var bright = 0.72 + 0.46 * hash(idx * 7.13 + 4.2);
        slats.push({ pts: pts, a: alphas, b: bright, w: (mobile ? 1.0 : 1.15) + 0.35 * hash(idx * 5.7) });
      }
      u += step * 0.5;
      idx++;
    }
    st.slats = slats;
  }

  function resize() {
    var st = ST;
    if (!st.hero || !st.cv) return;
    var rect = st.hero.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    st.rect = rect; st.w = w; st.h = h; st.dpr = dpr;
    st.cv.width = Math.round(w * dpr);
    st.cv.height = Math.round(h * dpr);
    st.cv.style.width = w + 'px';
    st.cv.style.height = h + 'px';
    var g = st.hero.querySelector('.hero__greet');
    if (g) {
      var gr = g.getBoundingClientRect();
      var gx = gr.left - rect.left + gr.width / 2;
      var gy = gr.top - rect.top + gr.height / 3;
      var rx = Math.max(w * 0.34, gr.width * 0.72);
      var ry = Math.max(64, gr.height * 1.9);
      st.greet = { cx: gx, cy: gy, rx: rx, ry: ry };
    } else st.greet = null;
    build(st);
    st.visible = true;
    drawFrame(0, true);
  }

  function transformPoint(st, x, y, pulsesOut) {
    var px = x, py = y;
    var boost = 0, push = 0;
    var c = st.cur;
    if (c.a > 0.002) {
      var vx = x - c.x, vy = y - c.y;
      var d2 = vx * vx + vy * vy;
      var sig = 74;
      var wgt = Math.exp(-d2 / (2 * sig * sig)) * c.a;
      if (wgt > 0.002) {
        var ang = 0.44 * wgt; /* 局部轻轻转向（最大约 25°） */
        var ca = Math.cos(ang), sa = Math.sin(ang);
        var rx = vx * ca - vy * sa, ry = vx * sa + vy * ca;
        var len = Math.sqrt(d2) || 1;
        var rad = wgt * 5.0;
        px = c.x + rx + (vx / len) * rad;
        py = c.y + ry + (vy / len) * rad;
        boost += 0.135 * wgt;
      }
    }
    for (var i = 0; i < pulsesOut.length; i++) {
      var p = pulsesOut[i];
      var ux = x - p.x, uy = y - p.y;
      var dd = Math.sqrt(ux * ux + uy * uy) || 1;
      var ring = Math.exp(-Math.pow((dd - p.r) / 46, 2)) * p.s;
      if (ring > 0.004) {
        boost += 0.20 * ring;
        var pr = ring * 7.0;
        px += (ux / dd) * pr;
        py += (uy / dd) * pr;
      }
    }
    return [px, py, boost];
  }

  function drawFrame(dt, force) {
    var st = ST;
    if (!st.ctx) return;
    var ctx = st.ctx, dpr = st.dpr, w = st.w, h = st.h;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    /* 推进脉冲（从落点向外一次） */
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    for (var k = st.pulses.length - 1; k >= 0; k--) {
      var p = st.pulses[k];
      var t = clamp((now - p.t0) / p.dur, 0, 1);
      var e = 1 - Math.pow(1 - t, 3);
      p.r = p.maxR * e;
      p.s = Math.pow(1 - t, 1.35);
      if (t >= 1) st.pulses.splice(k, 1);
    }

    var slats = st.slats, cur = st.cur;
    for (var i = 0; i < slats.length; i++) {
      var sl = slats[i];
      var pts = sl.pts, al = sl.a, n = al.length;
      var prevX = 0, prevY = 0, prevA = 0;
      for (var j = 0; j < n; j++) {
        var x = pts[j * 2], y = pts[j * 2 + 1];
        var base = al[j] * sl.b;
        if (base < 0.006 && cur.a < 0.01 && st.pulses.length === 0) { prevA = 0; continue; }
        var tr = transformPoint(st, x, y, st.pulses);
        var tx = tr[0], ty = tr[1], boost = tr[2];
        var amp = base * 0.095 + boost * Math.max(0.35, al[j]) * sl.b;
        amp = Math.min(0.27, amp);
        if (j > 0 && prevA > 0.006 && amp > 0.007) {
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(tx, ty);
          ctx.lineWidth = sl.w;
          ctx.strokeStyle = 'rgba(78,104,156,' + amp.toFixed(3) + ')';
          ctx.stroke();
        }
        prevX = tx; prevY = ty; prevA = amp;
      }
    }
    st.frames++;
  }

  function easePointer() {
    var st = ST;
    var t = st.ptr;
    var c = st.cur;
    if (t) {
      if (!c.a) { c.x = t.x; c.y = t.y; }
      c.x += (t.x - c.x) * 0.24;
      c.y += (t.y - c.y) * 0.24;
      c.a += (1 - c.a) * 0.22;
    } else {
      c.a += (0 - c.a) * 0.12;
      if (c.a < 0.004) c.a = 0;
    }
    if (t) {
      if (Math.abs(t.x - c.x) < 0.25) c.x = t.x;
      if (Math.abs(t.y - c.y) < 0.25) c.y = t.y;
      if (c.a > 0.995) c.a = 1;
    }
  }

  function frame(t, dtMs) {
    var st = ST;
    st.lastT = t || 0;
    easePointer();
    drawFrame(dtMs || 16, false);
    var c = st.cur;
    var moving = !!(st.ptr || c.a > 0.003 || st.pulses.length);
    var settled = !st.pulses.length && ((st.ptr && c.a >= 1 && Math.abs(st.ptr.x - c.x) < 0.25 && Math.abs(st.ptr.y - c.y) < 0.25) || (!st.ptr && c.a === 0));
    if (!moving || settled || st.reduce || !st.visible || document.hidden) {
      stopLoop();
      if (settled || !moving) drawFrame(0, true);
    }
  }

  function startLoop() {
    var st = ST;
    if (st.running || st.reduce || !st.visible || document.hidden || !st.ctx) return;
    st.running = true;
    if (window.W6 && W6.frame) { st.frameFn = st.frameFn || frame; W6.frame.add(st.frameFn); }
    else {
      var tick = function (t) {
        if (!st.running) return;
        st.raf = requestAnimationFrame(tick);
        frame(t, 16);
      };
      st.raf = requestAnimationFrame(tick);
    }
  }
  function stopLoop() {
    var st = ST;
    if (!st.running) return;
    st.running = false;
    if (window.W6 && W6.frame && st.frameFn) W6.frame.remove(st.frameFn);
    if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
  }

  function heroInView() {
    var st = ST;
    if (!st.hero || !st.hero.isConnected) return false;
    var hv = document.getElementById('homeView');
    if ((hv && hv.hidden) || document.body.classList.contains('is-detail')) return false;
    if (!st.rect) st.rect = st.hero.getBoundingClientRect();
    return st.rect.bottom > 60 && st.rect.top < (window.innerHeight || 0) * 0.72;
  }

  function setPointer(clientX, clientY) {
    var st = ST;
    if (!st.rect) st.rect = st.hero.getBoundingClientRect();
    var x = clientX - st.rect.left, y = clientY - st.rect.top;
    if (x < -40 || x > st.w + 40 || y < -40 || y > st.h + 40) { st.ptr = null; return; }
    st.ptr = { x: x, y: y };
    startLoop();
  }
  function clearPointer() { ST.ptr = null; startLoop(); }

  function pulseAt(x, y, maxR, dur) {
    var st = ST;
    if (st.reduce || !st.hero) return;
    if (!st.rect) st.rect = st.hero.getBoundingClientRect();
    if (st.pulses.length > 2) st.pulses.shift();
    st.pulses.push({ x: x, y: y, t0: (window.performance && performance.now) ? performance.now() : Date.now(), dur: dur || 820, maxR: maxR || 270, r: 0, s: 1 });
    if (!st.visible) { st.visible = true; }
    startLoop();
  }
  function pulseAtDot() {
    var st = ST;
    if (!st.hero) return;
    var dot = st.hero.querySelector('.wm-i-dot');
    if (!dot) return;
    if (!st.rect) st.rect = st.hero.getBoundingClientRect();
    var r = dot.getBoundingClientRect();
    pulseAt(r.left - st.rect.left + r.width / 2, r.top - st.rect.top + r.height / 2, Math.max(st.w * 0.46, 320), 900);
  }

  function onPtrMove(e) {
    var st = ST;
    if (e.pointerType !== 'mouse') return;
    if (!st.hero || document.body.classList.contains('intro-open')) { clearPointer(); return; }
    if (window.__willaHomeActive === false) { clearPointer(); return; }
    if (!heroInView()) { if (st.ptr) clearPointer(); return; }
    setPointer(e.clientX, e.clientY);
  }
  function onTouchDown(e) {
    var st = ST;
    if (e.pointerType === 'mouse' || !st.hero || document.body.classList.contains('intro-open')) return;
    if (!heroInView()) return;
    if (!st.rect) st.rect = st.hero.getBoundingClientRect();
    var x = e.clientX - st.rect.left, y = e.clientY - st.rect.top;
    if (x < 0 || y < 0 || x > st.w || y > st.h) return;
    pulseAt(x, y, 230, 720);
  }
  function onTouchMove(e) {
    var st = ST;
    if (e.pointerType === 'mouse' || !st.hero || document.body.classList.contains('intro-open')) return;
    if (!st.rect) st.rect = st.hero.getBoundingClientRect();
    var x = e.clientX - st.rect.left, y = e.clientY - st.rect.top;
    if (x < 0 || y < 0 || x > st.w || y > st.h) return;
    st.ptr = { x: x, y: y };
    startLoop();
  }
  function onTouchUp(e) {
    var st = ST;
    if (e.pointerType === 'mouse') return;
    st.ptr = null; startLoop();
  }
  function onScroll() {
    var st = ST;
    if (!st.hero) return;
    st.rect = st.hero.getBoundingClientRect();
    var vis = heroInView();
    if (!vis && st.visible) { st.visible = false; st.ptr = null; stopLoop(); }
    else if (vis && !st.visible) { st.visible = true; drawFrame(0, true); }
  }
  function onVis() {
    var st = ST;
    if (document.hidden) { stopLoop(); }
    else if ((st.ptr || st.pulses.length) && st.visible) startLoop();
  }

  function bindEvents() {
    if (ST.bound) return;
    ST.bound = true;
    window.addEventListener('pointermove', onPtrMove, { passive: true });
    document.addEventListener('mouseleave', clearPointer);
    window.addEventListener('blur', clearPointer);
    ST.hero.addEventListener('pointerdown', onTouchDown, { passive: true });
    ST.hero.addEventListener('pointermove', onTouchMove, { passive: true });
    window.addEventListener('pointerup', onTouchUp, { passive: true });
    window.addEventListener('pointercancel', onTouchUp, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { resize(); }, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    if (reduceMq && reduceMq.addEventListener) reduceMq.addEventListener('change', function () {
      ST.reduce = isReduced();
      ST.pulses = []; ST.ptr = null; ST.cur.a = 0;
      if (ST.reduce) stopLoop();
      drawFrame(0, true);
    });
  }

  function init(homeEl) {
    var st = ST;
    st.hero = (homeEl || document).querySelector('.hero');
    if (!st.hero) return;
    st.cv = st.hero.querySelector('.hero__light');
    if (!st.cv || !st.cv.getContext) return;
    st.ctx = st.cv.getContext('2d');
    st.reduce = isReduced();
    st.pulses = []; st.ptr = null; st.cur = { x: 0, y: 0, a: 0 }; st.frames = 0;
    st.visible = heroInView();
    bindEvents();
    resize();
    startLoop();
  }
  function destroy() {
    var st = ST;
    st.pulses = []; st.ptr = null; st.cur.a = 0; stopLoop();
  }

  window.HeroLight = {
    init: init, destroy: destroy, pulseAtDot: pulseAtDot, pulseAt: pulseAt,
    _state: function () {
      var st = ST;
      return { running: st.running, frames: st.frames, w: st.w, h: st.h, slats: st.slats.length,
               ptr: st.ptr && { x: Math.round(st.ptr.x), y: Math.round(st.ptr.y) },
               cur: { x: Math.round(st.cur.x), y: Math.round(st.cur.y), a: +st.cur.a.toFixed(3) },
               pulses: st.pulses.length, visible: st.visible, reduce: st.reduce };
    }
  };
})();