/* ==========================================================================
   第 5 轮交互模块（R5）
   1) 公众号长图墙（Drift Wall）+ 独立长图阅读层  →  #wxWallApp（#/detail/ai/wechat）
   2) 产业调研「编辑式目录」预览联动             →  #reportIndex（#/detail/ai/report）
   3) 论文研读「编辑式目录」预览联动             →  #paperIndex（#/detail/ai/paper）
   4) UE / Unity 实验「索引 + 预览」与视频切换   →  #engIndex（#/detail/ai/engine）
   对外：window.R5 = { mount(root), unmount(), isReaderOpen() }
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function prefersReduce() { return !!(reduceMq && reduceMq.matches); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function mod(n, m) { return ((n % m) + m) % m; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function on(target, type, fn, opts) {
    target.addEventListener(type, fn, opts || false);
    return function () { target.removeEventListener(type, fn, opts || false); };
  }
  function fmtDate(d) { return String(d || '').replace(/-/g, '.'); }

  var state = { wx: null, rep: null, pap: null, eng: null, readerEl: null, readerCleanup: [] };

  /* ======================================================================
     一、公众号长图墙 Drift Wall
     ====================================================================== */
  var BASE_W = [136,158,124,162,143,128,157,141,152,127,154,133];
  var BASE_SPEED = [12,18,14,16,20,13,17,15,18,14,19,16];
  var BASE_START = [65,120,270,25,103,350,55,145,24,240,90,170];
  var GAP = 16, CAP_H = 27;

  function mountWechat(host) {
    var data = window.WX_WALL;
    if (!data || !data.items || !data.items.length) return;
    var items = data.items;
    var byId = {};
    items.forEach(function (it) { byId[it.id] = it; });

    var st = {
      host: host, items: items, byId: byId,
      mobile: window.matchMedia('(max-width: 900px)').matches,
      reduce: prefersReduce(),
      mode: '', userPaused: prefersReduce(), hover: false, focusIn: false, inView: false, dragging: false, readerOpen: false,
      raf: 0, lastT: 0, cols: [], panX: 0, panDefault: 0, panMin: 0, panMax: 0, canvasW: 0, viewW: 0,
      inertia: null, drag: null, suppressClickUntil: 0, io: null,
      canvasPane: null, canvasEl: null, trackEl: null, flowPane: null, listPane: null,
      barEl: null, pauseBtn: null, freebar: null,
      flowEnterY: 0, timers: [], offs: [], reader: null,
      hoverEnter: null
    };
    state.wx = st;

    /* ---------- 骨架 ---------- */
    host.innerHTML =
      '<div class="wxw__bar"><button type="button" data-wx-pause aria-pressed="false">暂停漂移</button></div>'+
      '<div class="wxw__pane wxw__pane--canvas" data-wx-pane="canvas">'+
        '<div class="wxw__canvas" data-wx-canvas tabindex="-1" aria-label="27 篇校园推文，拖动浏览，点击阅读">'+
        '<div class="wxw__track" data-wx-track></div></div></div>';
    st.barEl = host.querySelector('.wxw__bar');
    st.pauseBtn = host.querySelector('[data-wx-pause]');
    st.canvasPane = host.querySelector('[data-wx-pane="canvas"]');
    st.canvasEl = host.querySelector('[data-wx-canvas]');
    st.trackEl = host.querySelector('[data-wx-track]');
    buildCanvas(st);
    bindWechat(st);
    WillaPress.mount(host, function (id, trigger) { openReader(st, id, trigger); });

    setMode(st, 'canvas');
  }

  /* ----- 卡片（共用：长图墙 / 双列 / 列表） ----- */
  function cardHTML(it, opts) {
    opts = opts || {};
    var cap = '<span class="wxw__cap"><b>' + esc(it.no) + '</b><span>' + (pressRole(it) ? esc(pressRole(it)) + ' · ' : '') + esc(fmtDate(it.date)) + '</span></span>';
    if (opts.noCap) cap = '';
    return '<button type="button" class="wxw__card" data-wx-id="' + it.id + '" aria-label="打开长图阅读：' + esc(it.no + ' ' + it.title) + '">' +
      '<img src="' + it.prev + '" width="' + it.prevW + '" height="' + it.prevH + '" alt="' + esc(it.no + ' ' + it.title + '（整张长图缩略）') + '" loading="lazy" decoding="async" draggable="false">' +
      cap +
    '</button>';
  }

  /* ----- 长图墙列（按实际高度贪心分配，避免重叠） ----- */
  function buildCanvas(st) {
    var scale=Math.max(.68,innerWidth/1510);
    var gap=st.mobile?9:16;
    st.scale = scale; st.gap = gap;
    var cols = BASE_W.map(function (w, i) {
      return {
        i: i, w: Math.round(w * scale), items: [], totalH: 0, off: 0,
        speed: BASE_SPEED[i] * (i%2 ? -1 : 1),
        initOff: Math.round(BASE_START[i] * scale)
      };
    });
    var first = [22,15,10,14,23,27,17,9,26,6,19,8];
    var order = first.map(function(id){return st.byId[id];}).filter(Boolean).concat(st.items.filter(function(it){return !first.includes(it.id);}));
    order.forEach(function (it) {
      var best = cols[0];
      for (var k = 1; k < cols.length; k++) if (cols[k].totalH < best.totalH) best = cols[k];
      var h = Math.round(it.prevH * best.w / it.prevW);
      best.items.push(it);
      best.totalH += h + gap;
    });
    var html = '';
    cols.forEach(function (c) {
      var seq = '';
      c.items.forEach(function (it) { seq += cardHTML(it,{noCap:true}); });
      var copies=Math.max(2,Math.ceil((innerHeight+40)/c.totalH)+1);
      html += '<div class="wxw__col" style="width:' + c.w + 'px" data-wx-col="' + c.i + '">' +
        '<div class="wxw__seq">' + seq + '</div>'+('<div class="wxw__seq" aria-hidden="true">'+seq+'</div>').repeat(copies-1)+'</div>';
    });
    st.trackEl.innerHTML = html;
    st.canvasW = cols.reduce(function (s, c) { return s + c.w; }, 0) + gap * (cols.length - 1);
    st.trackEl.style.width = st.canvasW + 'px';
    st.trackEl.style.gap = gap + 'px';
    st.trackEl.style.setProperty('--wx-gap',gap+'px');
    st.cols = cols.map(function (c) {
      var el = st.trackEl.querySelector('[data-wx-col="' + c.i + '"]');
      var seqEls = el.querySelectorAll('.wxw__seq');
      el.querySelectorAll('[aria-hidden] button').forEach(function(b){ b.tabIndex=-1; });
      seqEls.forEach(function(part){part.style.height=c.totalH+'px';part.querySelectorAll('button').forEach(function(btn,idx){
        var it=c.items[idx];btn.style.height=Math.round(it.prevH*c.w/it.prevW)+'px';
      });});
      c.off = mod(c.initOff, c.totalH);
      /* 第二份序列撑满循环，保证首尾无缝 */
      return { i: c.i, w: c.w, items: c.items, totalH: c.totalH, off: c.off, speed: c.speed, initOff: mod(c.initOff, c.totalH), seqEls: seqEls };
    });
  }
  function pressRole(it) {
    if (it.note) return '';
    return it.roles.map(function (r) {
      return r.indexOf('海报')>=0 ? '设计' : (r === '图片' ? '摄影' : r);
    }).join(' / ');
  }
  /* ----- 位移应用 ----- */
  function applyTransforms(st) {
    // Wrap only columns that have fully left the viewport. This keeps a continuous surface on wide drags.
    var period=st.canvasW+st.gap;
    var left=st.panX;
    for(var j=0;j<st.cols.length;j++){
      var col=st.cols[j],wrap=Math.floor((left+col.w+st.gap)/period);
      var shift=-wrap*period;
      if(shift!==col.shift){col.seqEls[0].parentNode.style.transform='translateX('+shift+'px)';col.shift=shift;}
      left+=col.w+st.gap;
    }
    st.trackEl.style.transform = 'translate3d(' + st.panX.toFixed(2) + 'px,0,0)';
    for (var i = 0; i < st.cols.length; i++) {
      var c = st.cols[i];
      var y = mod(c.off, c.totalH);
      var tr = 'translate3d(0,' + (-y).toFixed(2) + 'px,0)';
      c.seqEls.forEach(function(node){node.style.transform=tr;});
    }
  }
  function measureCanvas(st) {
    var cw = st.canvasEl.clientWidth || window.innerWidth;
    st.viewW = cw;
    var center = (cw - st.canvasW) / 2;
    st.panDefault = center;
    if (st.canvasW > cw) {
      /* 画布比视口宽：以居中为默认，可左右拖出两侧内容 */
      st.panMin = Math.min(cw - st.canvasW, center - 60);
      st.panMax = Math.max(0, center + 60);
      if (st.panMin > 0) st.panMin = 0;
      st.panMax = 60;
    } else {
      st.panMin = center - 60; st.panMax = center + 60;
    }
  }

  /* ----- 漂移循环 ----- */
  function driftRunning(st) {
    return st.mode === 'canvas' && st.inView && !st.userPaused && !st.hover && !st.focusIn && !st.dragging &&
      !st.readerOpen && !document.hidden;
  }
  function needFrame(st) {
    return st.mode === 'canvas' && (!!st.inertia || driftRunning(st) || !!st.drag && st.drag.active);
  }
  function stopFrames(st) {
    if (st.raf) {
      if (window.W6 && W6.frame && st.frameFn) W6.frame.remove(st.frameFn);
      else cancelAnimationFrame(st.raf);
      st.raf = 0;
    }
    st.lastT = 0;
  }
  function schedule(st) {
    if (state.wx !== st) return;
    var need = needFrame(st);
    var useW6 = !!(window.W6 && W6.frame);
    if (need && !st.raf) {
      if (useW6) {
        st.frameFn = st.frameFn || function (now) { tick(st, now); };
        W6.frame.add(st.frameFn);
        st.raf = 1;
      } else {
        st.raf = requestAnimationFrame(function (t) { tick(st, t); });
      }
    }
    if (!need && st.raf) stopFrames(st);
  }
  function tick(st, now) {
    var useW6 = !!(window.W6 && W6.frame);
    if (!useW6) st.raf = 0;
    if (state.wx !== st || st.mode !== 'canvas') {
      if (useW6 && st.frameFn) W6.frame.remove(st.frameFn);
      st.raf = 0; st.lastT = 0; return;
    }
    if (!st.lastT) st.lastT = now;
    var dt = clamp(now - st.lastT, 0, 48);
    st.lastT = now;
    if (st.inertia) {
      var k = Math.pow(0.92, dt / 16);
      st.panX = st.panX + st.inertia.vx * dt;
      var dy = st.inertia.vy * dt;
      for (var i = 0; i < st.cols.length; i++) st.cols[i].off -= dy;
      st.inertia.vx *= k; st.inertia.vy *= k;
      if (Math.abs(st.inertia.vx) < 0.02 && Math.abs(st.inertia.vy) < 0.02) st.inertia = null;
      applyTransforms(st);
    } else if (driftRunning(st)) {
      for (var j = 0; j < st.cols.length; j++) st.cols[j].off += st.cols[j].speed * dt / 1000;
      applyTransforms(st);
    }
    if (useW6) {
      if (!needFrame(st)) { W6.frame.remove(st.frameFn); st.raf = 0; st.lastT = 0; }
    } else if (needFrame(st)) {
      st.raf = requestAnimationFrame(function (t) { tick(st, t); });
    } else { st.raf = 0; st.lastT = 0; }
  }
  function kick(st) { st.lastT = 0; schedule(st); }

  /* ----- 模式切换 ----- */
  function setMode(st, mode) {
    st.mode=mode;
    st.host.classList.add('is-canvas');
    updateControls(st);
    if (mode === 'canvas') {
      measureCanvas(st);
      /* 首次进入画布时把 pan 放到默认位置（不覆盖用户拖动后的位置：仅在未拖动过时） */
      if (st.panX === 0 && st.panDefault !== 0 && !st._panTouched) st.panX = clamp(st.panDefault, st.panMin - 40, st.panMax + 40);
      applyTransforms(st);
      if (st.io) st.io.disconnect();
      st.inView = false;
      if ('IntersectionObserver' in window) {
        st.io = new IntersectionObserver(function (ents) {
          st.inView = ents[0].isIntersecting;
          st.lastT = 0; schedule(st);
        }, { threshold: 0.1 });
        st.io.observe(st.canvasEl);
      } else { st.inView = true; }
      kick(st);
    } else {
      stopFrames(st);
      if (st.io) { st.io.disconnect(); st.io = null; }
      st.inView = false;
    }
  }
  function updateControls(st) {
    var mode = st.mode;
    Array.prototype.forEach.call(st.host.querySelectorAll('.wxw__tab'), function (b) {
      var go = b.getAttribute('data-wx-go');
      var on = (go === 'canvas' && mode === 'canvas' && !st.mobile) ||
               (go === 'flow' && mode === 'flow') ||
               (go === 'free' && mode === 'canvas' && st.mobile) ||
               (go === 'list' && mode === 'list');
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (st.pauseBtn) {
      st.pauseBtn.textContent = st.userPaused ? '继续漂移' : '暂停漂移';
      st.pauseBtn.setAttribute('aria-pressed', st.userPaused ? 'true' : 'false');
      st.pauseBtn.classList.toggle('is-on', st.userPaused);
    }
  }
  function bindWechat(st) {
    var un=st.un=[];
    un.push(on(st.pauseBtn,'click',function(){
      st.userPaused=!st.userPaused;st.inertia=null;updateControls(st);kick(st);
    }));
    /* 卡片 / 列表行点击 → 打开阅读层（拖动结束后短时间内屏蔽误触） */
    un.push(on(st.host, 'click', function (e) {
      var canvas = e.target.closest('[data-wx-canvas]');
      if (canvas && performance.now() < st.suppressClickUntil) { e.preventDefault(); e.stopPropagation(); return; }
      var trig = e.target.closest('[data-wx-id]');
      if (trig) { openReader(st, +trig.getAttribute('data-wx-id'), trig); }
    }, true));

    /* 长图墙：鼠标悬停 / 键盘聚焦暂停 */
    var cv = st.canvasEl;
    // Vertical wheel and touch scrolling stay with the document.
    un.push(on(cv,'wheel',function(e){
      if(st.readerOpen||e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
      st.panX-=e.deltaX;st.inertia=null;applyTransforms(st);
    },{passive:true}));
    un.push(on(st.canvasPane, 'focusin', function (e) {
      var fv = false;
      try { fv = !!(e.target.matches && e.target.matches(':focus-visible')); } catch (err) { fv = false; }
      if (fv) {
        st.focusIn = true;st.inertia=null;
        var btn=e.target.closest('[data-wx-id]');
        if(btn){
          var col=st.cols[+btn.closest('[data-wx-col]').dataset.wxCol];
          if(col){
            col.off=btn.offsetTop;
            st.panX=clamp((st.viewW-col.w)/2-btn.closest('[data-wx-col]').offsetLeft,st.panMin,st.panMax);
            cv.scrollTop=cv.scrollLeft=0;applyTransforms(st);
          }
        }
        kick(st);
      }
    }));
    un.push(on(st.canvasPane, 'focusout', function (e) {
      if (!st.canvasPane.contains(e.relatedTarget)) { st.focusIn = false; kick(st); }
    }));

    /* 长图墙：拖动画布（横 + 纵） */
    un.push(on(cv, 'pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!st.canvasPane.contains(e.target)) return;
      st.drag = {
        id: e.pointerId, x0: e.clientX, y0: e.clientY, panX0: st.panX,
        off0: st.cols.map(function (c) { return c.off; }), active: false, samples: []
      };
      st.inertia = null;
      /* 精修 D：按下时不立刻捕获指针——否则 pointerup 被改写到画布，click 落到画布上，
         普通点按卡片无法打开阅读层。等移动超过阈值、确认是拖动后再捕获。 */
    }));
    un.push(on(cv, 'pointermove', function (e) {
      var d = st.drag;
      if (!d || d.id !== e.pointerId) return;
      var dx = e.clientX - d.x0, dy = e.pointerType==='touch'?0:e.clientY - d.y0;
      if (!d.active && Math.abs(dx) + Math.abs(dy) > 6) {
        d.active = true; st.dragging = true; st.hover = false;
        st.host.classList.add('is-dragging');
        try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
      }
      if (!d.active) return;
      e.preventDefault();
      st._panTouched = true;
      st.panX = d.panX0 + dx;
      for (var i = 0; i < st.cols.length; i++) st.cols[i].off = d.off0[i] - dy;
      var t = performance.now();
      d.samples.push({ t: t, x: e.clientX, y: e.clientY });
      while (d.samples.length > 2 && t - d.samples[0].t > 110) d.samples.shift();
      applyTransforms(st);
    }));
    function endDrag(e) {
      var d = st.drag;
      if (!d || (e && e.pointerId != null && d.id !== e.pointerId)) return;
      st.drag = null;
      try { cv.releasePointerCapture(d.id); } catch (er) { /* 忽略 */ }
      st.host.classList.remove('is-dragging');
      if (d.active) {
        st.dragging = false;
        st.hover = false;
        st.suppressClickUntil = performance.now() + 420;
        var s = d.samples;
        if (s.length >= 2 && !st.reduce && e.type!=='pointercancel') {
          var a = s[0], b = s[s.length - 1], dt = Math.max(8, b.t - a.t);
          var vx = (b.x - a.x) / dt, vy = e.pointerType==='touch'?0:(b.y - a.y) / dt;
          if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) st.inertia = { vx: clamp(vx, -3.2, 3.2), vy: clamp(vy, -3.2, 3.2) };
        }
      }
      st.lastT = 0; kick(st);
    }
    un.push(on(cv, 'pointerup', endDrag));
    un.push(on(cv, 'pointercancel', endDrag));
    un.push(on(cv, 'dragstart', function (e) { e.preventDefault(); }));

    /* 页面可见性 & 尺寸变化 */
    un.push(on(document, 'visibilitychange', function () { st.lastT = 0; kick(st); }));
    var rzTimer = 0;
    un.push(function () { clearTimeout(rzTimer); });
    un.push(on(window, 'resize', function () {
      clearTimeout(rzTimer);
      rzTimer = setTimeout(function () {
        if (state.wx !== st) return;
        var wasMobile = st.mobile;
        var nowMobile = window.matchMedia('(max-width: 900px)').matches;
        if (wasMobile !== nowMobile || Math.abs(st.scale-Math.max(.68,innerWidth/1510))>.015) {
          /* 横竖屏 / 窗口跨断点：重建画布列宽，按新形态给默认模式 */
          st.mobile = nowMobile;
          buildCanvas(st);
          setMode(st, st.mode);
          st.panX=st.panDefault;st._panTouched=false;applyTransforms(st);
        } else if (st.mode === 'canvas') {
          measureCanvas(st);
          applyTransforms(st);
        }
        updateControls(st);
      }, 120);
    }));

    /* 读屏 / 减弱动效偏好变化 */
    if (reduceMq && reduceMq.addEventListener) {
      un.push(on(reduceMq, 'change', function () { st.reduce = prefersReduce();st.userPaused=st.reduce;updateControls(st);kick(st); }));
    }

    /* 阅读层键盘（捕获阶段，Esc 优先） */
    un.push(on(document, 'keydown', function (e) { onReaderKey(st, e); }, true));
  }

  /* ======================================================================
     二、独立长图阅读层
     ====================================================================== */
  function ensureReader() {
    if (state.readerEl) return state.readerEl;
    var r = document.createElement('div');
    r.className = 'wxr';
    r.id = 'wxReader';
    r.hidden = true;
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-modal', 'true');
    r.setAttribute('aria-labelledby', 'wxrTitle');
    r.innerHTML =
      '<header class="wxr__bar">' +
        '<div class="wxr__id">' +
          '<span class="wxr__no" data-wxr="no"></span>' +
          '<div class="wxr__ttl"><h3 id="wxrTitle" data-wxr="title"></h3><p data-wxr="sub"></p></div>' +
        '</div>' +
        '<div class="wxr__acts">' +
          '<button type="button" class="wxr__btn" data-wxr="sign">到文末 ↓</button>' +
          '<button type="button" class="wxr__btn" data-wxr="top">回顶部</button>' +
          '<span class="wxr__zoom" role="group" aria-label="缩放原图">' +
            '<button type="button" class="wxr__zbtn" data-wxr="zoomout" aria-label="缩小">−</button>' +
            '<span class="wxr__zval" data-wxr="zval" aria-live="polite">100%</span>' +
            '<button type="button" class="wxr__zbtn" data-wxr="zoomin" aria-label="放大">＋</button>' +
          '</span>' +
          '<a class="wxr__btn wxr__btn--src" data-wxr="src" target="_blank" rel="noopener noreferrer">打开原文 ↗</a>' +
          '<button type="button" class="wxr__close" data-wxr="close" aria-label="关闭阅读层">关闭 ✕</button>' +
        '</div>' +
      '</header>' +
      '<div class="wxr__scroll" data-wxr="scroll" tabindex="0">' +
        '<div class="wxr__stage">' +
          '<div class="wxr__load" data-wxr="load" aria-hidden="true">原图加载中…</div>' +
          '<img class="wxr__img" data-wxr="img" draggable="false" decoding="async" alt="">' +
          '<div class="wxr__end">' +
            '<p class="wxr__end-k">原文署名</p>' +
            '<p class="wxr__end-credits" data-wxr="credits"></p>' +
            '<p class="wxr__end-note" data-wxr="note" hidden></p>' +
            '<div class="wxr__end-acts">' +
              '<button type="button" class="wxr__btn" data-wxr="top2">↑ 回顶部</button>' +
              '<a class="wxr__btn wxr__btn--src" data-wxr="src2" target="_blank" rel="noopener noreferrer">在公众号打开原文 ↗</a>' +
              '<button type="button" class="wxr__btn wxr__btn--main" data-wxr="close2">返回推文集</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(r);
    state.readerEl = r;

    var progressBox = r.querySelector('.wxr__scroll');
    progressBox.addEventListener('scroll',function(){
      r.style.setProperty('--progress',String(clamp(progressBox.scrollTop/Math.max(1,progressBox.scrollHeight-progressBox.clientHeight),0,1)));
    },{passive:true});
    r.addEventListener('click', function (e) {
      var st = state.wx; if (!st) return;
      var t = e.target.closest('[data-wxr]');
      if (!t) return;
      var act = t.getAttribute('data-wxr');
      if (act === 'close' || act === 'close2') { e.preventDefault(); closeReader(st); }
      else if (act === 'sign') { readerScrollTo(st, 'bottom'); }
      else if (act === 'top' || act === 'top2') { readerScrollTo(st, 'top'); }
      else if (act === 'zoomin') { readerZoom(st, 1); }
      else if (act === 'zoomout') { readerZoom(st, -1); }
      else if (act === 'src' || act === 'src2') { /* 默认新窗口打开 */ }
    });
    r.addEventListener('error', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('wxr__img')) {
        var ld = r.querySelector('[data-wxr="load"]'); if (ld) ld.textContent = '原图加载失败，可点右上角“打开原文”在公众号查看。';
      }
    }, true);
    r.addEventListener('load', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('wxr__img')) {
        var st = state.wx; if (!st || !st.reader) return;
        var ld = r.querySelector('[data-wxr="load"]'); if (ld) ld.hidden = true;
        r.classList.remove('is-loading');
      }
    }, true);
    return r;
  }

  function readerScrollBox() { return state.readerEl.querySelector('[data-wxr="scroll"]'); }
  function readerBarH() { var b = state.readerEl.querySelector('.wxr__bar'); return b ? b.offsetHeight : 56; }

  function openReader(st, id, trigger) {
    var it = st.byId[id];
    if (!it || st.readerOpen) return;
    var r = ensureReader();
    st.readerOpen = true;
    st.inertia = null;
    r.style.setProperty('--progress','0');
    st.hover = false;
    st.reader = { id: id, trigger: trigger || null, focusEl: document.activeElement, zoom: 1, baseW: 480, closing: false };
    docEl.classList.add('wxr-lock');
    document.body.classList.add('wx-reading');

    r.querySelector('[data-wxr="no"]').textContent = 'No.' + it.no;
    r.querySelector('[data-wxr="title"]').textContent = it.title;
    r.querySelector('[data-wxr="sub"]').textContent = fmtDate(it.date) + ' · ' + it.account + (pressRole(it) ? ' · '+pressRole(it) : '');
    var img = r.querySelector('.wxr__img');
    img.alt = it.title + ' · 公众号原文长图（' + it.width + '×' + it.height + '）';
    img.width = it.width; img.height = it.height;
    img.style.width = ''; img.style.height = '';
    var srcOk = false;
    try { srcOk = /^https?:\/\//.test(it.url || ''); } catch (e0) { srcOk = false; }
    ['src', 'src2'].forEach(function (k) {
      var a = r.querySelector('[data-wxr="' + k + '"]');
      if (srcOk) { a.href = it.url; a.hidden = false; } else { a.removeAttribute('href'); a.hidden = true; }
    });
    r.querySelector('[data-wxr="credits"]').textContent = it.credits || '（登记信息未列署名）';
    var note = r.querySelector('[data-wxr="note"]');
    /* 精修 D：03、22 两篇的待核对事项只写进交付说明，不在访客页面标注；原图与登记署名照原样展示 */
    note.textContent = ''; note.hidden = true;
    /* 图片：先预留尺寸（width/height + aspect-ratio），再设 src 不预载其他原图 */
    r.classList.add('is-loading');
    var ld = r.querySelector('[data-wxr="load"]'); ld.hidden = false; ld.textContent = '原图加载中…';
    img.removeAttribute('src');
    var sc = readerScrollBox();

    r.hidden = false;
    r.classList.remove('is-closing');
    /* 基础宽度：桌面最多 480 原始宽；手机 = 视口宽 - 32 */
    var vw = window.innerWidth || 390;
    st.reader.baseW = Math.min(480, Math.max(240, Math.min(vw - 32, vw > 520 ? 480 : vw - 32)));
    if (vw >= 520) st.reader.baseW = 480;
    applyReaderZoom(st, false);
    sc.scrollTop = 0; sc.scrollLeft = 0;
    r.classList.add('is-focusable-reset');
    img.src = it.src;
    /* 第一次布局完成后再量工具条高度 */
    var barH = readerBarH();

    /* 原位放大：从被点卡片的位置飞到阅读层原位 */
    var from = cardImgRect(st, trigger, it);
    if (trigger && trigger.closest('.press-hero') && !st.reduce && from && img.animate) {
      var dx = from.left + from.width/2 - vw/2;
      img.animate([{ opacity:0,transform:'translate('+dx+'px,30px) scale(.72)' },{opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.2,.75,.22,1)'});
      from=null;
    }
    if (trigger && !st.reduce && from) {
      var to = { left: (vw - st.reader.baseW) / 2, top: barH + 14, width: st.reader.baseW, height: Math.min(Math.round(st.reader.baseW * it.height / it.width), Math.round(window.innerHeight * 1.6)) };
      flyCard(st, it, from, to);
    }
    r.classList.remove('is-opening');
    void r.offsetWidth;
    if (!st.reduce) r.classList.add('is-opening');
    st.host.classList.add('is-reading');
    kick(st);
    var closeBtn = r.querySelector('[data-wxr="close"]');
    try { closeBtn.focus({ preventScroll: true }); } catch (e1) { closeBtn.focus(); }
  }

  function cardImgRect(st, trigger, it) {
    var el = trigger && (trigger.querySelector('.press-print') || trigger.querySelector('img'));
    if (!el) return null;
    var r = el.getBoundingClientRect();
    if (!r || r.width < 2 || r.height < 2) return null;
    /* 卡片在视口里只露出一部分时，裁剪到视口内，让起飞点就在眼前 */
    var top = Math.max(0,r.top, trigger.closest('.wxw__canvas') ? st.canvasEl.getBoundingClientRect().top : 0);
    var bottom = Math.min(r.bottom, window.innerHeight);
    if (bottom - top < 24) return null;
    var ratio = r.width / r.height;
    var dispH = Math.max(24, Math.min(r.height, (bottom - top)));
    /* 用卡片可见部分（顶部一段）做克隆，视觉上更接近“这一张” */
    return { left: r.left, top: top, width: r.width, height: dispH, visH: dispH, ratio: ratio };
  }

  function flyCard(st, it, from, to) {
    var fly = document.createElement('img');
    fly.className = 'wxr__fly';
    fly.setAttribute('aria-hidden', 'true');
    fly.alt = '';
    fly.src = it.prev;
    fly.style.left = from.left + 'px';
    fly.style.top = from.top + 'px';
    fly.style.width = from.width + 'px';
    fly.style.height = from.height + 'px';
    var op = from.top < 0 ? Math.min(100, -from.top / Math.max(1, from.height) * 100) : 0;
    fly.style.objectPosition = 'center ' + op.toFixed(1) + '%';
    document.body.appendChild(fly);
    var remove = function () { if (fly.parentNode) fly.parentNode.removeChild(fly); if (st.flyEl === fly) st.flyEl = null; };
    st.flyEl = fly;
    if (fly.animate) {
      var a = fly.animate([
        { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px', borderRadius: '10px' },
        { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px', borderRadius: '0px' }
      ], { duration: 430, easing: 'cubic-bezier(.22,.74,.2,1)', fill: 'forwards' });
      a.onfinish = function () { remove(); };
      a.oncancel = remove;
    }
    clearTimeout(st.flyTimer);
    st.flyTimer = setTimeout(remove, 700);
  }
  
  function applyReaderZoom(st, announce) {
    var r = state.readerEl, info = st.reader; if (!info) return;
    var img = r.querySelector('.wxr__img');
    var w = Math.round(info.baseW * info.zoom);
    img.style.width = w + 'px';
    img.style.height = 'auto';
    img.style.maxWidth = 'none';
    var zval = r.querySelector('[data-wxr="zval"]');
    if (info.zoom === 1 && info.baseW < 480) zval.textContent = '适宽';
    else zval.textContent = Math.round(w / 480 * 100) + '%';
    var zo = r.querySelector('[data-wxr="zoomout"]'), zi = r.querySelector('[data-wxr="zoomin"]');
    if (zo) zo.disabled = info.zoom <= 0.5;
    if (zi) zi.disabled = info.zoom >= 2.5;
  }
  function readerZoom(st, dir) {
    var info = st.reader; if (!info) return;
    var next = clamp(Math.round((info.zoom + dir * 0.25) * 100) / 100, 0.5, 2.5);
    if (next === info.zoom) return;
    var sc = readerScrollBox();
    var before = sc.scrollTop + sc.clientHeight / 2;
    var ratio = info.zoom ? before / info.zoom : 1;
    info.zoom = next;
    applyReaderZoom(st, false);
    /* 以视口中线为锚点，缩放后仍看同一段 */
    sc.scrollTop = Math.max(0, ratio * info.zoom - sc.clientHeight / 2);
  }
  function readerScrollTo(st, where) {
    var sc = readerScrollBox();
    var far = where === 'bottom' ? (sc.scrollHeight - sc.clientHeight - sc.scrollTop) : sc.scrollTop;
    var behavior = (st.reduce || far > 6000) ? 'auto' : 'smooth';
    sc.scrollTo({ top: where === 'bottom' ? sc.scrollHeight : 0, behavior: behavior });
  }
  function closeReader(st) {
    if (!st || !st.readerOpen) return;
    var info = st.reader;
    st.reader = null;
    st.readerOpen = false;
    var r = state.readerEl;
    if (!r) return;
    if (info.closing) return;
    info.closing = true;
    var finish = function () {
      if (state.wx !== st) return;
      r.hidden = true;
      r.classList.remove('is-closing', 'is-opening', 'is-loading', 'is-focusable-reset');
      docEl.classList.remove('wxr-lock');
      document.body.classList.remove('wx-reading');
      var img = r.querySelector('.wxr__img');
      img.removeAttribute('src'); img.style.width = ''; img.style.height = '';
      st.host.classList.remove('is-reading');
      /* 直达阅读（首页预览卡片 / #/detail/ai/wechat/read/<id>）：关闭后回到长图墙，并把地址退回本页 */
      if (!info.trigger) {
        if (location.hash.indexOf('#/detail/ai/wechat/read/') === 0 && window.history && history.replaceState) {
          try { history.replaceState(null, '', '#/detail/ai/wechat'); if (window.__willaSyncDetailKey) window.__willaSyncDetailKey('ai/wechat'); } catch (eD) { /* 忽略 */ }
        }
        var wallEl = document.getElementById('wxWall');
        if (wallEl) { try { window.scrollTo({ top: wallEl.getBoundingClientRect().top + (window.scrollY || 0) - 64, behavior: 'auto' }); } catch (eW) { /* 忽略 */ } }
      }
      var tf = info.trigger && document.contains(info.trigger) ? info.trigger : (info.focusEl && document.contains(info.focusEl) ? info.focusEl : null);
      if (tf && tf.focus) {
        try { tf.focus({ preventScroll: true }); } catch (e) { /* 忽略 */ }
      }
      /* 关闭后画布坐标不变；仅在原状态允许时恢复漂移（画布坐标 never touched while reading） */
      st.lastT = 0; kick(st);
    };
    if (st.reduce) { finish(); return; }
    r.classList.add('is-closing');
    clearTimeout(st.closeTimer);
    st.closeTimer = setTimeout(finish, 210);
  }
  function onReaderKey(st, e) {
    if (!st.readerOpen) return;
    var r = state.readerEl; if (!r) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeReader(st); return; }
    if (e.key === 'Tab') {
      /* 焦点圈在阅读层内：工具条按钮 + 滚动区 */
      var list = Array.prototype.filter.call(
        r.querySelectorAll('button:not([hidden]):not([disabled]), a[href]:not([hidden]), [tabindex="0"]'),
        function (el) { return el.offsetWidth > 0 || el.offsetHeight > 0; }
      );
      if (!list.length) return;
      var i = list.indexOf(document.activeElement);
      if (i < 0) { e.preventDefault(); list[0].focus(); return; }
      if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
      else if (e.shiftKey && i === 0) { e.preventDefault(); list[list.length - 1].focus(); }
    }
  }
  /* 精修 D：主入口 / 次入口 / 首页预览卡片直达时的落点辅助 */
  function scrollWechatTo(kind) {
    var el = document.getElementById(kind === 'flow' ? 'wxWorkflow' : 'wxWall');
    if (!el) return;
    var st = state.wx;
    var reduce = st && st.reduce;
    var target = el.getBoundingClientRect().top + (window.scrollY || 0) - 64;
    var far = Math.abs(target - (window.scrollY || 0)) > 3000;
    window.scrollTo({ top: target, behavior: (reduce || far) ? 'auto' : 'smooth' });
  }
  function openWechatReader(id) {
    var st = state.wx;
    if (!st || !st.byId || !st.byId[id]) return;
    openReader(st, id, null);
  }
  function unmountWechat() {
    var st = state.wx;
    if (!st) return;
    if (st.readerOpen) closeReader(st);
    clearTimeout(st.closeTimer);
    clearTimeout(st.flyTimer);
    if (st.flyEl && st.flyEl.parentNode) st.flyEl.parentNode.removeChild(st.flyEl);
    st.flyEl = null;
    stopFrames(st);
    if (st.drag) { st.drag = null; st.dragging = false; }
    if (st.io) { st.io.disconnect(); st.io = null; }
    (st.un || []).forEach(function (fn) { try { fn(); } catch (e) { /* 忽略 */ } });
    docEl.classList.remove('wxr-lock');
    document.body.classList.remove('wx-reading');
    if (state.readerEl) {
      var rImg = state.readerEl.querySelector('.wxr__img');
      if (rImg) { rImg.removeAttribute('src'); rImg.style.width = ''; rImg.style.height = ''; }
      if (state.readerEl.parentNode) state.readerEl.parentNode.removeChild(state.readerEl);
    }
    state.readerEl = null;
    state.wx = null;
  }

  /* ======================================================================
     三、产业调研 / 论文研读：编辑式目录预览联动
     ====================================================================== */
  function bindPreviewIndex(root, cfg) {
    var box = root.querySelector(cfg.box);
    if (!box) return null;
    var rows = Array.prototype.slice.call(box.querySelectorAll(cfg.rowAttr));
    if (!rows.length) return null;
    var un = [];
    function activate(key) {
      var it = cfg.items[key];
      if (!it) return;
      rows.forEach(function (r) {
        var on = r.getAttribute(cfg.rowAttr.slice(1, -1)) === key;
        r.classList.toggle('is-on', on);
      });
      var pv = box.querySelector(cfg.preview);
      if (!pv) return;
      var img = pv.querySelector('img');
      if (img && it.img && img.getAttribute('src') !== it.img) { img.src = it.img; img.alt = it.alt || ''; }
      Object.keys(it.fields).forEach(function (k) {
        var el = pv.querySelector('[data-pv="' + k + '"]');
        if (el) el.textContent = it.fields[k];
      });
      if (it.href) {
        var a = pv.querySelector('[data-pv="go"]');
        if (a) a.href = it.href;
        var a2 = pv.querySelector('.repi__pvlink');
        if (a2) a2.href = it.href;
      }
    }
    rows.forEach(function (r) {
      var key = r.getAttribute(cfg.rowAttr.slice(1, -1));
      un.push(on(r, 'mouseenter', function () { activate(key); }));
      un.push(on(r, 'focus', function () { activate(key); }));
    });
    activate(rows[0].getAttribute(cfg.rowAttr.slice(1, -1)));
    return { un: un };
  }

  function mountReportIndex(root) {
    if (typeof REPORT_LIST === 'undefined') return null;
    var items = {};
    REPORT_LIST.forEach(function (x) {
      items[x.id] = {
        img: x.thumb, alt: x.thumbAlt + '，' + x.thumbTag,
        href: '#/detail/ai/report/' + x.id,
        fields: {
          no: x.no, cat: x.cat, title: x.full,
          note: ((typeof REPORT_NOTES !== 'undefined' && REPORT_NOTES[x.id] && REPORT_NOTES[x.id].headline) || x.desc),
          stat: x.stat, tag: x.thumbTag
        }
      };
    });
    return bindPreviewIndex(root, { box: '#reportIndex', rowAttr: '[data-rep-key]', preview: '.repi__preview', items: items });
  }

  function mountPaperIndex(root) {
    if (typeof PAPER_READING === 'undefined') return null;
    var items = {};
    PAPER_READING.forEach(function (x) {
      items[x.key] = {
        img: x.thumb, alt: x.zh + ' · 论文原文首页截图',
        href: '#/detail/ai/paper/' + x.key,
        fields: { no: x.no, cat: x.cat, zh: x.zh, meta: x.meta, take: x.take }
      };
    });
    return bindPreviewIndex(root, { box: '#paperIndex', rowAttr: '[data-paper-key]', preview: '.papi__preview', items: items });
  }

  /* ======================================================================
     四、UE / Unity 实验详情（#/detail/ai/engine/<no>）：单段播放器 · 九段轻量选集
     - 整页只有一个 <video>：总览页（#/detail/ai/engine）只有九张卡片 + 海报，零视频
     - 详情页内切段不改 DOM / 不跳屏，只用 history.replaceState 同步地址到当前段
     - 播放器进入视口约 45% 尝试 muted + playsinline 自动播放；ended 自动接下一段，09 → 01
     - 离屏 / 切后台 / 换路由暂停；回来只续播此前在播的那一段，手动暂停优先
     - 自动播放被拒 / 减弱动效 / 省流：真实海报 + 明确播放键，点一次即可继续
     - 全部监听与定时器在 destroy() 里清掉，路由切走不留声音
     ====================================================================== */
  function mountEngine(root) {
    /* 2026-12-22：同一套播放器同时服务 Unity 实验（#engIndex）与 AE 动效（#aeIndex） */
    var box = root.querySelector('#engIndex, #aeIndex');
    if (!box) return null;
    var isAe = box.id === 'aeIndex';
    var labs = isAe ? (typeof AE_LABS !== 'undefined' ? AE_LABS : []) : (typeof ENGINE_LABS !== 'undefined' ? ENGINE_LABS : []);
    if (!labs.length) return null;
    var N = labs.length;
    var noun = isAe ? '动效' : '实验', qw = isAe ? '条' : '段', clipWord = isAe ? '动效' : '录屏', gateWord = isAe ? '播放动效' : '播放录屏';
    var lis = Array.prototype.slice.call(box.querySelectorAll('.engi__li'));
    var rows = lis.map(function (li) { return li.querySelector('.engi__row'); });
    var listEl = box.querySelector('.engi__list');
    var sideEl = box.querySelector('.engi__side');
    var frame = box.querySelector('.engi__frame');
    var video = box.querySelector('.engi__video');
    if (!video || !frame) return null;
    var gate = box.querySelector('[data-eng-gate]');
    var gateBtn = gate ? gate.querySelector('[data-eng-gatebtn]') : null;
    var gateTxt = gate ? gate.querySelector('[data-eng-gatetxt]') : null;
    var gateNote = gate ? gate.querySelector('[data-eng-gatenote]') : null;
    var errBox = box.querySelector('[data-eng-err]');
    var errMsg = box.querySelector('[data-eng-errmsg]');
    var errRetry = box.querySelector('[data-eng-retry]');
    var errSkip = box.querySelector('[data-eng-skip]');
    var hintEl = box.querySelector('[data-eng-hint]');
    var btnPrev = box.querySelector('[data-eng-prev]');
    var btnNext = box.querySelector('[data-eng-next]');
    var btnChain = box.querySelector('[data-eng-chain]');
    var btnMute = box.querySelector('[data-eng-mute]');
    var btnFs = box.querySelector('[data-eng-fs]');
    var progs = lis.map(function (li) { var p = li.querySelector('.engi__prog i'); return p; });
    var pv = {};
    var pvScope = (box.closest && box.closest('#detailView')) || root;
    ['label', 'title', 'desc', 'meta', 'tags', 'no', 'kick', 'headtitle'].forEach(function (k) { pv[k] = pvScope.querySelector('[data-eng-pv="' + k + '"]'); });
    var detailMode = box.hasAttribute('data-eng-detail');

    var mqMobile = window.matchMedia('(max-width: 900px)');
    var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    var saveData = !!(conn && conn.saveData);
    var manualDefault = mqReduce.matches || saveData; /* 减弱动效 / 省流：默认手动 */

    var cur = 0;
    var chain = !manualDefault;        /* 连播默认开；手动模式下默认关，可自己打开 */
    var autoStart = !manualDefault;    /* 是否允许进入视口自动起播 */
    var userPaused = manualDefault;    /* 手动暂停优先 */
    var blocked = false;               /* 自动播放被浏览器拒绝 */
    var endedStop = false;             /* 连播关闭时播完：停在末帧，显示重播键 */
    var failed = false;
    var inView = false;
    var hidden = !!document.hidden;
    var switching = false;
    var switchTimer = null;
    var failRun = 0;                   /* 连续失败次数：到 2 就停，不无限跳过 */
    var retryTimer = null;
    var ignorePauseUntil = 0;
    var seq = 0;
    var started = false;
    var destroyed = false;
    var io = null;
    var un = [];

    function reg(target, type, fn, opts) { un.push(on(target, type, fn, opts)); }
    function nowMs() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
    function pad2(n) { return n < 10 ? '0' + n : String(n); }

    function fill(lab) {
      if (pv.label) pv.label.textContent = lab.label || '';
      if (pv.no) pv.no.textContent = lab.no + ' / ' + pad2(N);
      if (pv.title) pv.title.textContent = lab.title;
      if (pv.kick) pv.kick.textContent = noun + ' ' + lab.no + ' / ' + pad2(N) + ' · ' + (lab.label || lab.engine) + ' — ' + lab.date;
      /* 如果 title 指向的是页面 h1（新形态），同步给副标题以外的位置也能拿到同一份标题 */
      if (pv.headtitle) pv.headtitle.textContent = lab.title;
      if (pv.desc) pv.desc.textContent = lab.desc;
      if (pv.meta) pv.meta.textContent = isAe ? (lab.engine + ' · ' + lab.date + (lab.label ? ' · ' + lab.label : '')) : (lab.date + ' · ' + lab.engine + (lab.label && lab.label !== lab.engine ? ' · ' + lab.label : ''));
      if (pv.tags) pv.tags.innerHTML = (lab.tags || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    }
    function setProg(p) {
      var el = progs[cur]; if (!el) return;
      p = clamp(p || 0, 0, 1);
      el.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    function resetProgs() { progs.forEach(function (el) { if (el) el.style.transform = 'scaleX(0)'; }); }
    function showGate(txt, note) {
      if (!gate) return;
      box.classList.add('is-gated');
      gate.hidden = false;
      if (gateTxt) gateTxt.textContent = txt || '播放录屏';
      if (gateNote) { gateNote.textContent = note || ''; gateNote.hidden = !note; }
    }
    function hideGate() { if (gate) gate.hidden = true; box.classList.remove('is-gated'); }
    function showError(msg) {
      if (!errBox) return;
      if (errMsg) errMsg.textContent = msg;
      errBox.hidden = false;
      box.classList.add('is-failed');
      if (errSkip) errSkip.hidden = N < 2;
    }
    function hideError() { if (errBox) errBox.hidden = true; box.classList.remove('is-failed'); }
    function setChainUI() {
      if (!btnChain) return;
      btnChain.textContent = chain ? '连播：开' : '连播：关';
      btnChain.setAttribute('aria-pressed', chain ? 'true' : 'false');
    }
    function setMuteUI() {
      if (!btnMute) return;
      var sound = !video.muted;
      btnMute.textContent = sound ? '声音：开' : '声音：关';
      btnMute.setAttribute('aria-pressed', sound ? 'true' : 'false');
    }
    function updateHint() {
      box.classList.toggle('is-playing', !video.paused && !video.ended && !failed);
      if (!hintEl) return;
      var txt;
      if (failed) txt = '这一' + qw + '暂时无法播放';
      else if (blocked) txt = '点画面中的播放键开始';
      else if (endedStop) txt = '本段已播完 · 可重播或选下一段';
      else if (userPaused && started) txt = '已暂停 · 点播放继续';
      else if (video.paused) txt = manualDefault ? '手动模式 · 点播放键开始' : '准备播放';
      else txt = chain ? '正在连播' : '正在播放';
      hintEl.textContent = txt;
    }

    /* ---- 可视区域：播放器露出约 45% 开始，掉到 35% 以下暂停（中段留滞回，防临界抖动） ---- */
    function visibleRatio() {
      var r = frame.getBoundingClientRect();
      var vh = window.innerHeight || docEl.clientHeight || 0;
      if (!r.height || !vh) return 0;
      var vis = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      return clamp(vis / r.height, 0, 1);
    }
    function syncInView() {
      var q = visibleRatio();
      if (q >= 0.45) inView = true;
      else if (q < 0.35) inView = false;
    }

    function sysPause() {
      if (!video || video.paused || video.ended) return;
      ignorePauseUntil = nowMs() + 320;
      try { video.pause(); } catch (e) { /* 忽略 */ }
    }
    function tryPlay() {
      if (destroyed || failed) return;
      var my = ++seq;
      var p;
      try { p = video.play(); } catch (e0) { onPlayReject(e0, my); return; }
      if (p && p.catch) p.catch(function (err) { onPlayReject(err, my); });
    }
    function onPlayReject(err, my) {
      if (destroyed || my !== seq) return;
      var nm = (err && err.name) || '';
      if (nm === 'AbortError') return; /* 快速切换时上一次 play() 被中止，属正常 */
      if (nm === 'NotAllowedError') {
        /* 浏览器拒绝自动播放：保留真实海报，给明确播放键；点一次后后续可接播 */
        blocked = true;
        started = false;
        showGate(gateWord, chain ? '点一次播放，之后自动接下一段' : '点一次播放；需要时再打开连播');
        updateHint();
        return;
      }
      if (nm === 'NotSupportedError') handleError(false);
    }
    /* 统一调度：满足条件就播，离开视口 / 切后台 / 手动暂停就停 */
    function apply() {
      if (destroyed) return;
      var canAuto = (autoStart || started) && !blocked && !failed && !endedStop && !userPaused && inView && !hidden;
      if (canAuto) {
        if (video.paused) tryPlay();
      } else if (!video.paused) {
        sysPause();
      }
      updateHint();
    }

    function handleError(missing) {
      if (destroyed || failed) return;
      var lab = labs[cur];
      failed = true;
      failRun++;
      var canSkip = N > 1 && chain && failRun < 2;
      showError((missing ? '第 ' + lab.no + ' ' + qw + ' ' + clipWord + '缺失' : '第 ' + lab.no + ' ' + qw + ' ' + clipWord + '暂时无法加载') + (canSkip ? '，正在跳到下一' + qw + '…' : ''));
      if (canSkip) {
        clearTimeout(retryTimer);
        retryTimer = setTimeout(function () { if (!destroyed) switchTo(cur + 1, true, false); }, 900);
      } else {
        userPaused = true;
      }
      updateHint();
    }

    function switchTo(i, play, fromUser) {
      if (destroyed) return;
      i = ((i % N) + N) % N;
      var lab = labs[i];
      cur = i;
      seq++;
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      switching = true;
      if (switchTimer) clearTimeout(switchTimer);
      switchTimer = setTimeout(function () { switching = false; switchTimer = null; }, 520);
      failed = false; endedStop = false;
      hideError();
      if (fromUser) { failRun = 0; blocked = false; userPaused = false; started = true; }
      hideGate();
      box.setAttribute('data-eng-cur', lab.no);
      box.setAttribute('data-eng-idx', String(i));
      if (detailMode) {
        var wantHash = (isAe ? '#/detail/ai/ae/' : '#/detail/ai/engine/') + lab.no;
        if (location.hash !== wantHash) {
          try {
            history.replaceState(null, '', wantHash);
            if (window.__willaSyncDetailKey) window.__willaSyncDetailKey((isAe ? 'ai/ae/' : 'ai/engine/') + lab.no);
          } catch (eHash) { /* file:// 或旧浏览器忽略 */ }
        }
      }
      lis.forEach(function (li, k) {
        var onNow = k === i;
        li.classList.toggle('is-on', onNow);
        var b = rows[k];
        if (b) {
          b.setAttribute('aria-pressed', onNow ? 'true' : 'false');
          if (onNow) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        }
      });
      fill(lab);
      resetProgs();
      video.setAttribute('aria-label', (isAe ? 'AE 动效 ' : '实验 ') + lab.no + ' ' + lab.title + (isAe ? ' 视频' : ' 录屏'));
      if (lab.poster) video.setAttribute('poster', lab.poster); else video.removeAttribute('poster');
      if (lab.video) {
        video.src = lab.video;
        try { video.load(); } catch (e1) { /* 忽略 */ }
      } else {
        try { video.removeAttribute('src'); video.load(); } catch (e2) { /* 忽略 */ }
        handleError(true);
        scrollListToCur();
        updateHint();
        return;
      }
      if (play) {
        started = true;
        tryPlay();
      }
      updateHint();
      scrollListToCur();
    }

    /* 切集时只滚选集容器自己，绝不滚动整页 → 播放器不搬动、不跳屏 */
    function scrollListToCur() {
      var li = lis[cur]; if (!li) return;
      if (mqMobile.matches && listEl) {
        var target = li.offsetLeft - (listEl.clientWidth - li.offsetWidth) / 2;
        target = Math.max(0, Math.min(target, listEl.scrollWidth - listEl.clientWidth));
        try { listEl.scrollTo({ left: target, behavior: prefersReduce() ? 'auto' : 'smooth' }); }
        catch (e) { listEl.scrollLeft = target; }
      } else if (sideEl) {
        var top = li.offsetTop, bot = top + li.offsetHeight;
        if (top < sideEl.scrollTop + 6) sideEl.scrollTop = Math.max(0, top - 6);
        else if (bot > sideEl.scrollTop + sideEl.clientHeight - 6) sideEl.scrollTop = bot - sideEl.clientHeight + 6;
      }
    }
    function onTime() {
      if (failed) return;
      var d = video.duration;
      if (isFinite(d) && d > 0) setProg(video.currentTime / d);
    }
    function onPlaying() {
      if (destroyed) return;
      switching = false;
      if (switchTimer) { clearTimeout(switchTimer); switchTimer = null; }
      failRun = 0; failed = false; blocked = false; endedStop = false; userPaused = false; started = true;
      hideGate(); hideError();
      updateHint();
    }
    function onPause() {
      if (destroyed) return;
      if (video.ended) return;
      if (switching || nowMs() < ignorePauseUntil) return;
      /* 用户通过原生控件 / 系统媒体键手动暂停：手动暂停优先 */
      userPaused = true;
      endedStop = false;
      updateHint();
    }
    function onEnded() {
      if (destroyed || switching) return;
      if (chain && !blocked) {
        switchTo(cur + 1, true, false); /* 09 后取模回到 01 */
      } else {
        endedStop = true;
        showGate(isAe ? '重播本条' : '重播本段', '连播已关 · 点一下重播，或选下一' + qw + '');
        updateHint();
      }
    }
    function resumeCurrent() {
      if (destroyed || failed) return;
      blocked = false; endedStop = false; userPaused = false; started = true;
      hideGate();
      if (video.ended) { try { video.currentTime = 0; } catch (e) { /* 忽略 */ } }
      seq++;
      tryPlay();
      updateHint();
    }

    /* ---- 事件 ---- */
    reg(video, 'loadedmetadata', onTime);
    reg(video, 'durationchange', onTime);
    reg(video, 'timeupdate', onTime);
    reg(video, 'seeked', onTime);
    reg(video, 'playing', onPlaying);
    reg(video, 'play', function () {
      if (destroyed) return;
      blocked = false; endedStop = false; userPaused = false; started = true;
      hideGate(); /* 用户点了原生播放键 / 从被拒状态恢复：收起遮罩 */
      updateHint();
    });
    reg(video, 'pause', onPause);
    reg(video, 'ended', onEnded);
    reg(video, 'volumechange', setMuteUI);
    reg(video, 'error', function () {
      if (destroyed) return;
      if (!video.getAttribute('src')) return;
      handleError(false);
    });
    rows.forEach(function (btn, i) {
      if (!btn) return;
      reg(btn, 'click', function () {
        if (i === cur) {
          /* 点当前项：暂停 / 播完 / 失败时给一次明确的继续（原生控件暂停仍走原生恢复） */
          if (failed) { failRun = 0; switchTo(i, true, true); return; }
          if (video.paused || video.ended) resumeCurrent();
          return;
        }
        switchTo(i, true, true); /* 点击 / 键盘 Enter、Space 确认后才切换；hover 只由 CSS 出静帧 */
      });
      /* 不再监听 mouseenter 切集：鼠标扫过目录时视频继续播 */
    });
    if (gateBtn) reg(gateBtn, 'click', function (e) { e.preventDefault(); resumeCurrent(); });
    if (errRetry) reg(errRetry, 'click', function () { failRun = 0; switchTo(cur, true, true); });
    if (errSkip) reg(errSkip, 'click', function () { failRun = 0; switchTo(cur + 1, true, true); });
    if (btnPrev) reg(btnPrev, 'click', function () { switchTo(cur - 1, true, true); });
    if (btnNext) reg(btnNext, 'click', function () { switchTo(cur + 1, true, true); });
    if (btnChain) reg(btnChain, 'click', function () {
      chain = !chain;
      setChainUI();
      if (chain) {
        if (endedStop || video.ended) { switchTo(cur + 1, true, true); return; }
        if (video.paused && !userPaused && inView && !hidden && !blocked) { seq++; tryPlay(); }
      }
      updateHint();
    });
    if (btnMute) reg(btnMute, 'click', function () {
      video.muted = !video.muted; /* 用户设置跨切集保留 */
      setMuteUI();
    });
    if (btnFs) reg(btnFs, 'click', function () {
      var d = document;
      var fsEl = d.fullscreenElement || d.webkitFullscreenElement;
      if (fsEl) {
        if (d.exitFullscreen) d.exitFullscreen(); else if (d.webkitExitFullscreen) d.webkitExitFullscreen();
        return;
      }
      function iosFs() { try { if (video.webkitEnterFullscreen) video.webkitEnterFullscreen(); } catch (e) { /* 忽略 */ } }
      if (frame.requestFullscreen) {
        var fp = frame.requestFullscreen();
        if (fp && fp.catch) fp.catch(iosFs);
      } else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
      else iosFs();
    });
    reg(document, 'visibilitychange', function () {
      hidden = !!document.hidden;
      if (hidden) { sysPause(); updateHint(); }
      else { syncInView(); apply(); }
    });
    reg(window, 'resize', function () { syncInView(); apply(); });
    reg(window, 'pagehide', function () { sysPause(); });

    /* ---- 首帧：详情路由 #/detail/ai/engine/<no> 带来的 data-eng-idx ---- */
    var startAttr = parseInt(box.getAttribute('data-eng-idx'), 10);
    var start = (!isNaN(startAttr) && startAttr >= 0 && startAttr < N) ? startAttr : 0;
    window.__r5EngPick = null;
    setChainUI();
    setMuteUI();
    switchTo(start, false, false);
    /* showGate 放在 switchTo 之后：switchTo 会顺手收起遮罩，先显示会被它盖掉 */
    if (manualDefault) showGate(gateWord, '点一次开始播放；需要时再打开连播');
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        for (var k = 0; k < entries.length; k++) {
          var q = entries[k].intersectionRatio || 0;
          if (q >= 0.45) inView = true;
          else if (q < 0.35) inView = false;
        }
        apply();
      }, { threshold: [0, 0.1, 0.2, 0.3, 0.34, 0.35, 0.36, 0.44, 0.45, 0.46, 0.6, 0.8, 1] });
      io.observe(frame);
    }
    syncInView();
    apply();

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      seq++;
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      if (switchTimer) { clearTimeout(switchTimer); switchTimer = null; }
      un.forEach(function (fn) { try { fn(); } catch (e) { /* 忽略 */ } });
      un.length = 0;
      if (io) { try { io.disconnect(); } catch (e1) { /* 忽略 */ } io = null; }
      try { video.pause(); } catch (e2) { /* 忽略 */ }
      try { video.removeAttribute('src'); video.load(); } catch (e3) { /* 忽略 */ }
      box.classList.remove('is-playing', 'is-gated', 'is-failed');
    }

    return {
      pause: sysPause,
      destroy: destroy,
      _debug: function () {
        return {
          cur: cur, no: labs[cur] && labs[cur].no, count: N, chain: chain, autoStart: autoStart,
          userPaused: userPaused, blocked: blocked, endedStop: endedStop, failed: failed, failRun: failRun,
          inView: inView, hidden: hidden, switching: switching, started: started, muted: video.muted,
          paused: video.paused, ended: video.ended, t: +video.currentTime.toFixed(2), dur: isFinite(video.duration) ? +video.duration.toFixed(2) : 0,
          src: (video.getAttribute('src') || '').split('/').pop(),
          hint: hintEl ? hintEl.textContent : '', gate: !!(gate && !gate.hidden), err: !!(errBox && !errBox.hidden)
        };
      }
    };
  }

  /* ======================================================================
     五、首页实践区「交互实验」：一段真实动作预览（08 XR 抓取 / 缩放）
     - 进入视口静音自动播，只循环动作最清楚的 0.15s–8.45s；离屏 / 切后台 / 换路由暂停并释放
     - 减弱动效 / 省流：停在海报；自动播放被拒也保留真实海报，点击整块直达该实验
     ====================================================================== */
  var HOME_PREV = { idx: 7, t0: 0.15, t1: 8.45 };
  function mountHomePreview(wrap) {
    if (!wrap || typeof ENGINE_LABS === 'undefined') return null;
    var video = wrap.querySelector('.engprev__video');
    if (!video) return null;
    var labs = ENGINE_LABS;
    var idx = HOME_PREV.idx;
    if (!labs[idx] || !labs[idx].video || video.getAttribute('src') !== labs[idx].video) {
      for (var k = 0; k < labs.length; k++) if (labs[k].video && video.getAttribute('src') === labs[k].video) { idx = k; break; }
    }
    var lab = labs[idx];
    if (!lab) return null;
    var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    var manual = mqReduce.matches || !!(conn && conn.saveData);
    var t0 = HOME_PREV.t0, t1 = HOME_PREV.t1;
    var inView = false, hidden = !!document.hidden, destroyed = false, seeded = false, wantPlay = !manual, blocked = false;
    var io = null, un = [];
    function reg(t, ev, fn, opt) { un.push(on(t, ev, fn, opt)); }
    function ratio() {
      var r = wrap.getBoundingClientRect();
      var vh = window.innerHeight || docEl.clientHeight || 0;
      if (!r.height || !vh) return 0;
      return clamp((Math.min(r.bottom, vh) - Math.max(r.top, 0)) / r.height, 0, 1);
    }
    function sync() {
      var q = ratio();
      if (q >= 0.3) inView = true; else if (q < 0.15) inView = false;
    }
    function tryPlay() {
      if (destroyed || manual || blocked || !wantPlay || !inView || hidden) return;
      video.muted = true;
      var p;
      try { p = video.play(); } catch (e) { blocked = true; return; }
      if (p && p.catch) p.catch(function (err) {
        if (destroyed) return;
        if (err && err.name === 'NotAllowedError') blocked = true; /* 留真实海报，不弹窗不抖动 */
      });
    }
    function apply() {
      if (destroyed) return;
      if (wantPlay && !manual && !blocked && inView && !hidden) { if (video.paused) tryPlay(); }
      else if (!video.paused) { try { video.pause(); } catch (e) { /* 忽略 */ } }
    }
    reg(video, 'loadedmetadata', function () {
      if (seeded) return;
      seeded = true;
      if (isFinite(video.duration) && video.duration > t0) { try { video.currentTime = t0; } catch (e) { /* 忽略 */ } }
    });
    reg(video, 'timeupdate', function () {
      if (isFinite(video.duration) && video.duration > t1 + 0.2 && video.currentTime >= t1) {
        try { video.currentTime = t0; } catch (e) { /* 忽略 */ }
      }
    });
    reg(document, 'visibilitychange', function () { hidden = !!document.hidden; apply(); });
    reg(window, 'resize', function () { sync(); apply(); });
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        for (var k = 0; k < entries.length; k++) {
          var q = entries[k].intersectionRatio || 0;
          if (q >= 0.3) inView = true; else if (q < 0.15) inView = false;
        }
        apply();
      }, { threshold: [0, 0.1, 0.14, 0.15, 0.16, 0.29, 0.3, 0.31, 0.6, 1] });
      io.observe(wrap);
    }
    sync();
    apply();
    return {
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        un.forEach(function (fn) { try { fn(); } catch (e) { /* 忽略 */ } });
        un.length = 0;
        if (io) { try { io.disconnect(); } catch (e1) { /* 忽略 */ } io = null; }
        try { video.pause(); } catch (e2) { /* 忽略 */ }
        try { video.removeAttribute('src'); video.load(); } catch (e3) { /* 忽略 */ }
      },
      _debug: function () { return { idx: idx, manual: manual, blocked: blocked, inView: inView, hidden: hidden, paused: video.paused, muted: video.muted, t: +video.currentTime.toFixed(2), src: (video.getAttribute('src') || '').split('/').pop() }; }
    };
  }
  var homePrev = null;
  function unmountHomePreview() {
    if (homePrev && homePrev.destroy) { try { homePrev.destroy(); } catch (e) { /* 忽略 */ } }
    homePrev = null;
  }
  /* ======================================================================
     四·二、首页交互实验九卡：每张卡片进入视口时静音自动播放、离屏暂停
     - 只给进入视口附近的视频装 src，避免九段同时下载解码
     - 减弱动效 / 省流：保留真实海报，不自动加载视频；点卡片仍直达详情
     ====================================================================== */
  function mountHomeEngine(root) {
    if (!root) return null;
    var cards = Array.prototype.slice.call(root.querySelectorAll('.engcards--home .engcard'));
    if (!cards.length) return null;
    var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
    var manual = mqReduce.matches || !!(conn && conn.saveData);
    var hidden = !!document.hidden, destroyed = false;
    var io = null, un = [];
    var items = cards.map(function (card) {
      var v = card.querySelector('.engcard__video');
      var it = { card: card, video: v, src: v ? (v.getAttribute('data-src') || '') : '', loaded: false, inView: false, blocked: false, failed: false };
      if (v) {
        un.push(on(v, 'error', function () { it.failed = true; it.card.classList.add('is-mediafail'); }));
      }
      return it;
    });
    function load(it) {
      if (it.loaded || !it.video || !it.src) return;
      it.loaded = true;
      try { it.video.src = it.src; it.video.load(); } catch (e) { it.failed = true; }
    }
    function play(it) {
      var v = it.video;
      if (manual || destroyed || hidden || it.failed || it.blocked || !v) return;
      load(it);
      v.muted = true;
      if (!v.paused) return;
      try {
        var p = v.play();
        if (p && p.catch) p.catch(function (err) {
          if (destroyed) return;
          if (err && err.name === 'NotAllowedError') it.blocked = true;
        });
      } catch (e) { it.blocked = true; }
    }
    function pause(it) {
      var v = it.video;
      if (v && !v.paused) { try { v.pause(); } catch (e) { /* 忽略 */ } }
    }
    function apply(it) {
      if (destroyed) return;
      if (it.inView && !hidden) play(it); else pause(it);
    }
    function applyAll() { items.forEach(apply); }
    function disconnectAll() { if (io) { try { io.disconnect(); } catch (e) { /* 忽略 */ } io = null; } }
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        for (var k = 0; k < entries.length; k++) {
          var en = entries[k], q = en.intersectionRatio || 0;
          var idx = cards.indexOf(en.target), it = items[idx];
          if (it) { it.inView = en.isIntersecting && q > 0; apply(it); }
        }
      }, { threshold: [0, 0.000001] });
      cards.forEach(function (c) { io.observe(c); });
    } else {
      function checkCards() {
        items.forEach(function (it) {
          var r = it.card.getBoundingClientRect();
          it.inView = r.bottom > 0 && r.top < window.innerHeight && r.left < window.innerWidth && r.right > 0;
          apply(it);
        });
      }
      un.push(on(window, 'scroll', checkCards, { passive: true }));
      un.push(on(window, 'resize', checkCards));
      checkCards();
    }
    un.push(on(document, 'visibilitychange', function () { hidden = !!document.hidden; applyAll(); }));
    un.push(on(window, 'resize', function () { applyAll(); }));
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      un.forEach(function (fn) { try { fn(); } catch (e) { /* 忽略 */ } });
      un.length = 0;
      disconnectAll();
      items.forEach(function (it) {
        var v = it.video; if (!v) return;
        try { v.pause(); } catch (e1) { /* 忽略 */ }
        try { v.removeAttribute('src'); v.load(); } catch (e2) { /* 忽略 */ }
      });
    }
    return { destroy: destroy, _debug: function () { return { manual: manual, playing: items.filter(function (it) { return it.video && !it.video.paused; }).length, inView: items.filter(function (it) { return it.inView; }).length, loaded: items.filter(function (it) { return it.loaded; }).length }; } };
  }

  /* 首页「校园公众号」推文图带：可拨动预览（触摸原生横滑；鼠标按住拖动；拖过之后不触发点按跳转） */
  function mountWxRail(rail) {
    if (!rail) return null;
    var un = [];
    var down = false, moved = false, sx = 0, sl = 0, pid = null;
    function finish(suppress) {
      if (!down) return;
      down = false; pid = null;
      rail.classList.remove('is-dragging');
      if (suppress && moved) {
        rail.setAttribute('data-dragged', '1');
        setTimeout(function () { rail.removeAttribute('data-dragged'); }, 60);
      }
    }
    un.push(on(rail, 'pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = true; moved = false; pid = e.pointerId; sx = e.clientX; sl = rail.scrollLeft;
      rail.classList.add('is-dragging');
    }));
    un.push(on(rail, 'pointermove', function (e) {
      if (!down || e.pointerId !== pid) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        try { rail.setPointerCapture(pid); } catch (e1) { /* 忽略 */ }
      }
      if (moved) {
        rail.scrollLeft = sl - dx;
        if (e.cancelable) e.preventDefault();
      }
    }));
    un.push(on(rail, 'dragstart', function (e) { e.preventDefault(); }));
    un.push(on(rail, 'pointerup', function () { finish(true); }));
    un.push(on(rail, 'pointercancel', function () { finish(true); }));
    un.push(on(rail, 'click', function (e) {
      if (rail.getAttribute('data-dragged')) { e.preventDefault(); e.stopPropagation(); }
    }, true));
    /* 横向滚轮（触控板横滑 / Shift + 滚轮）直接拨动图带，不抢整页纵向滚动 */
    un.push(on(rail, 'wheel', function (e) {
      var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      var max = rail.scrollWidth - rail.clientWidth;
      if (max <= 0) return;
      var will = rail.scrollLeft + dx;
      if ((dx > 0 && rail.scrollLeft < max - 1) || (dx < 0 && rail.scrollLeft > 1)) {
        e.preventDefault();
        rail.scrollLeft = Math.max(0, Math.min(max, will));
      }
    }, { passive: false }));
    /* 键盘左右键拨动（焦点在图带上时） */
    un.push(on(rail, 'keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      rail.scrollBy({ left: e.key === 'ArrowRight' ? 168 : -168, behavior: 'smooth' });
    }));
    return {
      destroy: function () { un.forEach(function (fn) { try { fn(); } catch (e) { /* 忽略 */ } }); rail.classList.remove('is-dragging'); }
    };
  }
  var homeRail = null;
  var homeEngine = null;
  function unmountHomeRail() {
    if (homeRail && homeRail.destroy) { try { homeRail.destroy(); } catch (e) { /* 忽略 */ } }
    homeRail = null;
  }
  function unmountHomeEngine() {
    if (homeEngine && homeEngine.destroy) { try { homeEngine.destroy(); } catch (e) { /* 忽略 */ } }
    homeEngine = null;
  }
  function mountHome(root) {
    unmountHomePreview();
    unmountHomeRail();
    unmountHomeEngine();
    if (!root) return;
    var wrap = root.querySelector('#s06 .engprev');
    if (wrap) homePrev = mountHomePreview(wrap);
    var engGrid = root.querySelector('#s06 .engcards--home');
    if (engGrid) homeEngine = mountHomeEngine(root);
    var rail = root.querySelector('#s06 .wxpk__rail');
    if (rail) homeRail = mountWxRail(rail);
  }

  /* ======================================================================
     对外：挂载 / 卸载
     ====================================================================== */
  function unmount() {
    unmountHomePreview();
    unmountHomeRail();
    unmountHomeEngine();
    unmountWechat();
    ['rep', 'pap'].forEach(function (k) {
      if (state[k] && state[k].un) state[k].un.forEach(function (fn) { try { fn(); } catch (e) {} });
      state[k] = null;
    });
    if (state.eng) { try { if (state.eng.destroy) state.eng.destroy(); else state.eng.pause(); } catch (e2) {} state.eng = null; }
  }

  function mount(root) {
    if (!root) return;
    unmount();
    var flow = root.querySelector('.press-process');
    if (flow) { WillaPress.mountWorkflow(flow); return; }
    if (root.querySelector('#wxWallApp')) { mountWechat(root.querySelector('#wxWallApp')); return; }
    if (root.querySelector('#reportIndex')) { state.rep = mountReportIndex(root); return; }
    if (root.querySelector('#paperIndex')) { state.pap = mountPaperIndex(root); return; }
    if (root.querySelector('#engIndex, #aeIndex')) { state.eng = mountEngine(root); return; }
  }

  window.R5 = {
    mount: mount,
    mountHome: mountHome,
    unmount: unmount,
    isReaderOpen: function () { return !!(state.wx && state.wx.readerOpen); },
    scrollWechatTo: scrollWechatTo,
    openWechatReader: openWechatReader,
    _wx: function () { return state.wx ? { mode: state.wx.mode, readerOpen: state.wx.readerOpen, readerId: state.wx.reader ? state.wx.reader.id : null } : null; },
    _eng: function () { return state.eng && state.eng._debug ? state.eng._debug() : null; },
    _homeEng: function () { return homePrev && homePrev._debug ? homePrev._debug() : null; },
    _homeEngCards: function () { return homeEngine && homeEngine._debug ? homeEngine._debug() : null; },
    _debug: function () {
      var st = state.wx;
      if (!st) return null;
      return {
        mode: st.mode, mobile: st.mobile, paused: st.userPaused, hover: st.hover, focusIn: st.focusIn, inView: st.inView,
        dragging: st.dragging, readerOpen: st.readerOpen, raf: !!st.raf, panX: st.panX, panMin: st.panMin, panMax: st.panMax,
        canvasW: st.canvasW, viewW: st.viewW,
        cols: st.cols.map(function (c) { return { i: c.i, w: c.w, n: c.items.length, H: c.totalH, off: c.off, speed: c.speed, tf: c.seqEls[0].style.transform }; })
      };
    }
  };
})();
