/* ==========================================================================
   第 6 轮 · 交付打磨脚本（依赖：无；须在 round5.js / app.js 之前加载）
   - W6.frame：全站唯一的 requestAnimationFrame 调度器（页面不可见时自动暂停）
   - W6.cursor：精细指针设备上的蓝点跟随层（文字 / 输入 / 阅读器 / 触摸屏不启用）
   - W6.timing：按压 100ms / 悬停 200ms / 切换 360ms / 主转场 550ms
   ========================================================================== */
(function () {
  'use strict';
  var W = window.W6 = window.W6 || {};
  W.timing = { press: 100, hover: 200, switch: 360, main: 550 };

  /* ====================================================================== */
  /* 一、统一调度器                                                         */
  /* ====================================================================== */
  var cbs = [];
  var raf = 0;
  var lastT = 0;
  var running = false;
  var tickCount = 0;

  function loop(t) {
    raf = 0;
    if (document.hidden) { lastT = 0; return; }
    running = true;
    tickCount++;
    var dt = lastT ? Math.min(64, Math.max(0, t - lastT)) : 16;
    lastT = t;
    var snap = cbs.slice();
    for (var i = 0; i < snap.length; i++) {
      if (cbs.indexOf(snap[i]) < 0) continue;
      try { snap[i](t, dt); } catch (e) { if (window.console) console.error(e); }
    }
    running = false;
    if (cbs.length && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function ensure() {
    if (raf || running || !cbs.length || document.hidden) return;
    lastT = 0;
    raf = requestAnimationFrame(loop);
  }
  function addFrame(fn) {
    if (typeof fn !== 'function' || cbs.indexOf(fn) >= 0) return;
    cbs.push(fn);
    ensure();
  }
  function removeFrame(fn) {
    var i = cbs.indexOf(fn);
    if (i >= 0) cbs.splice(i, 1);
    if (!cbs.length && raf && !running) { cancelAnimationFrame(raf); raf = 0; lastT = 0; }
  }
  function pauseAllForHidden() {
    if (document.hidden) {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      lastT = 0;
      cursorHide();
    }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { pauseAllForHidden(); }
    else { lastT = 0; ensure(); cursorRefresh(); }
  });
  window.addEventListener('pagehide', function () {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    lastT = 0;
  });
  window.addEventListener('pageshow', function () { lastT = 0; ensure(); });
  W.frame = {
    add: addFrame,
    remove: removeFrame,
    count: function () { return cbs.length; },
    running: function () { return !!raf; }
  };

  /* ====================================================================== */
  /* 二、精细指针蓝点跟随                                                   */
  /* ====================================================================== */
  var fineMq = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : null;
  var coarseMq = window.matchMedia ? window.matchMedia('(pointer: coarse)') : null;
  var reduceMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var docEl = document.documentElement;

  var cur = {
    on: false, shown: false, x: 0, y: 0, cx: 0, cy: 0, mode: 'hidden',
    label: '', hot: false, down: false, lastTarget: null, snap: true,
    el: null, dot: null, lbl: null, enabledOnce: false
  };

  function cursorAllowed() {
    if (!fineMq || !fineMq.matches) return false;
    if (coarseMq && coarseMq.matches) return false;
    if (reduceMq && reduceMq.matches) return false;
    return true;
  }
  function ensureCursorEl() {
    if (cur.el) return;
    var el = document.createElement('div');
    el.className = 'w6-cursor';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="w6-cursor__dot"></span><span class="w6-cursor__label"></span>';
    document.body.appendChild(el);
    cur.el = el;
    cur.dot = el.querySelector('.w6-cursor__dot');
    cur.lbl = el.querySelector('.w6-cursor__label');
  }
  function cursorApply() {
    if (!cur.el) return;
    var dotOn = cur.on && cur.shown && cur.mode === 'dot';
    cur.el.classList.toggle('is-on', dotOn);
    cur.el.classList.toggle('has-label', dotOn && !!cur.label);
    cur.el.classList.toggle('is-hot', dotOn && !!cur.hot);
    cur.el.classList.toggle('is-down', dotOn && cur.down);
    if (cur.lbl && cur.lbl.textContent !== cur.label) cur.lbl.textContent = cur.label;
    docEl.classList.toggle('w6-dot-on', dotOn);
  }
  function cursorHide() {
    cur.shown = false;
    cur.lastTarget = null;
    cursorApply();
  }
  function cursorSetTarget(target) {
    if (!cur.on) return;
    if (document.body.classList.contains('wx-reading') || docEl.classList.contains('wxr-lock')) {
      cur.mode = 'native'; cur.label = ''; cur.hot = false; cur.lastTarget = null; cursorApply(); return;
    }
    if (!cur.shown) { cursorApply(); return; }
    var mode = 'dot', label = '', hot = false;
    var el = target && target.nodeType === 1 ? target : (target && target.parentElement) || null;
    if (!el || el === docEl || el === document.body) {
      mode = 'dot';
    } else if (document.body.classList.contains('wx-reading') || el.closest('.wxr') || docEl.classList.contains('wxr-lock')) {
      /* 阅读器：保留系统指针与选择行为 */
      mode = 'native';
    } else if (el.closest('input,textarea,select,option,[contenteditable="true"],[contenteditable=""]')) {
      mode = 'native';
    } else if (el.closest('.gal-slide.is-active')) {
      mode = 'dot'; label = '查看 ↗';
    } else if (el.closest('.wxw__canvas')) {
      mode = 'dot'; label = '拖动';
    } else if (el.closest('#introBadge.badge')) {
      mode = 'dot'; label = '拖动';
    } else if (el.closest('a,button,[role="button"],summary,label[for]')) {
      mode = 'dot'; hot = true;
    } else if (el.closest('.gal__stage')) {
      mode = 'dot'; label = '拖动';
    } else if (el.closest('p,h1,h2,h3,h4,h5,h6,li,dd,dt,blockquote,figcaption,td,th,label,code,pre')) {
      mode = 'native';
    }
    if (mode === 'dot' && cur.down && window.getSelection) {
      try {
        var sel = window.getSelection();
        if (sel && !sel.isCollapsed && String(sel).length) mode = 'native';
      } catch (e) { /* 忽略 */ }
    }
    cur.lastTarget = el;
    if (cur.mode === mode && cur.label === label && cur.hot === hot) { cursorApply(); return; }
    cur.mode = mode; cur.label = label; cur.hot = hot;
    cursorApply();
  }
  function cursorRefresh() {
    if (!cur.on || !cur.shown) return;
    var el = null;
    try { el = document.elementFromPoint(cur.x, cur.y); } catch (e) { el = null; }
    if (!el) { cursorHide(); return; }
    if (el === cur.el) { cursorHide(); return; }
    cursorSetTarget(el);
  }
  function cursorStep(now, dt) {
    if (!cur.on) return;
    /* 阅读层打开 / 原目标被替换（如翻卡、开场结束）时，无需等鼠标移动就恢复 */
    if (cur.shown) {
      if (docEl.classList.contains('wxr-lock') || document.body.classList.contains('wx-reading')) {
        if (cur.mode !== 'native') cursorSetTarget(null);
      } else if (cur.lastTarget && !document.contains(cur.lastTarget)) {
        cursorRefresh();
      }
    }
    var k = 1 - Math.exp(-(dt || 16) / 48);
    cur.cx += (cur.x - cur.cx) * k;
    cur.cy += (cur.y - cur.cy) * k;
    if (Math.abs(cur.x - cur.cx) < 0.04) cur.cx = cur.x;
    if (Math.abs(cur.y - cur.cy) < 0.04) cur.cy = cur.y;
    if (cur.el) cur.el.style.transform = 'translate3d(' + cur.cx.toFixed(2) + 'px,' + cur.cy.toFixed(2) + 'px,0)';
  }
  function cursorEnable() {
    if (cur.on || !cursorAllowed()) return;
    ensureCursorEl();
    cur.on = true;
    cur.enabledOnce = true;
    addFrame(cursorStep);
  }
  function cursorDisable() {
    if (!cur.on) return;
    cur.on = false;
    removeFrame(cursorStep);
    cursorHide();
    docEl.classList.remove('w6-cursor-on', 'w6-dot-on');
  }

  function onPointerMove(e) {
    if (!cur.on) return;
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    cur.x = e.clientX; cur.y = e.clientY;
    if (!cur.shown || cur.snap) {
      cur.cx = cur.x; cur.cy = cur.y; cur.snap = false;
    }
    if (!cur.shown) { cur.shown = true; cur.lastTarget = null; }
    cursorSetTarget(e.target);
    if (cur.el) cur.el.style.transform = 'translate3d(' + cur.cx.toFixed(2) + 'px,' + cur.cy.toFixed(2) + 'px,0)';
  }
  function onPointerOver(e) {
    if (!cur.on || !cur.shown) return;
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (e.target !== cur.lastTarget) cursorSetTarget(e.target);
  }
  function onPointerDown(e) {
    if (!cur.on) return;
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    cur.down = true;
    if (e.target) cursorSetTarget(e.target);
    cursorApply();
  }
  function onPointerUp(e) {
    if (!cur.on) return;
    cur.down = false;
    if (e && e.target) cursorSetTarget(e.target);
    else cursorRefresh();
    cursorApply();
  }

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
  document.addEventListener('pointerup', onPointerUp, { passive: true, capture: true });
  document.addEventListener('pointercancel', onPointerUp, { passive: true, capture: true });
  window.addEventListener('scroll', function () {
    if (cur.on && cur.shown) cursorRefresh();
  }, { passive: true });
  window.addEventListener('blur', function () { if (cur.on) cursorHide(); });
  document.documentElement.addEventListener('mouseleave', function () { if (cur.on) cursorHide(); });
  document.addEventListener('mouseenter', function () { if (cur.on) cur.snap = true; });
  window.addEventListener('hashchange', function () {
    if (!cur.on) return;
    cur.lastTarget = null;
    setTimeout(function () { if (cur.on && cur.shown) cursorRefresh(); }, 60);
  });
  ['fine', 'coarse', 'reduce'].forEach(function (k) {
    var mq = k === 'fine' ? fineMq : k === 'coarse' ? coarseMq : reduceMq;
    if (!mq) return;
    var handler = function () {
      if (cursorAllowed()) cursorEnable(); else cursorDisable();
    };
    if (mq.addEventListener) mq.addEventListener('change', handler);
    else if (mq.addListener) mq.addListener(handler);
  });

  function initCursor() {
    if (!document.body) return;
    if (cursorAllowed()) cursorEnable(); else cursorDisable();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCursor);
  else initCursor();

  /* ====================================================================== */
  /* 三、键盘可达性补全（跳过导航 / 手机菜单 Esc）                           */
  /* ====================================================================== */
  function initA11y() {
    var skip = document.querySelector('.skip-link');
    var main = document.getElementById('main');
    if (skip && main) {
      skip.addEventListener('click', function (e) {
        e.preventDefault();
        if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
        try { main.focus({ preventScroll: true }); } catch (err) { main.focus(); }
        try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (err2) { window.scrollTo(0, 0); }
      });
    }
    var mb = document.getElementById('navMenuBtn');
    var nav = document.getElementById('nav');
    var sheet = document.getElementById('navSheet');
    if (mb && nav) {
      document.addEventListener('keydown', function (e) {
        if (!nav.classList.contains('is-open')) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          mb.click();
          try { mb.focus(); } catch (err) { /* 忽略 */ }
          return;
        }
        /* 手机菜单展开时把 Tab 焦点限制在导航层内，避免跑到被遮住的正文 */
        if (e.key === 'Tab') {
          var els = Array.prototype.filter.call(nav.querySelectorAll('a[href],button:not([disabled])'), function (el) {
            return el.getClientRects().length > 0;
          });
          if (!els.length) return;
          var first = els[0], last = els[els.length - 1];
          if (!nav.contains(document.activeElement)) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          } else if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });
      mb.addEventListener('click', function () {
        setTimeout(function () {
          if (nav.classList.contains('is-open') && sheet) {
            var a = sheet.querySelector('a[href]');
            if (a) { try { a.focus({ preventScroll: true }); } catch (err) { /* 忽略 */ } }
          }
        }, 40);
      });
    }
  }
  W.initA11y = initA11y;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initA11y);
  else initA11y();

  /* ====================================================================== */
  /* 调试与验收探针                                                         */
  /* ====================================================================== */
  W._debug = function () {
    var el = cur.el;
    return {
      timing: W.timing,
      scheduler: { count: cbs.length, running: !!raf, hidden: !!document.hidden, ticks: tickCount, lastT: lastT },
      cursor: {
        enabled: cur.on, shown: cur.shown, mode: cur.mode, label: cur.label, hot: cur.hot,
        x: cur.x, y: cur.y, cx: cur.cx, cy: cur.cy,
        fine: !!(fineMq && fineMq.matches), coarse: !!(coarseMq && coarseMq.matches),
        reduce: !!(reduceMq && reduceMq.matches),
        hasEl: !!el, dotOn: docEl.classList.contains('w6-dot-on'),
        pointerEvents: el ? getComputedStyle(el).pointerEvents : null
      }
    };
  };
})();