/* ==========================================================================
   willa-v2 · 首页与 Hash 路由
   路由：
     #/home                                   首页
     #/detail/<作品key>                     七个作品详情
     #/detail/ai/<ip|report|wechat|paper|engine>
     #/detail/ai/report/<slug>              产业调研报告正文
     #/detail/ai/paper/<key>                论文研读正文
   ========================================================================== */
(function () {
  'use strict';

  var ROLES = ['home','pm', 'ui', 'ip'];
  var DEFAULT_ROLE = 'home';
  var HOME_TITLE = '王雪媛 Willa · 个人作品集';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var homeEl = document.getElementById('homeView');
  var detailEl = document.getElementById('detailView');
  var stageEl = document.getElementById('detailStage');
  var navEl = document.getElementById('nav');
  var menuBtn = document.getElementById('navMenuBtn');
  var sheetEl = document.getElementById('navSheet');
  var menuTxt = document.getElementById('navMenuTxt');

  var current = { view: 'home', role: DEFAULT_ROLE, detailKey: '' };
  var savedY = 0;
  var lastTriggerHref = '';
  var toastTimer = null;
  var wxWallPending = false;

  /* ---------------------------------------------------------------- 小工具 */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  /* 瞬时定位滚动：避免 html{scroll-behavior:smooth} 让“进详情回顶 / 返回恢复位置”变成慢动画 */
  function jumpTo(y) {
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    /* 显式 instant：避免 html{scroll-behavior:smooth} 把转场/复位滚动变成慢速动画 */
    try { window.scrollTo({ top: y || 0, left: 0, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, y || 0); }
    root.style.scrollBehavior = prev || '';
  }
  function coverUrl(id) { return 'assets/folio/cover-' + id + '.jpg'; }
  function ratioOf(id) { return COVER_RATIO[id] || '1600 / 1000'; }
  function dimsOf(id) { return ratioOf(id).indexOf('900') >= 0 ? [1600, 900] : [1600, 1000]; }
  function coverImg(id, alt, eager) {
    var d = dimsOf(id);
    return '<img src="' + coverUrl(id) + '" alt="' + alt + '" width="' + d[0] + '" height="' + d[1] + '"' +
      (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }

  /* ---------------------------------------------------------------- 首屏海报
     精修后只保留：姓名、放大的 Willa 字标、从字标右后方探头的半身公仔、底部居中的手绘下箭头。
     学校信息放在简介。 */
  /* Fraunces 60pt ExtraBold Italic. The separate i dot is the landing point for the opening animation.
     Copyright 2020 The Fraunces Project Authors, SIL OFL. */
  function heroWordmarkSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="hero__wordmark" viewBox="0 0 920 330" role="img" aria-label="Willa" focusable="false"><g id="willa-wordmark" fill="#2056ec"><g class="wm-letter wm-w" id="letter-w"><path d="M173.72 109.73 183.74 124.09 104.58 258.4Q101.57 263.51 99.82 267.14Q98.07 270.77 96.23 276.38L92.89 287.27Q91.05 292.56 87.46 295.28Q83.87 298 76.52 298H39.45Q32.77 298 29.85 295.11Q26.93 292.23 28.76 286.29L33.1 269.79Q33.94 266.81 34.36 263.27Q34.77 259.72 34.61 255.59Q34.61 250.81 34.69 239.92Q34.77 229.03 34.86 214.26Q34.94 199.5 35.02 183Q35.11 166.5 35.11 150.16Q35.11 133.82 35.11 119.96Q35.11 106.1 34.94 96.86Q34.94 91.58 34.02 88.28Q33.1 84.98 29.43 83.83L23.59 82.18Q20.41 80.86 18.91 79.13Q17.41 77.39 17.41 74.42Q17.41 70.96 20.08 68.98Q22.75 67 27.93 67H115.27Q120.45 67 122.45 68.9Q124.45 70.79 124.45 73.76Q124.45 76.73 122.7 78.88Q120.95 81.02 117.61 82.34L108.42 84.32Q103.24 85.64 101.07 89.44Q98.9 93.23 98.57 101.16Q98.4 106.6 98.15 116.09Q97.9 125.57 97.57 138.12Q97.23 150.66 96.9 165.42Q96.56 180.19 96.23 196.11Q95.9 212.03 95.56 228.29Q95.23 244.54 95.06 260.05L79.86 265.82ZM274.75 74.92Q274.75 71.45 277.43 69.23Q280.1 67 285.11 67H349.74Q354.75 67 356.67 68.9Q358.59 70.79 358.59 74.09Q358.59 79.21 351.74 82.18L346.9 84.32Q341.55 86.8 335.46 92.99Q329.36 99.17 323.27 107.67Q317.17 116.17 311.66 125.74L236.68 257.57Q234.34 261.37 232.84 265.25Q231.33 269.12 229.5 275.39L226.32 286.78Q225.15 292.39 221.23 295.19Q217.31 298 211.96 298H172.55Q167.21 298 164.45 294.37Q161.69 290.74 163.53 284.8L166.54 273.58Q167.54 270.28 168.29 266.81Q169.04 263.35 168.88 260.05Q168.54 252.95 168.46 240.25Q168.37 227.55 168.29 211.62Q168.21 195.7 168.12 178.7Q168.04 161.71 167.87 145.7Q167.71 129.7 167.37 116.75Q167.04 103.79 166.54 96.37Q166.04 90.43 164.87 87.46Q163.7 84.49 159.86 83.33L155.68 81.69Q153.34 80.53 152.01 78.88Q150.67 77.23 150.67 75.25Q150.67 71.12 153.43 69.06Q156.18 67 161.19 67H241.69Q245.69 67 248.03 68.73Q250.37 70.47 250.37 74.09Q250.37 76.9 248.37 78.96Q246.36 81.02 242.86 82.51L235.17 84.66Q230 86.3 227.99 90.35Q225.99 94.39 226.16 102.97Q226.16 108.25 226.24 119.22Q226.32 130.19 226.41 144.63Q226.49 159.07 226.57 175.16Q226.66 191.25 226.82 207.09Q226.99 222.93 227.24 236.7Q227.49 250.48 227.66 260.38L213.3 263.51L293.29 122.94Q300.81 109.24 299.05 98.6Q297.3 87.95 285.78 83.66L279.43 81.35Q274.75 79.04 274.75 74.92Z"/></g>
<g class="wm-letter wm-i" id="letter-i"><path id="i-stem" d="M399.16 247.18Q395.15 259.39 396.23 264.01Q397.32 268.63 400.99 268.63Q403.33 268.63 406 266.98Q408.68 265.33 412.52 261.2Q415.52 258.4 417.28 257.9Q419.03 257.41 420.87 258.24Q423.04 259.23 423.2 262.36Q423.37 265.5 420.7 270.44Q413.52 284.47 398.32 293.3Q383.12 302.12 361.75 302.12Q347.22 302.12 340.37 296.76Q333.52 291.4 333.27 281.33Q333.02 271.27 337.87 257.41L358.57 197.35Q362.58 186.13 361.58 181.59Q360.58 177.06 357.07 177.06Q354.57 177.06 351.81 178.7Q349.06 180.35 344.55 184.81Q341.71 187.12 339.87 187.7Q338.03 188.27 336.2 187.62Q334.03 186.46 333.94 183.49Q333.86 180.52 336.36 175.9Q344.71 160.88 360.08 151.4Q375.44 141.91 394.98 141.91Q407.67 141.91 414.69 147.27Q421.7 152.63 422.87 163.11Q424.04 173.59 418.86 188.77Z"/></g>
<path class="wm-i-dot" id="i-dot" d="M403 124.25Q388.13 124.25 380.2 117.32Q372.27 110.39 372.44 100Q372.44 91.25 377.86 83.17Q383.29 75.08 393.06 69.97Q402.83 64.85 416.36 64.85Q432.56 64.85 439.82 72.03Q447.09 79.21 447.09 89.27Q446.92 99.01 441.57 107.01Q436.23 115.01 426.38 119.63Q416.52 124.25 403 124.25Z"/>
<g class="wm-letter wm-l1" id="letter-l1"><path d="M550.24 58.91Q568.27 58.91 577.12 66.59Q585.97 74.26 585.97 84.82Q585.97 94.72 579.96 100.91Q573.95 107.09 562.76 107.09Q555.75 107.09 550.24 104.45Q544.73 101.81 539.97 98.35Q535.21 94.88 530.7 92.33Q526.19 89.77 521.01 89.77Q517.5 89.77 514.92 91.25Q512.33 92.74 510.91 95.38Q509.49 98.02 509.32 101.48Q509.32 106.27 512.16 110.97Q515 115.67 518.84 121.2Q522.68 126.73 525.77 133.58Q528.86 140.42 529.69 149.17Q530.53 157.91 527.19 169.47L504.14 246.85Q500.3 259.56 501.31 264.01Q502.31 268.46 505.98 268.46Q508.82 268.46 511.66 266.73Q514.5 265 518.51 260.71Q521.35 258.07 523.1 257.49Q524.85 256.92 526.69 257.74Q528.86 258.73 529.03 261.87Q529.19 265 526.69 269.95Q522.01 279.36 513.41 286.62Q504.81 293.88 493.12 298Q481.43 302.12 467.4 302.12Q452.71 302.12 445.94 296.76Q439.18 291.4 438.68 281.42Q438.18 271.44 442.35 257.41L486.27 111.38Q494.62 83.66 511.07 71.29Q527.52 58.91 550.24 58.91Z"/></g>
<g class="wm-letter wm-l2" id="letter-l2"><path d="M658.24 58.91Q676.27 58.91 685.12 66.59Q693.97 74.26 693.97 84.82Q693.97 94.72 687.96 100.91Q681.95 107.09 670.76 107.09Q663.75 107.09 658.24 104.45Q652.73 101.81 647.97 98.35Q643.21 94.88 638.7 92.33Q634.19 89.77 629.01 89.77Q625.5 89.77 622.92 91.25Q620.33 92.74 618.91 95.38Q617.49 98.02 617.32 101.48Q617.32 106.27 620.16 110.97Q623 115.67 626.84 121.2Q630.68 126.73 633.77 133.58Q636.86 140.42 637.69 149.17Q638.53 157.91 635.19 169.47L612.14 246.85Q608.3 259.56 609.31 264.01Q610.31 268.46 613.98 268.46Q616.82 268.46 619.66 266.73Q622.5 265 626.51 260.71Q629.35 258.07 631.1 257.49Q632.85 256.92 634.69 257.74Q636.86 258.73 637.03 261.87Q637.19 265 634.69 269.95Q630.01 279.36 621.41 286.62Q612.81 293.88 601.12 298Q589.43 302.12 575.4 302.12Q560.71 302.12 553.94 296.76Q547.18 291.4 546.68 281.42Q546.18 271.44 550.35 257.41L594.27 111.38Q602.62 83.66 619.07 71.29Q635.52 58.91 658.24 58.91Z"/></g>
<g class="wm-letter wm-a" id="letter-a"><path d="M813.32 247.18Q809.98 259.88 811.07 264.42Q812.15 268.96 815.66 268.96Q818.16 268.96 820.75 267.31Q823.34 265.66 827.18 261.53Q830.19 258.89 831.94 258.32Q833.7 257.74 835.53 258.56Q837.7 259.56 837.87 262.69Q838.04 265.82 835.37 270.94Q828.35 284.63 813.66 293.38Q798.96 302.12 781.09 302.12Q767.23 302.12 761.47 295.77Q755.71 289.42 755.71 278.2Q755.71 274.57 756.12 270.28Q756.54 265.99 757.46 261.04Q758.38 256.09 759.55 250.89Q760.72 245.69 762.22 240.41L765.73 248.5Q760.05 265.33 750.2 277.38Q740.34 289.42 727.23 295.77Q714.12 302.12 698.43 302.12Q677.22 302.12 665.86 288.93Q654.5 275.73 657.01 249.82Q658.35 233.81 664.69 218.06Q671.04 202.3 681.98 188.61Q692.91 174.91 707.94 164.35Q722.98 153.79 741.76 147.85Q760.55 141.91 782.59 141.91Q802.63 141.91 816.83 144.63Q831.02 147.35 838.37 151.64Q845.72 155.94 845.05 160.56Q844.55 164.84 841.8 166.58Q839.04 168.31 836.12 170.12Q833.2 171.94 832.03 176.56ZM718.47 251.14Q717.3 264.18 720.05 269.21Q722.81 274.24 727.15 274.24Q731.99 274.24 737.17 270.03Q742.35 265.82 747.61 257.74Q752.87 249.66 757.88 238.44Q762.89 227.22 767.23 213.11Q771.57 199 774.91 182.66Q777.58 170.45 776.16 164.35Q774.75 158.25 768.73 158.25Q762.05 158.25 755.29 163.94Q748.53 169.63 742.35 179.37Q736.17 189.1 731.16 201.14Q726.15 213.19 722.81 226.14Q719.47 239.09 718.47 251.14Z"/></g></g></svg>`;
  }

  function heroHTML() {
    return '<section class="hero" id="s01" aria-label="首屏">' +
      '<canvas class="hero__light" aria-hidden="true"></canvas>' +
      '<div class="hero__canvas">' +
        '<h1 class="hero__greet" id="heroGreet">嗨，我是王雪媛。</h1>' +
        '<div class="hero__stage">' +
          heroWordmarkSVG() +
          '<img class="hero__peek" src="assets/img/willa-peek.png" alt="Willa 公仔：黑色长发、细银边眼镜、米白针织开衫，从字标右后方探出头来" width="768" height="1107" fetchpriority="high" draggable="false">' +
        '</div>' +
        '<a class="hero__down" href="#about" data-scroll="about" aria-label="向下滚动，看自我介绍">' +
          '<svg class="hero__down-ico" viewBox="0 0 72 96" fill="none" aria-hidden="true" focusable="false">' +
            '<path d="M38 7 C36 28 40 50 37 75" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>' +
            '<path d="M12 57 C21 68 29 77 37 87 C45 77 55 66 62 54" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
        '</a>' +
      '</div>' +
    '</section>';
  }

  /* ---------------------------------------------------------------- 简介（第二轮补充修改：渐进式杂志叙事）
     三部分：
       Part 1 有趣的自我介绍 —— 学校/专业/届别小字置顶 + 三行自述（荧光笔随滚动划过 + 真实作品贴纸弹出 + 关键词链接）
       Part 2 个人兴趣与思考 —— 主标题 / 中段小字 / 结尾放大高潮；手绘元素与下划线随滚动出现
       Part 3 作品引导 —— 三个 Folder Float 文件夹（做产品 / 画角色 / 试工具）
     所有动效由滚动进度推导（见下方 updateNarrative），不锁屏、不排队，向上滚可逆。 */
  var SELF_INTRO_LINES = [
    { key: 'sloth', before: '我给冥想 App 画过', kw: '一只树懒', href: '#/detail/guanmo', label: '一只树懒：打开观默 STILL', after: '，', img: 'assets/img/sticker-sloth.png', w: 320, h: 320 },
    { key: 'kite', before: '给', kw: '潍坊的风筝', href: '#/detail/yunyuanlu', label: '潍坊的风筝：打开云鸢录', after: '起了名字，', img: 'assets/img/sticker-kite.png', w: 350, h: 318 },
    { key: 'ai', before: '还把做公众号时的老办法，', kw: '教给了 AI', href: '#/detail/ai/typesetting', label: '教给了 AI：打开排版工作流', after: '。', img: 'assets/img/sticker-ai.png', w: 291, h: 310 }
  ];

  function doodleSVG(kind) {
    if (kind === 'pencil') {
      return '<svg class="doodle doodle--pencil" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">' +
        '<path pathLength="1" d="M8 36 L11 26 L30 7 C32 5 36 5 38 8 C40 10 40 13 38 15 L18 34 L8 36 Z"/>' +
        '<path pathLength="1" d="M11 26 L18 34"/>' +
        '<path pathLength="1" d="M26 11 L34 19"/>' +
      '</svg>';
    }
    if (kind === 'code') {
      return '<svg class="doodle doodle--code" viewBox="0 0 60 40" fill="none" aria-hidden="true" focusable="false">' +
        '<path pathLength="1" d="M20 8 L6 20 L20 32"/>' +
        '<path pathLength="1" d="M40 8 L54 20 L40 32"/>' +
        '<path pathLength="1" d="M34 6 L26 34"/>' +
      '</svg>';
    }
    return '<svg class="doodle doodle--curve" viewBox="0 0 72 44" fill="none" aria-hidden="true" focusable="false">' +
      '<path pathLength="1" d="M6 35 C18 33 25 23 34 25 C45 27 49 13 62 10"/>' +
      '<path pathLength="1" d="M52 6 L63 9.5 L57 19"/>' +
      '<circle pathLength="1" cx="7" cy="35" r="3"/>' +
    '</svg>';
  }
  function underlineSVG() {
    return '<svg class="uline" viewBox="0 0 300 18" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false">' +
      '<path class="uline__a" pathLength="1" vector-effect="non-scaling-stroke" d="M4 10 C60 5 128 12 190 7 C232 4 268 8 296 5" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="uline__b" pathLength="1" vector-effect="non-scaling-stroke" d="M18 15 C84 12 160 17 246 12 C266 11 280 12 290 11" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>' +
    '</svg>';
  }
  function starSVG() {
    return '<svg viewBox="0 0 44 44" aria-hidden="true" focusable="false">' +
      '<path d="M22 4.5 L27.2 15.6 L39.4 16.9 L30 25.1 L32.8 37.3 L22 31 L11.2 37.3 L14 25.1 L4.6 16.9 L16.8 15.6 Z" fill="#FFE684" stroke="#2455EE" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' +
    '</svg>';
  }

  /* 第 3 轮：荧光笔从矩形色块改为「贴着文字下半部的不规则黄笔触」——
   两笔粗细略不同、带波折的奶油黄圆头笔触叠在一起，轻微歪斜，随 --p 从左向右擦出 */
  function kwBrushSVG() {
    return '<svg class="kw-brush" viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      '<path class="kw-brush__a" pathLength="1" d="M 8 57 C 50 50 100 61 152 55 C 204 49 250 59 292 52"/>' +
      '<path class="kw-brush__b" pathLength="1" d="M 14 70 C 68 64 128 73 188 67 C 230 63 264 69 286 65"/>' +
    '</svg>';
  }

  function aboutHTML(role) {
    var B = BELIEF;

    /* Part 1：三行自述 */
    var lines = SELF_INTRO_LINES.map(function (l) {
      return '<span class="intro__line">' + l.before +
        '<a class="about__kw" href="' + l.href + '" data-kw="' + l.key + '" aria-label="' + l.label + '"><mark>' + l.kw + kwBrushSVG() + '</mark></a>' + l.after +
        '<span class="sticker sticker--' + l.key + '" aria-hidden="true"><img src="' + l.img + '" alt="" width="' + l.w + '" height="' + l.h + '" loading="lazy" decoding="async"></span>' +
      '</span>';
    }).join('');

    /* Part 2：个人观点（head → mid → final） */
    var kinds = ['pencil', 'code', 'curve'];
    var mid = B.mid.map(function (m, i) {
      return '<p class="belief__small"><span class="belief__word" data-doodle="' + kinds[i] + '">' + m.kw + doodleSVG(kinds[i]) + '</span>' + m.post + '</p>';
    }).join('');
    /* 语义断行：主标题整行放得下时是一行；手机窄屏只在「我是个 / 也喜欢」后折行，不出现孤字 */
    function headSeg(s) {
      return '<span class="belief__seg">' + s.slice(0, 3) + '</span><span class="belief__seg">' + s.slice(3) + '</span>';
    }
    var f1 = B.final[0], f2 = B.final[1];
    var finalHTML =
      '<p class="belief__climax" data-final="1"><span class="belief__pre">' + f1.pre + '</span>' +
        '<span class="belief__em belief__em--underline">' + f1.em + underlineSVG() + '</span>' + f1.post +
      '</p>' +
      '<p class="belief__climax" data-final="2"><span class="belief__pre">' + f2.pre + '</span>' +
        '<span class="belief__em belief__em--marker">' + f2.em + '</span>' + f2.post +
        '<span class="belief__star" aria-hidden="true">' + starSVG() + '</span>' +
      '</p>';

    /* Part 3：三个 Folder Float 文件夹 */
    var folders = FOLDERS.map(function (f) {
      var attr = f.scroll ? ' href="#' + f.scroll + '" data-scroll="' + f.scroll + '"' : ' href="' + f.href + '"';
      var papers = f.shots.map(function (s, i) {
        return '<span class="ffolder__paper ffolder__paper--' + i + '"><img src="' + s.src + '" alt="' + s.alt + '" width="180" height="116" loading="lazy" decoding="async"></span>';
      }).join('');
      return '<div class="ffolder-wrap ffolder-wrap--' + f.key + '">' +
        '<a class="ffolder ffolder--' + f.key + '"' + attr + '>' +
          '<span class="ffolder__scene">' +
            '<span class="ffolder__back"></span>' +
            '<span class="ffolder__papers">' + papers + '</span>' +
            '<span class="ffolder__front"><span class="ffolder__label">' + f.name + '<i aria-hidden="true">↗</i></span></span>' +
          '</span>' +
        '</a>' +
        '<button class="ffolder__peek" type="button" data-peek="' + f.key + '" aria-expanded="false" aria-label="展开预览：' + f.name + '">展开预览</button>' +
      '</div>';
    }).join('');

    return '<section class="about" id="about" aria-label="个人简介">' +
      '<div class="wrap intro">' +
        '<p class="intro__meta">潍坊学院 · 数字媒体技术 · 2028 届</p>' +
        '<p class="intro__lines">' + lines + '</p>' +
      '</div>' +
      '<div class="wrap belief" aria-label="个人兴趣与思考">' +
        '<p class="belief__big">' + headSeg(B.head[0]) + '</p>' +
        '<p class="belief__big">' + headSeg(B.head[1]) + '</p>' +
        '<div class="belief__mid">' + mid + '</div>' +
        '<div class="belief__final">' + finalHTML + '</div>' +
      '</div>' +
      '<nav class="folders" aria-label="三个文件夹">' + folders + '</nav>' +
    '</section>';
  }

  /* ---------------------------------------------------------------- 滚动叙事引擎
     progress 统一用元素顶部穿过视口的比例来算（0 → 1），滚动向上会原路退回；
     每个元素有各自的起点/终点，不搞“统一淡入上移”。 */
  var narrative = { items: null, raf: 0 };
  var GRAY_START = [201, 198, 190], INK_END = [25, 26, 29];

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  /* easeOutBack：冲过头再回弹（贴纸、小星星） */
  function backOut(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    var c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function mixColor(a, b, t) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }

  /* 元素顶部的文档坐标（在 .is-measuring 下量，避开自身 translate 的影响，避免反馈抖动） */
  function throughTop(top, sy, vh, start, end) { return clamp01((start * vh - (top - sy)) / ((start - end) * vh)); }
  function initNarrative() {
    narrative.items = null;
    var root = homeEl.querySelector('.about');
    if (!root) return;
    root.classList.add('is-measuring');
    function docTop(el) { return el.getBoundingClientRect().top + (window.scrollY || 0); }
    var items = { kws: [], heads: [], smalls: [], f1: null, f2: null };
    root.querySelectorAll('.about__kw').forEach(function (kw) {
      items.kws.push({ kw: kw, sticker: kw.parentNode.querySelector('.sticker'), top: docTop(kw) });
    });
    root.querySelectorAll('.belief__big').forEach(function (h) { items.heads.push({ el: h, top: docTop(h) }); });
    root.querySelectorAll('.belief__small').forEach(function (p) {
      items.smalls.push({ p: p, doodle: p.querySelector('.doodle'), top: docTop(p) });
    });
    var f1 = root.querySelector('[data-final="1"]'), f2 = root.querySelector('[data-final="2"]');
    if (f1) { items.f1 = f1; items.f1Top = docTop(f1); items.uline = f1.querySelector('.uline'); }
    if (f2) { items.f2 = f2; items.f2Top = docTop(f2); items.em2 = f2.querySelector('.belief__em--marker'); items.star = f2.querySelector('.belief__star'); }
    root.classList.remove('is-measuring');
    narrative.items = items;
    updateNarrative();
  }

  function updateNarrative() {
    var it = narrative.items;
    if (!it) return;
    var vh = window.innerHeight || 800;
    var sy = window.scrollY || 0;

    if (reduceMotion) {
      it.kws.forEach(function (o) { o.kw.style.setProperty('--p', '1'); if (o.sticker) o.sticker.style.setProperty('--e', '1'); });
      it.heads.forEach(function (o) { o.el.style.setProperty('--p', '1'); });
      it.smalls.forEach(function (o) { o.p.style.setProperty('--p', '1'); if (o.doodle) o.doodle.style.setProperty('--d', '1'); });
      if (it.f1) it.f1.style.color = mixColor(GRAY_START, INK_END, 1);
      if (it.f2) it.f2.style.color = mixColor(GRAY_START, INK_END, 1);
      if (it.uline) { it.uline.style.setProperty('--u', '1'); it.uline.style.setProperty('--u2', '1'); }
      if (it.em2) it.em2.style.setProperty('--h', '1');
      if (it.star) it.star.style.setProperty('--s', '1');
      return;
    }

    /* Part 1：滚到关键词 → 荧光笔左→右划过（0→1）→ 贴纸回弹弹出 */
    it.kws.forEach(function (o) {
      var p = throughTop(o.top, sy, vh, 0.90, 0.62);
      o.kw.style.setProperty('--p', p.toFixed(3));
      if (o.sticker) {
        var e = backOut(clamp01((p - 0.42) / 0.58));
        o.sticker.style.setProperty('--e', e.toFixed(3));
      }
    });

    /* Part 2-1：主标题两行各自随滚动显现 */
    it.heads.forEach(function (o) {
      o.el.style.setProperty('--p', throughTop(o.top, sy, vh, 0.92, 0.68).toFixed(3));
    });

    /* Part 2-2：中段三句各自显现；读到「设计 / 技术 / 商业」时手绘元素跟着画出来 */
    it.smalls.forEach(function (o) {
      o.p.style.setProperty('--p', throughTop(o.top, sy, vh, 0.92, 0.72).toFixed(3));
      if (o.doodle) o.doodle.style.setProperty('--d', throughTop(o.top, sy, vh, 0.86, 0.58).toFixed(3));
    });

    /* Part 2-3：最后两句由浅灰渐变深黑；蓝色手绘下划线 → 奶油黄荧光笔 → 小星星 */
    if (it.f1) {
      it.f1.style.color = mixColor(GRAY_START, INK_END, throughTop(it.f1Top, sy, vh, 0.88, 0.50));
      if (it.uline) {
        var u = throughTop(it.f1Top, sy, vh, 0.72, 0.42);
        it.uline.style.setProperty('--u', u.toFixed(3));
        it.uline.style.setProperty('--u2', clamp01((u - 0.40) / 0.60).toFixed(3));
      }
    }
    if (it.f2) {
      it.f2.style.color = mixColor(GRAY_START, INK_END, throughTop(it.f2Top, sy, vh, 0.88, 0.50));
      if (it.em2) it.em2.style.setProperty('--h', throughTop(it.f2Top, sy, vh, 0.74, 0.44).toFixed(3));
      if (it.star) it.star.style.setProperty('--s', backOut(throughTop(it.f2Top, sy, vh, 0.56, 0.32)).toFixed(3));
    }
  }
  function onNarrativeScroll() {
    if (narrative.raf) return;
    narrative.raf = requestAnimationFrame(function () { narrative.raf = 0; updateNarrative(); });
  }

  /* 触屏设备没有 hover：文件夹进入视口时轻轻“开合”一次做提示（只播一次，不拦点击） */
  var folderObserver = null;
  function teaseFolders() {
    if (folderObserver) { folderObserver.disconnect(); folderObserver = null; }
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    if (!(window.matchMedia && window.matchMedia('(hover: none)').matches)) return;
    folderObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        folderObserver.unobserve(el);
        setTimeout(function () {
          el.classList.add('is-teasing');
          setTimeout(function () { el.classList.remove('is-teasing'); }, 1700);
        }, 240);
      });
    }, { threshold: 0.6 });
    homeEl.querySelectorAll('.ffolder').forEach(function (f) { folderObserver.observe(f); });
  }

  /* ---------------------------------------------------------------- s04 设计作品（第 4 轮：浅弧形 Circular Carousel 画廊）
     构图：暖白底，一张主封面 + 两侧露出的封面（白卡托底、按原比例完整显示，不在封面上叠标题）；
     操作：拖拽跟手 → 松手按速度滑行、临界阻尼吸附最近一张；左右键 / 前后按钮一次一张；点侧图推到中央，点主图进详情；
     另有「全部作品」紧凑目录（悬停 / 聚焦时在留白处显示跟随指针的预览），两种视图共享同一选中项。
     循环只靠位移复排同一批 7 个节点，不复制 DOM、不产生重复 ID。 */
  var PROJECT_KEYS = ['guanmo', 'yunzhengji', 'xueshan', 'sansu', 'meibao', 'yunyuanlu', 'pingmian'];
  var galState = { key: 'guanmo', view: 'arc', role: '' };  /* 画廊持久状态：当前选中作品键 / 视图（arc|list）/ 首页别名 */
  var gal = null;               /* 当前页面的画廊运行时 */
  var galDrag = null;           /* 指针拖拽状态 */
  var galSpringTarget = null;   /* 滑行目标（整数索引，可越界，渲染时取模） */
  var galSuppressUntil = 0;     /* 拖拽释放后短时间内屏蔽 click，避免误开 */
  var flipBusy = false;         /* 转场进行中（防快速双击 / 竞态） */
  var flipPending = null;       /* 画廊点主图后待播的入场 FLIP */
  var detailOrigin = null;      /* 本次详情来源（首页 / 项目键 / 视图 / 滚动高度 / 封面位置） */
  var flipEls = null;           /* 过渡期间的白底 / 封面色块与收尾函数 */
  var homeScrollPending = '';   /* 详情页点「返回首页 · 交互实验」时，回首页后滚到 s06 */

  function modN(n, m) { return ((n % m) + m) % m; }
  function isProjectKey(k) { return PROJECT_KEYS.indexOf(k) >= 0; }

  function worksHTML(role) {
    var R = ROLE[role];
    var order = R.order.slice();
    if (order.indexOf(galState.key) < 0) galState.key = 'guanmo';
    var sel = order.indexOf(galState.key);
    var p = PROJECTS[galState.key];
    /* 精修 F：观默引子不再固定挂在画廊上方，而是移进当前作品说明里，只在选中观默时出现（随选中作品绑定） */
    var slides = order.map(function (id, i) {
      var q = PROJECTS[id], wm = WORK_META[id];
      var active = i === sel;
      var label = active
        ? '打开作品：' + q.name + '。' + q.one + ' 我负责：' + q.role
        : '第 ' + (i + 1) + ' 件：' + q.name;
      return '<a class="gal-slide' + (active ? ' is-active' : '') + '" href="#/detail/' + id + '" data-gal-id="' + id + '" data-idx="' + i + '" draggable="false"' +
        (active ? ' aria-current="true"' : ' tabindex="-1" aria-hidden="true"') + ' aria-label="' + label + '">' +
        '<figure class="gal-card" style="aspect-ratio:' + ratioOf(id) + '">' + coverImg(id, wm.alt, i < 3) + '</figure>' +
        '<span class="gal-slide__fb"><b>' + q.name + '</b><em>封面没有加载出来，点开仍可看作品 →</em></span>' +
      '</a>';
    }).join('');
    var rows = order.map(function (id, i) {
      var q = PROJECTS[id];
      var active = i === sel;
      return '<li class="gal-list__li"><a class="gal-list__row' + (active ? ' is-on' : '') + '" href="#/detail/' + id + '" data-gal-id="' + id + '" data-idx="' + i + '"' + (active ? ' aria-current="true"' : '') + '>' +
        '<span class="gal-list__no">' + pad2(i + 1) + '</span>' +
        '<span class="gal-list__thumb"><img src="' + coverUrl(id) + '" alt="" width="' + dimsOf(id)[0] + '" height="' + dimsOf(id)[1] + '" loading="lazy" decoding="async"></span>' +
        '<span class="gal-list__name">' + q.name + '</span>' +
        '<span class="gal-list__one">' + q.one + '</span>' +
        '<span class="gal-list__go" aria-hidden="true">↗</span>' +
      '</a></li>';
    }).join('');
    var isArc = galState.view !== 'list';
    return '<section class="sec works" id="s04" aria-labelledby="worksTitle">' +
      '<div class="wrap">' +
        '<header class="sec-head works__head">' +
          '<h2 class="sec-title" id="worksTitle">设计作品<sup class="ring-count">7 件</sup></h2>' +

        '</header>' +
        '<div class="works__lead">' +
          '<div class="gal-views" role="group" aria-label="作品视图">' +
            '<button class="gal-view' + (isArc ? ' is-on' : '') + '" type="button" data-gal-view="arc" aria-pressed="' + isArc + '">画廊</button>' +
            '<button class="gal-view' + (!isArc ? ' is-on' : '') + '" type="button" data-gal-view="list" aria-pressed="' + (!isArc) + '">全部作品</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="gal' + (isArc ? '' : ' is-list') + '">' +
        '<div class="gal__stage"' + (isArc ? '' : ' hidden') + ' role="group" aria-roledescription="轮播" aria-label="七件设计作品，拖动旋转或点击任意封面查看详情">' +
          '<div class="gal__track">' + slides + '</div>' +
        '</div>' +
        '<div class="wrap gal__meta"' + (isArc ? '' : ' hidden') + '>' +
          '<div class="gal__text" aria-live="polite">' +
            '<span class="gal__idx"><b>' + pad2(sel + 1) + '</b> / 07</span>' +
            '<h3 class="gal__name">' + p.name + '</h3>' +
            '<p class="gal__one">' + p.one + '</p>' +
            '<p class="gal__role">我负责：' + p.role + '</p>' +
            (typeof GUANMO_HOOK !== 'undefined'
              ? '<p class="gal__hook" data-gal-hook' + (galState.key === 'guanmo' ? '' : ' hidden') + '><span>' + GUANMO_HOOK.text + '</span>' +
                '<a href="' + GUANMO_HOOK.href + '">' + GUANMO_HOOK.link + ' <i aria-hidden="true">↗</i></a></p>'
              : '') +
          '</div>' +
          '<div class="gal__ctrl">' +
            '<button type="button" class="orbit-toggle" aria-pressed="false">暂停轮播</button>' +
            '<button class="gal__arrow" type="button" data-gal-prev aria-label="上一件作品"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
            '<button class="gal__arrow" type="button" data-gal-next aria-label="下一件作品"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5 L16 12 L9 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<div class="wrap gal-list"' + (isArc ? ' hidden' : '') + '>' +
          '<ol class="gal-list__ul">' + rows + '</ol>' +
          '<div class="gal-preview" aria-hidden="true"><img alt="" width="1600" height="1000"></div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  // Incline the circular path around X, then project each cover toward the camera.
  function galGeomFor(W) {
    var mobile=W<660, span=Math.min(W,1770,Math.max(960,innerHeight*1.58));
    // Slightly wider than the chord between adjacent centers so the ring stays connected.
    var rx=span*(mobile ? .295 : .300), cardW=rx*(mobile ? 1.12 : 1.00);
    var tilt=(mobile?36:24.5)*Math.PI/180;
    var ry=rx*Math.sin(tilt), rz=rx*Math.cos(tilt);
    return {W:W,cardW:cardW,step:span*(mobile ? .318 : .349)*.90,rx:rx,ry:ry,rz:rz,perspective:span*1.36,
      padTop:0,height:Math.round((ry+cardW*.323)*2.26+31)};
  }
  var msPerWork=5200;
  var orbitTimer;
  function disposeOrbit(){if(orbitTimer)orbitTimer();orbitTimer=null;}
  function initGallery() {
    disposeOrbit();
    stopGalRaf();
    gal = null;
    galSpringTarget = null;
    galDrag = null;
    var sec = homeEl.querySelector('#s04');
    if (!sec) return;
    var root = sec.querySelector('.gal');
    var stage = root.querySelector('.gal__stage');
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.gal-slide'));
    var order = slides.map(function (s) { return s.getAttribute('data-gal-id'); });
    var idx = Math.max(0, order.indexOf(galState.key));
    gal = {
      sec: sec, root: root, stage: stage, slides: slides, order: order, idx: idx, pos: idx, raf: 0,
      geom: galGeomFor(stage.clientWidth || window.innerWidth),
      meta: {
        idx: root.querySelector('.gal__idx b'), name: root.querySelector('.gal__name'),
        one: root.querySelector('.gal__one'), role: root.querySelector('.gal__role')
      },
      metaWrap: root.querySelector('.gal__meta'),
      list: root.querySelector('.gal-list'),
      rows: Array.prototype.slice.call(root.querySelectorAll('.gal-list__row')),
      preview: root.querySelector('.gal-preview'),
      viewBtns: Array.prototype.slice.call(sec.querySelectorAll('[data-gal-view]')),
      dragging: false, hoverPreview: '', focusPreview: ''
    };
    /* 精修 F：封面解码失败时保留带标题的可读入口（不出现空白卡片） */
    var markFail = function (img) {
      var sl = img.closest ? img.closest('.gal-slide') : null;
      if (sl) sl.classList.add('is-imgfail');
      var row = img.closest ? img.closest('.gal-list__row') : null;
      if (row) row.classList.add('is-imgfail');
    };
    gal.slides.forEach(function (sl) {
      var im = sl.querySelector('img');
      if (!im) return;
      im.addEventListener('error', function () { markFail(im); });
      if (im.complete && im.naturalWidth === 0) markFail(im);
    });
    gal.warmed = {};
    layoutGal();
    syncGalMeta();
    bindGalEvents();
    applyGalView();
    var pause=root.querySelector('.orbit-toggle'), stopped=reduceMotion, last=0, raf=0, visible=false, heldUntil=0;
    function label(){
      pause.textContent=stopped?'继续旋转':'暂停旋转';
      pause.setAttribute('aria-pressed',String(stopped));
      gal.metaWrap.querySelector('.gal__text').setAttribute('aria-live',stopped?'polite':'off');
    }
    function frame(now){
      raf=0;
      if(!visible || stopped || document.hidden || !root.isConnected) return;
      var dt=last?Math.min(66,now-last):0;last=now;
      if(galState.view==='arc' && !galDrag && !gal.raf && !flipBusy && now>=heldUntil && !stage.querySelector(':focus-visible')){
        gal.pos=modN(gal.pos+dt/msPerWork,gal.order.length);
        renderGal();
      }
      raf=requestAnimationFrame(frame);
    }
    function run(){last=0;cancelAnimationFrame(raf);raf=0;if(visible&&!stopped&&!document.hidden)raf=requestAnimationFrame(frame);}
    label();
    pause.onclick=function(){stopped=!stopped;heldUntil=0;label();run();};
    root.addEventListener('pointerdown',function(){heldUntil=performance.now()+1050;});
    sec.addEventListener('keydown',function(){heldUntil=performance.now()+2200;});
    var io=new IntersectionObserver(function(entries){visible=entries[0].isIntersecting;run();});
    io.observe(stage);
    document.addEventListener('visibilitychange',run);
    orbitTimer=function(){visible=false;cancelAnimationFrame(raf);io.disconnect();document.removeEventListener('visibilitychange',run);};
  }

  /* 精修 F：提前解码相邻 4 张封面（±1、±2），切换时不出现一闪而过的白板 */
  function warmGalNeighbors() {
    if (!gal) return;
    var N = gal.order.length, idx = gal.idx;
    for (var k = -2; k <= 2; k++) {
      if (!k) continue;
      var id = gal.order[modN(idx + k, N)];
      if (!id || gal.warmed[id]) continue;
      gal.warmed[id] = true;
      var src = coverUrl(id);
      var pre = new Image();
      pre.decoding = 'async';
      pre.src = src;
      if (pre.decode) { pre.decode().catch(function () {}); }
      else if (pre.load) { pre.load(); }
    }
  }

  function layoutGal() {
    if (!gal) return;
    var g = gal.geom;
    gal.stage.style.height = g.height + 'px';
    gal.slides.forEach(function (s) {
      s.style.width = g.cardW + 'px';
      s.style.left = '50%';
      s.style.marginLeft = (-g.cardW / 2) + 'px';
      s.style.top='50%';
      s.style.translate='0 -50%';
    });
    renderGal();
  }

  /* 只更新“当前选中”相关的类与文案；文本写入集中在这里 */
  function syncGalMeta() {
    if (!gal) return;
    var id = gal.order[gal.idx], q = PROJECTS[id];
    /* 方向键切换时焦点原本在当前幻灯片上：切走后它会被隐藏/降为 tabindex=-1，焦点跟着新的当前件走，键盘可连续翻看 */
    var hadSlideFocus = gal.slides.indexOf(document.activeElement) >= 0;
    if (gal.meta.idx) gal.meta.idx.textContent = pad2(gal.idx + 1);
    if (gal.meta.name) gal.meta.name.textContent = q.name;
    if (gal.meta.one) gal.meta.one.textContent = q.one;
    if (gal.meta.role) gal.meta.role.textContent = '我负责：' + q.role;
    gal.slides.forEach(function (s, i) {
      var on = i === gal.idx;
      s.classList.toggle('is-active', on);
      if (on) {
        s.removeAttribute('tabindex'); s.removeAttribute('aria-hidden'); s.setAttribute('aria-current', 'true');
        s.setAttribute('aria-label', '打开作品：' + q.name + '。' + q.one + ' 我负责：' + q.role);
      } else {
        s.setAttribute('tabindex', '-1'); s.setAttribute('aria-hidden', 'true'); s.removeAttribute('aria-current');
        s.setAttribute('aria-label', '第 ' + (i + 1) + ' 件：' + PROJECTS[gal.order[i]].name);
      }
    });
    gal.rows.forEach(function (r, i) {
      var on = i === gal.idx;
      r.classList.toggle('is-on', on);
      if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
    });
    galState.key = id;
    var hookEl = gal.root.querySelector('[data-gal-hook]');
    if (hookEl) hookEl.hidden = id !== 'guanmo';
    warmGalNeighbors();
    if (hadSlideFocus) {
      var cur = gal.slides[gal.idx];
      if (cur && document.activeElement !== cur) { try { cur.focus({ preventScroll: true }); } catch (e) { /* 忽略 */ } }
    }
  }

  function renderGal() {
    if (!gal) return;
    var g=gal.geom,N=gal.order.length,pos=gal.pos;
    gal.slides.forEach(function(s,i){
      var t=(i-pos)*2*Math.PI/N,front=Math.cos(t),side=Math.sin(t);
      // Face the viewer on both arcs. The outside edge of each rear cover comes forward.
      var yaw=side*46*Math.tanh(2.4*front);
      var x=g.rx*side,y=g.ry*(front-.19),z=g.rz*front;
      s.style.transform='perspective('+g.perspective+'px) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+yaw+'deg) rotateX('+(-5*front)+'deg)';
      s.style.zIndex=String(Math.round(200+front*90));
      s.style.setProperty('--distance',((1-front)/2).toFixed(3));
    });
    var near = modN(Math.round(pos), N);
    if (near !== gal.idx) { gal.idx = near; syncGalMeta(); }
  }

  function stopGalRaf() {
    if (gal && gal.raf) {
      if (gal.frameFn && window.W6 && W6.frame) W6.frame.remove(gal.frameFn);
      else if (!(window.W6 && W6.frame)) cancelAnimationFrame(gal.raf);
      gal.raf = 0; gal.frameFn = null;
    }
  }

  /* 临界阻尼弹簧：松手滑行 / 按钮与方向键切换共用；轻柔刹车、不锁屏不等待 */
  function springGalTo(target, v0, slow) {
    if (!gal) return;
    stopGalRaf();
    var N = gal.order.length;
    galSpringTarget = target;
    if (reduceMotion) {
      gal.pos = modN(target, N); gal.idx = modN(target, N); galSpringTarget = null;
      renderGal(); syncGalMeta(); return;
    }
    var x = gal.pos, v = Math.max(-0.012, Math.min(0.012, v0 || 0));
    var omega = slow ? .0056 : .0158; /* 每 ms；约 0.5s 停稳 */
    var last = performance.now();
    function tick(now) {
      var dt = Math.min(34, Math.max(1, now - last)); last = now;
      var a = -2 * omega * v - omega * omega * (x - target);
      v += a * dt; x += v * dt;
      gal.pos = x;
      renderGal();
      if (Math.abs(x - target) < 0.0012 && Math.abs(v) < 0.00009) {
        if (window.W6 && W6.frame && gal.frameFn === tick) W6.frame.remove(tick);
        gal.raf = 0; gal.frameFn = null; gal.pos = modN(target, N); gal.idx = modN(target, N); galSpringTarget = null;
        renderGal(); syncGalMeta();
        return;
      }
      if (!(window.W6 && W6.frame)) gal.raf = requestAnimationFrame(tick);
    }
    if (window.W6 && W6.frame) { gal.frameFn = tick; gal.raf = 1; W6.frame.add(tick); }
    else gal.raf = requestAnimationFrame(tick);
  }

  function galStep(dir) {
    if (!gal || galState.view !== 'arc') return;
    springGalTo(Math.round(gal.pos) + dir, 0);
  }
  /* 把某一项推到中央：沿最短方向走（可跨首尾） */
  function pushGalTo(i) {
    if (!gal) return;
    var N = gal.order.length, cur = Math.round(gal.pos), base = modN(cur, N);
    var diff = modN(i - base + Math.floor(N / 2), N) - Math.floor(N / 2);
    springGalTo(cur + diff, 0);
  }

  function applyGalView() {
    if (!gal) return;
    var isList = galState.view === 'list';
    gal.root.classList.toggle('is-list', isList);
    gal.stage.hidden = isList;
    gal.metaWrap.hidden = isList;
    gal.list.hidden = !isList;
    gal.viewBtns.forEach(function (b) {
      var on = b.getAttribute('data-gal-view') === galState.view;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  function setGalView(view) {
    if (!gal || (view !== 'arc' && view !== 'list')) return;
    galState.view = view;
    applyGalView();
    hideListPreview();
    if (view === 'arc') {
      stopGalRaf(); galSpringTarget = null;
      gal.pos = gal.idx;
      gal.geom = galGeomFor(gal.stage.clientWidth || window.innerWidth);
      layoutGal();
    }
  }

  /* ---- 全部作品：跟随指针的预览（细指针悬停跟随；键盘聚焦时在目录右侧留白处展示） ---- */
  function canHoverPreview() { return !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches); }
  function moveListPreview(x, y) {
    if (!gal || !gal.preview) return;
    var pw = 300, ph = 196;
    var ul = gal.list ? gal.list.querySelector('.gal-list__ul') : null;
    var ur = ul ? ul.getBoundingClientRect() : null;
    var px;
    if (ur && ur.right + pw + 52 <= window.innerWidth) {
      /* 目录右侧有留白：预览浮在留白处，随指针轻微横向漂移 + 纵向跟随，不压住任何一行 */
      var frac = Math.max(0, Math.min(1, (x - ur.left) / Math.max(1, ur.width)));
      px = ur.right + 24 + frac * Math.max(0, Math.min(48, window.innerWidth - ur.right - pw - 32));
    } else {
      px = window.innerWidth - pw - 16;
    }
    var py = Math.max(12, Math.min(window.innerHeight - ph - 14, y - ph * 0.5));
    gal.preview.style.transform = 'translate3d(' + Math.round(px) + 'px,' + Math.round(py) + 'px,0)';
  }
  function showListPreview(id, x, y) {
    if (!gal || !gal.preview) return;
    var img = gal.preview.querySelector('img');
    var src = coverUrl(id);
    if (img && img.getAttribute('src') !== src) img.src = src;
    gal.preview.classList.add('is-on');
    moveListPreview(x, y);
  }
  function hideListPreview() {
    if (gal && gal.preview) gal.preview.classList.remove('is-on');
  }

  function bindGalEvents() {
    var sec = gal.sec;
    sec.addEventListener('click', onGalClick);
    gal.stage.addEventListener('pointerdown', onGalDown);
    /* 禁掉链接 / 图片的原生拖拽，否则鼠标一拖就触发 dragstart → pointercancel */
    sec.addEventListener('dragstart', function (e) { if (e.target && e.target.closest && e.target.closest('.gal__stage, .gal-list')) e.preventDefault(); });
    sec.addEventListener('keydown', onGalKey);
    sec.addEventListener('pointermove', function (e) {
      if (!gal || galState.view !== 'list' || e.pointerType !== 'mouse') return;
      var row = e.target && e.target.closest ? e.target.closest('.gal-list__row') : null;
      if (!row || !canHoverPreview()) {
        if (!gal.focusPreview) { gal.hoverPreview = ''; hideListPreview(); }
        return;
      }
      gal.hoverPreview = row.getAttribute('data-gal-id');
      showListPreview(gal.hoverPreview, e.clientX, e.clientY);
    });
    sec.addEventListener('pointerleave', function () {
      if (gal && galState.view === 'list') { gal.hoverPreview = ''; if (!gal.focusPreview) hideListPreview(); }
    });
    sec.addEventListener('focusin', function (e) {
      if (!gal || galState.view !== 'list') return;
      var row = e.target && e.target.closest ? e.target.closest('.gal-list__row') : null;
      if (!row) return;
      var r = row.getBoundingClientRect();
      var px = Math.min(window.innerWidth - 340, r.right + 36);
      if (px < r.left + 60) px = r.left + 60;
      gal.focusPreview = row.getAttribute('data-gal-id');
      showListPreview(gal.focusPreview, px, Math.max(140, Math.min(window.innerHeight - 130, r.top + r.height / 2)));
    });
    sec.addEventListener('focusout', function () {
      setTimeout(function () {
        if (!gal) return;
        var a = document.activeElement;
        if (a && a.closest && a.closest('.gal-list__row')) return;
        gal.focusPreview = '';
        if (!gal.hoverPreview) hideListPreview();
      }, 0);
    });
  }

  function onGalClick(e) {
    if (!gal) return;
    var t = e.target;
    if (!t || !t.closest) return;
    var viewBtn = t.closest('[data-gal-view]');
    if (viewBtn) { e.preventDefault(); setGalView(viewBtn.getAttribute('data-gal-view')); return; }
    if (t.closest('[data-gal-prev]')) { e.preventDefault(); galStep(-1); return; }
    if (t.closest('[data-gal-next]')) { e.preventDefault(); galStep(1); return; }
    if (performance.now() < galSuppressUntil) { e.preventDefault(); e.stopPropagation(); return; }
    var slide = t.closest('.gal-slide');
    if (slide) {
      e.preventDefault(); e.stopPropagation();
      var id = slide.getAttribute('data-gal-id');
      var i = gal.order.indexOf(id);
      if (i !== gal.idx) {gal.idx=i;galState.key=id;}
      openWorkFromGallery(slide.querySelector('.gal-card') || slide, id);
      return;
    }
    var row = t.closest('.gal-list__row');
    if (row) {
      e.preventDefault(); e.stopPropagation();
      var rid = row.getAttribute('data-gal-id');
      if (isProjectKey(rid)) {
        if (gal.idx !== gal.order.indexOf(rid)) { gal.idx = gal.order.indexOf(rid); gal.pos = gal.idx; syncGalMeta(); }
        openWorkFromGallery(row.querySelector('.gal-list__thumb img') || row, rid);
      } else {
        location.hash = '#/detail/' + rid;
      }
    }
  }

  function onGalKey(e) {
    if (!gal) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (galState.view !== 'arc') return;
    e.preventDefault();
    galStep(e.key === 'ArrowLeft' ? -1 : 1);
  }

  /* 拖拽：移动 < 7px 不算拖动（仍是一次点击）；纵向意图直接放行给页面滚动 */
  function onGalDown(e) {
    if (!gal || galState.view !== 'arc') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (gal.raf) { stopGalRaf(); galSpringTarget = null; }
    galDrag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, active: false, aborted: false, startX: e.clientX, posStart: gal.pos, samples: [] };
  }
  window.addEventListener('pointermove', function (e) {
    var d = galDrag;
    if (!d || !gal || e.pointerId !== d.id) return;
    var dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.active) {
      if (Math.abs(dx) < 7) {
        /* 纵向意图：放弃画廊拖拽，交给页面滚动；并标记 aborted，松手后屏蔽这次 click，避免误开详情 */
        if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx)) d.aborted = true;
        return;
      }
      if (Math.abs(dy) > Math.abs(dx) * 1.15) { d.aborted = true; return; }
      d.active = true;
      d.startX = e.clientX; d.posStart = gal.pos;
      gal.dragging = true;
      gal.root.classList.add('is-dragging');
      try { gal.stage.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
      try { var sel = window.getSelection && window.getSelection(); if (sel && sel.removeAllRanges) sel.removeAllRanges(); } catch (err2) { /* 忽略 */ }
    }
    var mdx = e.clientX - d.startX;
    gal.pos = d.posStart - mdx / gal.geom.step;
    renderGal();
    var now = performance.now();
    d.samples.push({ x: e.clientX, t: now });
    while (d.samples.length > 2 && now - d.samples[0].t > 110) d.samples.shift();
  }, { passive: true });
  window.addEventListener('pointerup', endGalDrag);
  window.addEventListener('pointercancel', endGalDrag);
  function endGalDrag(e) {
    var d = galDrag;
    var cancelled = !!(e && e.type === 'pointercancel');
    if (!d || !gal || (e && e.pointerId !== undefined && e.pointerId !== d.id)) return;
    galDrag = null;
    if (!d.active) {
      if (d.aborted) galSuppressUntil = performance.now() + 420;
      return;
    }
    gal.dragging = false;
    gal.root.classList.remove('is-dragging');
    try { gal.stage.releasePointerCapture(d.id); } catch (err) { /* 忽略 */ }
    galSuppressUntil = performance.now() + 420;
    var v = 0, now = performance.now();
    if (!cancelled && d.samples.length >= 2) {
      var a = d.samples[0], b = d.samples[d.samples.length - 1];
      var dt = Math.max(1, b.t - a.t);
      if (now - b.t < 90) v = -((b.x - a.x) / dt) / gal.geom.step; /* 项目 / ms */
    }
    var target = Math.round(gal.pos + v * 150);
    if (Math.abs(v) > 0.0012 && target === Math.round(gal.pos)) target = Math.round(gal.pos) + (v > 0 ? 1 : -1);
    springGalTo(target, v);
  }

  /* ---------------------------------------------------------------- 详情页共用壳 + FLIP 转场（精修 A）
     detailShell 按作品类型输出两种开头：
     · 长图型（LONG_PAGE 登记了主图）：紧凑标题区（项目名 / 一句设计问题 / 一行职责），下面直接展开唯一主图——
       原始长图顶部已含封面，不再常驻第二份封面；FLIP 从画廊封面原位展开到长图顶部那一屏（data-flip-ratio）。
     · 视觉案例型：先给最强的角色群像 / 主视觉（画廊封面原位展开成唯一头图），标题、设计问题与职责在其下方一侧。
     序号只在标题区出现一次；顶栏只留「← 返回作品」与「下一件 · 项目名 →」，用字和小箭头。 */
  function flipRect(el) {
    var r = el.getBoundingClientRect();
    var ratio = el.getAttribute && el.getAttribute('data-flip-ratio');
    if (ratio) {
      var p = ratio.split('/');
      var rw = parseFloat(p[0]), rh = parseFloat(p[1]);
      if (rw > 0 && rh > 0) return { left: r.left, top: r.top, width: r.width, height: r.width * rh / rw };
    }
    return r;
  }
  function detailShell(key, inner) {
    var order = ROLE[current.role].order.slice();
    var i = order.indexOf(key);
    if (i < 0) { order = ROLE[DEFAULT_ROLE].order.slice(); i = order.indexOf(key); }
    var N = order.length;
    var nextKey = order[(i + 1) % N];
    var q = PROJECTS[key], wm = WORK_META[key];
    var lp = window.LONG_PAGE && window.LONG_PAGE[key];
    var idx = '<span class="dvx-idx">' + pad2(i + 1) + ' / ' + pad2(N) + '</span>';
    var one = '<p class="dvx-one">' + (lp && lp.q ? lp.q : q.one) + '</p>';
    var role = '<p class="dvx-role"><b>我负责</b><span>' + q.role + '</span></p>';
    var top = '<div class="dvx-top dvx-fade">' +
        '<a class="dvx-back" href="#/' + current.role + '" data-dv-back="1"><i aria-hidden="true">←</i> 返回作品</a>' +
        '<a class="dvx-next" href="#/detail/' + nextKey + '" data-dv-next="' + nextKey + '"><span>下一件 · ' + PROJECTS[nextKey].name + '</span> <i aria-hidden="true">→</i></a>' +
      '</div>';
    var end = '<div class="dvx-end dvx-fade">' +
        '<a class="dvx-end__back" href="#/' + current.role + '" data-dv-back="1"><i aria-hidden="true">←</i> 返回作品</a>' +
        '<a class="dvx-end__next" href="#/detail/' + nextKey + '" data-dv-next="' + nextKey + '">下一件 · ' + PROJECTS[nextKey].name + ' <i aria-hidden="true">→</i></a>' +
      '</div>';
    if (lp) {
      var longImg = '<img src="' + lp.url + '" width="' + lp.w + '" height="' + lp.h + '" alt="' + lp.alt + '" decoding="async">';
      /* 长页里被 PDF 压成静帧的动态区块（观默底部 Tab 栏 GIF）：用绝对定位按原坐标盖回长图上 */
      if (lp.motion) {
        var mm = lp.motion;
        longImg = '<div class="dvx-long-stack">' + longImg +
          '<img class="dvx-long-motion" src="' + mm.url + '" width="' + mm.w + '" height="' + mm.h + '" alt="' + mm.alt + '" loading="lazy" decoding="async" style="top:' + (mm.top / lp.h * 100).toFixed(4) + '%">' +
        '</div>';
      }
      var fig = '<figure class="dvx-cover dvx-cover--long" data-flip-ratio="' + lp.ratio + '">' + longImg +
      '</figure>';
      return '<div class="dvx dvx--long" data-dv-key="' + key + '">' + top +
        '<header class="dvx-hero dvx-hero--compact dvx-fade">' + idx +
          '<h1 class="dvx-name" tabindex="-1">' + q.name + '</h1>' + one + role +
        '</header>' +
        '<div class="dvx-body dvx-fade">' + inner + fig + '</div>' + end +
      '</div>';
    }
    return '<div class="dvx" data-dv-key="' + key + '">' + top +
      '<header class="dvx-hero">' +
        '<figure class="dvx-cover" style="aspect-ratio:' + ratioOf(key) + '">' + coverImg(key, wm.alt, true) + '</figure>' +
        '<div class="dvx-meta dvx-fade">' + idx +
          '<h1 class="dvx-name" tabindex="-1">' + q.name + '</h1>' + one + role +
        '</div>' +
      '</header>' +
      '<div class="dvx-body dvx-fade">' + inner + '</div>' + end +
    '</div>';
  }

  function buildGhost(key, rect) {
    var g = document.createElement('div');
    g.className = 'dvx-ghost';
    g.setAttribute('aria-hidden', 'true');
    g.style.width = rect.w + 'px';
    g.style.height = rect.h + 'px';
    g.style.transform = 'translate3d(' + rect.x + 'px,' + rect.y + 'px,0)';
    g.innerHTML = '<figure class="gal-card" style="aspect-ratio:' + ratioOf(key) + '"><img src="' + coverUrl(key) + '" alt="" draggable="false"></figure>';
    return g;
  }
  function removeFlipEls() {
    if (!flipEls) return;
    clearTimeout(flipEls.timer);
    if (flipEls.ghost && flipEls.ghost.parentNode) flipEls.ghost.parentNode.removeChild(flipEls.ghost);
    if (flipEls.backdrop && flipEls.backdrop.parentNode) flipEls.backdrop.parentNode.removeChild(flipEls.backdrop);
    flipEls = null;
  }

  /* 画廊 / 目录点开作品：记下来源，再交给路由（hashchange → showDetail）播 FLIP */
  function openWorkFromGallery(sourceEl, key) {
    if (flipBusy || current.view !== 'home' || !isProjectKey(key)) return;
    var rect = sourceEl.getBoundingClientRect();
    var origin = {
      key: key, role: current.role, view: galState.view, idx: gal ? gal.idx : 0,
      scrollY: window.scrollY || 0, rect: { x: rect.left, y: rect.top, w: rect.width, h: rect.height },
      href: '#/detail/' + key
    };
    savedY = origin.scrollY;
    lastTriggerHref = origin.href;
    if (reduceMotion || rect.width < 20) {
      detailOrigin = null;
      location.hash = origin.href;
      return;
    }
    flipPending = origin;
    detailOrigin = origin;
    if (location.hash === origin.href) onRoute();
    else location.hash = origin.href;
  }

  function abortEnterFlip() {
    if (!flipBusy || !document.body.classList.contains('is-flipping')) return;
    removeFlipEls();
    document.body.classList.remove('is-flipping', 'is-flip-in');
    document.body.classList.add('is-detail');
    flipBusy = false;
  }

  function runEnterFlip(origin) {
    flipBusy = true;
    var from = origin.rect;
    var cover = stageEl.querySelector('.dvx-cover');
    if (!cover || !from || from.w < 20) {
      document.body.classList.remove('is-flipping', 'is-flip-in');
      document.body.classList.add('is-detail');
      jumpTo(0); flipBusy = false; return;
    }
    document.body.classList.remove('is-detail', 'is-returning');
    document.body.classList.add('is-flipping');
    jumpTo(0);
    var to = flipRect(cover); /* 长图型作品：落到长图顶部那一屏（16:10），不是整张两万像素的长图 */
    var backdrop = document.createElement('div');
    backdrop.className = 'dvx-backdrop';
    backdrop.style.opacity = '0';
    var ghost = buildGhost(origin.key, from);
    document.body.appendChild(backdrop);
    document.body.appendChild(ghost);
    var finish = function () { finishEnterFlip(); };
    flipEls = { backdrop: backdrop, ghost: ghost, timer: 0, commit: finish };
    void document.body.offsetWidth;
    requestAnimationFrame(function () {
      if (!backdrop.parentNode) return; /* 已被取消 / 收尾 */
      document.body.classList.add('is-flip-in');
      backdrop.style.opacity = '1';
    });
    var dx = to.left - from.x, dy = to.top - from.y;
    var sx = to.width / from.w, sy = to.height / from.h;
    var dur = (window.W6 && W6.timing && W6.timing.main) || 550;
    var anim = ghost.animate([
      { transform: 'translate3d(' + from.x + 'px,' + from.y + 'px,0) scale(1,1)' },
      { transform: 'translate3d(' + (from.x + dx) + 'px,' + (from.y + dy) + 'px,0) scale(' + sx + ',' + sy + ')' }
    ], { duration: dur, easing: 'cubic-bezier(.22,.74,.2,1)', fill: 'forwards' });
    try { anim.onfinish = finish; } catch (err) { /* 忽略 */ }
    flipEls.timer = setTimeout(finish, dur + 160);
  }

  function finishEnterFlip() {
    if (!flipEls) return;
    removeFlipEls();
    document.body.classList.remove('is-flipping', 'is-flip-in');
    document.body.classList.add('is-detail');
    jumpTo(0);
    flipBusy = false;
    var h = stageEl.querySelector('.dvx-name');
    if (h) { try { h.focus({ preventScroll: true }); } catch (e) { /* 忽略 */ } }
  }

  /* 返回：路由回到首页且带来源位置 → 反向 FLIP；否则走普通 showHome */
  function playReturnFlip(role) {
    var origin = detailOrigin;
    detailOrigin = null;
    flipPending = null;
    jumpTo(0);
    var cover = stageEl.querySelector('.dvx-cover');
    var src = cover ? flipRect(cover) : null;
    if (!cover || !src || src.width < 20) { showHome(role, true); return; }
    flipBusy = true;
    document.body.classList.remove('is-detail');
    document.body.classList.add('is-returning');
    galState.key = origin.key; galState.view = origin.view; galState.role = role;
    state.role = role;
    renderHome(role,true);
    onScroll();
    jumpTo(origin.scrollY || 0);
    requestAnimationFrame(function () {
      jumpTo(origin.scrollY || 0);
      var target = origin.view === 'list'
        ? homeEl.querySelector('.gal-list__row[data-gal-id="' + origin.key + '"] .gal-list__thumb img')
        : homeEl.querySelector('.gal-slide.is-active .gal-card');
      if (!target || !document.body.classList.contains('is-returning')) { finishReturnFlip(origin); return; }
      var dst = target.getBoundingClientRect();
      var backdrop = document.createElement('div');
      backdrop.className = 'dvx-backdrop';
      backdrop.style.opacity = '1';
      var ghost = buildGhost(origin.key, { x: src.left, y: src.top, w: src.width, h: src.height });
      document.body.appendChild(backdrop);
      document.body.appendChild(ghost);
      stageEl.classList.add('is-out');
      var fin = function () { finishReturnFlip(origin); };
      flipEls = { backdrop: backdrop, ghost: ghost, timer: 0, commit: fin };
      void backdrop.offsetWidth;
      backdrop.style.opacity = '0';
      var dx = dst.left - src.left, dy = dst.top - src.top;
      var sx = dst.width / src.width, sy = dst.height / src.height;
      var dur = (window.W6 && W6.timing && W6.timing.main) || 550;
      var anim = ghost.animate([
        { transform: 'translate3d(' + src.left + 'px,' + src.top + 'px,0) scale(1,1)' },
        { transform: 'translate3d(' + (src.left + dx) + 'px,' + (src.top + dy) + 'px,0) scale(' + sx + ',' + sy + ')' }
      ], { duration: dur, easing: 'cubic-bezier(.24,.72,.18,1)', fill: 'forwards' });
      try { anim.onfinish = fin; } catch (err) { /* 忽略 */ }
      flipEls.timer = setTimeout(fin, dur + 160);
    });
  }

  function finishReturnFlip(origin) {
    if (!flipEls) {
      if (!document.body.classList.contains('is-returning')) return;
    }
    removeFlipEls();
    stageEl.classList.remove('is-out');
    detailEl.hidden = true;
    detailEl.className = '';
    stageEl.className = 'stage';
    stageEl.innerHTML = '';
    document.body.classList.remove('is-returning');
    flipBusy = false;
    jumpTo((origin && origin.scrollY) || 0);
    onScroll(); updateNarrative();
    var focusEl = null;
    if (origin) {
      focusEl = origin.view === 'list'
        ? homeEl.querySelector('.gal-list__row[data-gal-id="' + origin.key + '"]')
        : homeEl.querySelector('.gal-slide[data-gal-id="' + origin.key + '"]');
    }
    if (focusEl) { try { focusEl.focus({ preventScroll: true }); } catch (e) { /* 忽略 */ } }
    lastTriggerHref = '';
  }

  /* ---------------------------------------------------------------- s06 个人延展 */
  var EXT_ENTER = {
    ip: '看完整 IP 流程', report: '看 7 份报告', wechat: '看工作流与 27 篇推文', paper: '看 12 篇论文'
  };
  function extCard(c) {
    return '<a class="ext-card" href="#/detail/ai/' + c.id + '" data-work="ai/' + c.id + '">' +
      '<figure class="ext-card__cover"><img loading="lazy" decoding="async" src="' + c.img + '" alt="' + c.name + ' 封面" width="800" height="500"></figure>' +
      '<span class="ext-card__tag">' + c.tag + '</span>' +
      '<h3>' + c.name + '</h3>' +
      '<p>' + c.one + '</p>' +
      '<span class="work-go">' + (EXT_ENTER[c.id] || '看完整案例') + ' <i aria-hidden="true">↗</i></span>' +
    '</a>';
  }
  function extRow(c) {
    return '<a class="ext-row" href="#/detail/ai/' + c.id + '" data-work="ai/' + c.id + '">' +
      '<figure class="ext-row__cover"><img loading="lazy" decoding="async" src="' + c.img + '" alt="' + c.name + ' 封面" width="640" height="400"></figure>' +
      '<div>' +
        '<span class="ext-card__tag">' + c.tag + '</span>' +
        '<h3>' + c.name + '</h3>' +
        '<p>' + c.one + '</p>' +
        '<span class="work-go">' + (EXT_ENTER[c.id] || '看完整案例') + ' <i aria-hidden="true">↗</i></span>' +
      '</div>' +
    '</a>';
  }
  /* ---------------------------------------------------------------- s06 我还试过这些（第 5 轮 + 精修 D）
     第一行：IP 创作流程翻卡 + 校园公众号（合并原「公众号工作流」翻卡与横幅：标题 / 正文 / 可拨动推文预览 / 两个入口）
     第二行：三组编辑式目录（产业调研 / 论文研读 / 交互实验），各自带真实预览。 */
  function hA(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  /* 精修 G · 「我还试过这些」两张统一封面卡：IP 创作流程 / 校园公众号
     同一套 16:10 生成封面 + 标题 + 简介 + 单一入口；不再做翻面，也不在首页放推文长图带。 */
  var EXT_CARDS = [
    { id: 'ip', tag: '流程资产', name: 'IP 创作流程',
      img: 'assets/wf/ext-ip-cover.jpg', iw: 1942, ih: 1214,
      imgAlt: 'IP 创作流程：从角色设定、三视图到表情包与延展归档的插画封面',
      sub: '从一句「一只水乡小鸭」开始，我用同一份角色设定做三视图、表情包和插画，看看怎样让每一张都像它。',
      btn: '看小鸭的诞生', href: '#/detail/ai/ip', work: 'ai/ip' },
    { id: 'wechat', tag: '内容运营 · 2024.10 — 2026.01', name: '校园公众号',
      img: 'assets/wf/ext-campus-cover.jpg', iw: 1942, ih: 1214,
      imgAlt: '校园公众号：长图排版、活动照片与发布流程的插画封面',
      sub: '在学院写稿、拍活动、做编辑，后来又为学校设计年度回顾和新年海报。这里收着我参与的 27 篇推文。',
      btn: '浏览 27 篇推文', href: '#/detail/ai/wechat', work: 'ai/wechat' },
    { id: 'typesetting', tag: '个人公众号', name: 'AI 排版流程',
      img: 'assets/wf/Ivxjbp76EoL3eqxR4hac2gHRnWb.jpg', iw:1280, ih:800, imgAlt:'个人公众号排版工作流',
      sub:'在学校做推文时，我常常要反复调格式。后来写自己的读书笔记，我试着让 AI 排好图文，再由我逐篇校对。',
      btn:'看流程和样稿', href:'#/detail/ai/typesetting', work:'ai/typesetting' }
  ];
  function extCardHTML(o) {
    return '<article class="extcard" data-extcard="' + o.id + '">' +
      '<a class="extcard__pic" href="' + o.href + '" data-work="' + o.work + '" aria-label="' + hA(o.name + '：' + o.btn) + '">' +
        '<img src="' + o.img + '" alt="' + hA(o.imgAlt) + '" width="' + o.iw + '" height="' + o.ih + '" loading="lazy" decoding="async">' +
      '</a>' +
      '<div class="extcard__body">' +
        '<span class="extcard__tag">' + o.tag + '</span>' +
        '<h3><a href="' + o.href + '" data-work="' + o.work + '">' + o.name + '</a></h3>' +
        '<p>' + o.sub + '</p>' +
        '<div class="press-links"><a class="extcard__btn" href="' + o.href + '" data-work="' + o.work + '"><span>' + o.btn + '</span> <i aria-hidden="true">↗</i></a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }
  function edirRowHTML(o) {
    return '<li><a class="edir__row' + (o.sm ? ' edir__row--sm' : '') + '" href="' + o.href + '"' +
      (o.eng != null ? ' data-eng-pick="' + o.eng + '"' : '') +
      ' data-edir-row data-edir-href="' + o.href + '" data-edir-no="' + hA(o.no) + '" data-edir-title="' + hA(o.title) + '" data-edir-desc="' + hA(o.desc) + '"' +
      (o.img ? ' data-edir-img="' + o.img + '"' : '') + (o.alt ? ' data-edir-alt="' + hA(o.alt) + '"' : '') + '>' +
      '<span class="edir__no">' + o.no + '</span>' +
      '<span class="edir__rt">' + o.rt + '</span>' +
      (o.sm ? '' : '<span class="edir__rd">' + o.desc + '</span>') +
      '<span class="edir__arr" aria-hidden="true">' + (o.eng != null ? '↗' : '→') + '</span>' +
    '</a></li>';
  }
  /* 精修 G：首页研究资料增加展示条目——产业调研 3 份、论文研读 3 篇，分两列紧凑排列；
     每列右上角仍保留「查看全部」进入完整目录。 */
  function studyHTML() {
    var repIds = ['openai', 'deepseek', 'heytea'];
    var papKeys = ['attention', 'fitts', 'sdt'];
    var reps = REPORT_LIST.filter(function (r) { return repIds.indexOf(r.id) >= 0; });
    var repsOrdered = repIds.map(function (id) { for (var i = 0; i < reps.length; i++) if (reps[i].id === id) return reps[i]; return null; }).filter(Boolean);
    var paps = papKeys.map(function (k) { for (var j = 0; j < PAPER_READING.length; j++) if (PAPER_READING[j].key === k) return PAPER_READING[j]; return null; }).filter(Boolean);
    var repRows = repsOrdered.map(function (r) {
      return '<li><a class="study-item" href="#/detail/ai/report/' + r.id + '" data-work="ai/report/' + r.id + '">' +
        '<span class="study-item__top"><i class="study-item__no">' + r.no + '</i><em>' + r.cat + '</em><span class="study-item__go" aria-hidden="true">→</span></span>' +
        '<b>' + r.full + '</b>' +
        '<small>' + r.desc + '</small>' +
      '</a></li>';
    }).join('');
    var papRows = paps.map(function (p) {
      return '<li><a class="study-item" href="#/detail/ai/paper/' + p.key + '" data-work="ai/paper/' + p.key + '">' +
        '<span class="study-item__top"><i class="study-item__no">P' + p.no + '</i><em>' + p.cat + '</em><span class="study-item__go" aria-hidden="true">→</span></span>' +
        '<b>' + p.zh + '</b>' +
        '<small>' + p.take + '</small>' +
      '</a></li>';
    }).join('');
    return '<div class="study" data-edir="study" aria-label="研究资料">' +
      '<header class="study__head"><h3>研究资料</h3><span class="study__meta">产业调研 7 份 · 论文研读 12 篇 · 点开看全文与研读笔记</span></header>' +
      '<div class="study__cols">' +
        '<section class="study-col" aria-label="产业调研">' +
          '<div class="study-col__top"><p class="study-col__k"><span>产业调研</span><i>7 份报告 · 157 条来源 · 约 29,700 字</i></p>' +
            '<a class="study-col__all" href="#/detail/ai/report">查看全部 7 份 <i aria-hidden="true">→</i></a></div>' +
          '<ul class="study__list">' + repRows + '</ul>' +
        '</section>' +
        '<section class="study-col" aria-label="论文研读">' +
          '<div class="study-col__top"><p class="study-col__k"><span>论文研读</span><i>12 篇 · 原文截图 + 研读笔记</i></p>' +
            '<a class="study-col__all" href="#/detail/ai/paper">查看全部 12 篇 <i aria-hidden="true">→</i></a></div>' +
          '<ul class="study__list">' + papRows + '</ul>' +
        '</section>' +
      '</div>' +
    '</div>';
  }
  /* AE 动效练习（2026-12-22）：与 Unity 九卡同一套展示形式，排在「交互实验」前面。
     01《扬稻春秋》是 3 分 28 秒的完整 MG 动画，用 feature:true 标记，单独做成模块顶部通栏大卡；
     其余短练习排在下面的四列网格里（居中排布，末行自动居中）。所有卡片共用 engcards--home 自动播放逻辑，
     点任意一张直达 #/detail/ai/ae/<no> 三级详情。 */
  function edirAeHTML() {
    function aeCard(x, i) {
      var ar = (x.pw && x.ph) ? (x.pw + ' / ' + x.ph) : '16 / 10';
      return '<a class="engcard" href="#/detail/ai/ae/' + x.no + '" data-home-ae="' + i + '"' +
          ' aria-label="看 AE 动效 ' + x.no + '：' + x.title + '">' +
          '<figure class="engcard__pic" style="--ar:' + ar + '">' +
            '<video class="engcard__video" muted loop playsinline preload="none" poster="' + x.poster + '" data-src="' + x.video + '" aria-hidden="true" tabindex="-1"></video>' +
            '<span class="engcard__no" aria-hidden="true">' + x.no + '</span>' +
            '<span class="engcard__play" aria-hidden="true"></span>' +
            '<figcaption class="engcard__cap"><b>' + x.title + '</b><span>After Effects · ' + x.date + '</span></figcaption>' +
          '</figure>' +
        '</a>';
    }
    var hero = '', rest = [];
    AE_LABS.forEach(function (x, i) {
      if (x.feature) hero += aeCard(x, i); else rest.push(aeCard(x, i));
    });
    hero = hero ? '<div class="engcards engcards--home engcards--ae-hero" aria-label="完整 MG 动画">' + hero + '</div>' : '';
    return '<div class="edir edir--ae" id="aeSection" data-edir="ae">' +
      '<div class="edir__head enghead"><h3 tabindex="-1">AE 动效练习</h3><span class="edir__meta">After Effects · ' + AE_LABS.length + ' 段</span></div>' +
      hero +
      '<div class="engcards engcards--home engcards--ae" id="aeCards" aria-label="其余 ' + rest.length + ' 段 AE 动效练习">' + rest.join('') + '</div>' +
    '</div>';
  }
  /* 精修 G · 首页实践区「交互实验」：九张卡片直接排在首页，进入视口静音自动播放；
     点任意缩览图直接进入该实验详情（三级页），不再经过九卡总览二级页。
     video 先用 data-src 占位，mountHomeEngine 只给进入视口的卡片装 src 并播放，离屏暂停。 */
  function edirEngHTML() {
    var cards = ENGINE_LABS.map(function (x, i) {
      var ar = (x.pw && x.ph) ? (x.pw + ' / ' + x.ph) : '16 / 10';
      return '<a class="engcard" href="#/detail/ai/engine/' + x.no + '" data-home-eng="' + i + '"' +
          ' aria-label="看实验 ' + x.no + '：' + x.title + '">' +
          '<figure class="engcard__pic" style="--ar:' + ar + '">' +
            '<video class="engcard__video" muted loop playsinline preload="none" poster="' + x.poster + '" data-src="' + x.video + '" aria-hidden="true" tabindex="-1"></video>' +
            '<span class="engcard__no" aria-hidden="true">' + x.no + '</span>' +
            '<span class="engcard__play" aria-hidden="true"></span>' +
            '<figcaption class="engcard__cap"><b>' + x.title + '</b><span>' + x.label + ' · ' + x.date + '</span></figcaption>' +
          '</figure>' +
        '</a>';
    }).join('');
    return '<div class="edir edir--eng" id="engineSection" data-edir="eng">' +
      '<div class="edir__head enghead"><h3 tabindex="-1">交互实验</h3><span class="edir__meta">Unity / UE 5.5 / XR · 9 段实机录屏</span></div>' +
      '<div class="engcards engcards--home" aria-label="九段课堂实验">' + cards + '</div>' +
    '</div>';
  }
  function extHTML() {
    return '<section class="sec ext ext5" id="s06" aria-labelledby="extTitle">' +
      '<div class="wrap">' +
        '<header class="sec-head">' +
          '<h2 class="sec-title" id="extTitle">我还试过这些</h2>' +
        '</header>' +
        '<div class="ext5__flips">' + EXT_CARDS.map(extCardHTML).join('') + '</div>' +
        '<div class="ext5__dirs">' + studyHTML() + edirAeHTML() + edirEngHTML() + '</div>' +
      '</div>' +
    '</section>';
  }

  /* ---------------------------------------------------------------- s07 工作方法（精修 F）
     只保留一组「产品 / 界面」：选中态就是唯一提示；每个方向只展示一个案例，
     四步横排 → 下面左边一张真界面、右边「我为什么这样做」+ 两三行判断。
     切步骤时图片、图注、判断与链接同时更新（同一份数据，无异步）。 */
  /* A single, reusable working process. */
  function methodHTML() {
    var tabs=WORKFLOW.map(function(step,i){
      return '<button type="button" class="mtd-step'+(i?'':' is-on')+'" role="tab" data-mtd-step="'+i+'" aria-selected="'+(!i)+'" tabindex="'+(i?-1:0)+'" id="process-tab-'+i+'" aria-controls="process-panel-'+i+'"><b>0'+(i+1)+'</b><span>'+step.name+'</span></button>';
    }).join('');
    var panels=WORKFLOW.map(function(step,i){
      return '<div class="process-view" id="process-panel-'+i+'" role="tabpanel" aria-labelledby="process-tab-'+i+'"'+(i?' hidden':'')+'><div><h3>'+step.title+'</h3><p>'+step.text+'</p></div><aside><b>'+step.output+'</b><ul>'+step.items.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul></aside></div>';
    }).join('');
    return '<section class="sec method" id="s07" aria-labelledby="methodTitle"><div class="wrap mtd-case"><h2 class="sec-title" id="methodTitle">工作方法</h2><div class="mtd-steps" role="tablist" aria-label="四步工作流程">'+tabs+'</div>'+panels+'</div></section>';
  }
  function setMtdStep(section,i) {
    if(!section || !WORKFLOW[i])return;
    section.querySelectorAll('[data-mtd-step]').forEach(function(btn,k){
      btn.setAttribute('aria-selected',String(k===i));btn.tabIndex=k===i?0:-1;
      btn.classList.toggle('is-on',k===i);
      document.getElementById(btn.getAttribute('aria-controls')).hidden=k!==i;
    });
  }
  homeEl.addEventListener('keydown',function(e){
    var b=e.target.closest('[data-mtd-step]');
    if(!b)return;
    var i=+b.dataset.mtdStep,n=WORKFLOW.length;
    var target={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
    if(target===undefined)return;
    e.preventDefault();setMtdStep(b.closest('.mtd-case'),target);
    document.getElementById('process-tab-'+target).focus();
  });

/* ---------------------------------------------------------------- s08 校园经历（精修 B）
     三列时间线：左列角色 / 中列靠线大年份 / 右列 1–2 行说明 + 照片。
     照片不裁切：按 assets/wf 真实宽高（加载后再用 naturalWidth/Height 校正）写 --ar，
     竖图按最大高度、横图按最大宽度等比自适应；中线轨道、小蓝点随阅读位置变化。 */
  var TL_FAN = {
    x: [-176, 0, 176, -176, 0, 176],
    y: [-128, -116, -128, -6, -18, -6],
    r: [-11, 0, 11, -7, 0, 7],
    s: [0.6, 0.64, 0.6, 0.58, 0.62, 0.58]
  };
  function tlAr(w, h) { return (w && h) ? (w / h).toFixed(4) : '1'; }
  function tlEsc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function tlShotCard(c, ri, idx, cls, extra, strip) {
    var s = c.shots[idx];
    return '<button type="button" class="' + cls + '" data-tl-open data-tl-row="' + ri + '" data-tl-idx="' + idx + '"' +
      ' style="--ar:' + tlAr(s[2], s[3]) + extra + '"' +
      ' aria-label="查看大图：' + tlEsc(s[1]) + '（' + (idx + 1) + ' / ' + c.shots.length + '）">' +
      '<img src="' + s[0] + '" alt="' + tlEsc(s[1]) + '" width="' + s[2] + '" height="' + s[3] + '"' +
      (strip ? ' loading="lazy"' : ' loading="lazy"') + ' decoding="async"></button>';
  }
  function campusDeckHTML(c, ri) {
    var n = c.shots.length;
    var main = (c.main != null && c.main < n) ? c.main : 0;
    var side = (c.side && c.side.length >= 2) ? c.side : [0, 1];
    var order = [side[0], main, side[1]];
    for (var k = 0; k < n; k++) { if (order.indexOf(k) < 0) order.push(k); }
    var cards = order.map(function (idx, slot) {
      var role = slot === 1 ? 'main' : (slot === 0 ? 'left' : (slot === 2 ? 'right' : 'rest'));
      var ex = ';--ex:' + TL_FAN.x[slot] + 'px;--ey:' + TL_FAN.y[slot] + 'px;--er:' + TL_FAN.r[slot] + 'deg;--es:' + TL_FAN.s[slot];
      return tlShotCard(c, ri, idx, 'tl-card tl-card--' + role, ex, false);
    }).join('');
    var strip = order.map(function (idx) {
      return tlShotCard(c, ri, idx, 'tl-card2', '', true);
    }).join('');
    return '<div class="tl-media tl-media--deck" data-tl-deck="' + ri + '">' +
      '<div class="tl-fan" role="group" aria-label="宣传部工作照片，共 ' + n + ' 张；滚动到照片附近自动展开">' + cards + '</div>' +
      '<div class="tl-strip" role="group" aria-label="宣传部工作照片，共 ' + n + ' 张，左右滑动查看下一张">' + strip + '</div>' +
      '<button type="button" class="tl-more" data-tl-open data-tl-row="' + ri + '" data-tl-idx="0"><span>查看 ' + n + ' 张</span><i aria-hidden="true">→</i></button>' +
    '</div>';
  }
  function campusSingleHTML(c, ri) {
    return '<figure class="tl-single">' +
      tlShotCard(c, ri, 0, 'tl-single__btn', '', false) +
      '<figcaption class="tl-cap">' + tlEsc(c.shots[0][1]) + '</figcaption>' +
    '</figure>';
  }
  function campusWorksHTML(c) {
    var ws = c.works || [];
    return BlueStudio.materialHTML(ws);
  }
    function campusCertsHTML(c, ri) {
    var figs = c.shots.map(function (s, idx) {
      return '<figure class="tl-cert" style="--ar:' + tlAr(s[2], s[3]) + '">' + tlShotCard(c, ri, idx, 'tl-cert__btn', '', false) +
        '<figcaption class="tl-cap">' + tlEsc(s[1]) + '</figcaption></figure>';
    }).join('');
    return '<div class="tl-certs">' + figs + '</div>';
  }
  function campusAwardsHTML(c, ri) {
    var aw = c.awards || [];
    var first = aw[0];
    var rows = aw.map(function (a, k) {
      return '<li><button type="button" class="tl-award' + (k === 0 ? ' is-on' : '') + '" data-award="' + k + '" aria-pressed="' + (k === 0 ? 'true' : 'false') + '">' +
        '<span class="tl-award__name">' + tlEsc(a.name) + '</span>' +
        '<span class="tl-award__proj">' + tlEsc(a.proj) + '</span>' +
        '<span class="tl-award__yr">' + tlEsc(a.year) + '</span></button></li>';
    }).join('');
    return '<div class="tl-awards" data-tl-awards="' + ri + '" data-tl-cur="0">' +
      '<div class="tl-awards__view">' +
        '<button type="button" class="tl-awardpic" data-tl-open data-tl-row="' + ri + '" data-tl-kind="awards" data-tl-idx="0"' +
          ' style="--ar:' + tlAr(first.w, first.h) + '" aria-label="放大当前证书：' + tlEsc(first.cap) + '">' +
          '<img src="' + first.img + '" alt="' + tlEsc(first.cap) + '" width="' + first.w + '" height="' + first.h + '" loading="lazy" decoding="async"></button>' +
        '<p class="tl-awardcap"><b>' + tlEsc(first.proj) + '</b><span>' + tlEsc(first.name) + '</span><em>' + tlEsc(first.year) + '</em></p>' +
        '<div class="tl-awardacts">' +
          '<button type="button" class="tl-more tl-more--sm" data-tl-open data-tl-row="' + ri + '" data-tl-kind="awards" data-tl-idx="0"><span>查看 ' + aw.length + ' 张证书</span><i aria-hidden="true">→</i></button>' +
        '</div>' +
      '</div>' +
      '<div class="tl-awards__list">' +
        '<p class="tl-awardhead" aria-hidden="true"><span>奖项</span><span>项目</span><span>年份</span></p>' +
        '<div class="tl-awardlistwrap"><i class="tl-awardball" aria-hidden="true"></i>' +
          '<ol class="tl-awardlist" aria-label="' + aw.length + ' 项设计类竞赛奖列表，滚动页面或点一项切换证书">' + rows + '</ol>' +
        '</div>' +
        '<p class="tl-awardhint" aria-hidden="true">滚动页面或点一项，切换证书 · 共 ' + aw.length + ' 项</p>' +
      '</div>' +
    '</div>';
  }
  /* 工具条独立成段：位于「工作方法」与「校园经历」之间 */
  function toolsHTML() {
    return '<section class="sec tools" id="tools" aria-label="常用工具">' +
      '<div class="wrap">' +
        '<div class="campus-tools">' +
          [
            ['设计工具', '可独立完成 2D/3D IP 设定与延展。', [
              ['photoshop.svg', 'Photoshop'], ['illustrator.svg', 'Illustrator'], ['premierepro.svg', 'Premiere Pro'],
              ['aftereffects.svg', 'After Effects'], ['figma.svg', 'Figma'],
              ['maya.svg', 'Maya'], ['daz.png', 'DAZ'], ['blender.svg', 'Blender']
            ]],
            ['AI 工具', '用于视觉产出与内容提效。', [
              ['midjourney.svg', 'Midjourney'], ['jimeng.png', '即梦'], ['lovart.png', 'Lovart'],
              ['trae.png', 'Trae'], ['coze.svg', 'Coze 扣子'], ['workbuddy.svg', 'WorkBuddy']
            ]]
          ].map(function (group) {
            return '<div><h3>' + group[0] + '</h3><p>' + group[1] + '</p><div class="campus-tools__icons">' +
              group[2].map(function (tool) {
                return '<span><img src="assets/software/' + tool[0] + '" alt="" width="36" height="36">' + tool[1] + '</span>';
              }).join('') + '</div></div>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</section>';
  }
  function campusHTML() {
    var rows = CAMPUS.map(function (c, i) {
      var media = '';
      if (c.kind === 'shots') media = campusDeckHTML(c, i);
      else if (c.kind === 'single') media = campusSingleHTML(c, i);
      else if (c.kind === 'certs2') media = campusCertsHTML(c, i);
      else if (c.kind === 'works') media = campusWorksHTML(c, i);
      else if (c.kind === 'awards') media = campusAwardsHTML(c, i);
      return '<article class="tl-item" data-tl="' + i + '">' +
        '<div class="tl-item__left">' +
          '<h3 class="tl-role" id="tlRole' + i + '">' + tlEsc(c.role) + '</h3>' +
          '<p class="tl-org">' + tlEsc(c.org) + '</p>' +
        '</div>' +
        '<div class="tl-item__when">' +
          '<span class="tl-year">' + tlEsc(c.yBig) + '</span>' +
          '<span class="tl-yearsub">' + tlEsc(c.ySub) + '</span>' +
        '</div>' +
        '<div class="tl-item__body">' +
          '<p class="tl-desc">' + tlEsc(c.desc) + '</p>' + media +
        '</div>' +
      '</article>';
    }).join('');
    return '<section class="sec campus" id="s08" aria-labelledby="campusTitle">' +
      '<div class="wrap">' +
        '<header class="sec-head">' +
          '<h2 class="sec-title" id="campusTitle">校园经历</h2>' +
        '</header>' +
        '<div class="tl">' +
          '<div class="tl__rail" aria-hidden="true"><i class="tl__rail-fill"></i><i class="tl__rail-dot"></i></div>' +
          rows +
        '</div>' +
      '</div>' +
    '</section>';
  }

  /* ---------- 校园时间线：进度线 / 小蓝点 / 当前条目（反向滚动可回退，不自动轮播） ---------- */
  function tlUpdate() {
    if (current.view !== 'home') return;
    var root = homeEl.querySelector('.tl'); if (!root) return;
    var rect = root.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var anchor = vh * 0.46;
    var h = Math.max(1, rect.height);
    var p = Math.max(0, Math.min(1, (anchor - rect.top) / h));
    root.style.setProperty('--tl-p', p.toFixed(4));
    root.style.setProperty('--tl-h', h.toFixed(1) + 'px');
    root.classList.toggle('is-live', p > 0.001);
    var items = root.querySelectorAll('.tl-item');
    var active = -1;
    /* 当前条目 = 中心离阅读锚点最近的一条；还没滚到本区时全部保持稍弱 */
    if (items.length && items[0].getBoundingClientRect().top <= anchor + vh * 0.18) {
      var bestD = 1e9;
      for (var i = 0; i < items.length; i++) {
        var ir = items[i].getBoundingClientRect();
        var d = Math.abs(ir.top + ir.height / 2 - anchor);
        if (d < bestD) { bestD = d; active = i; }
      }
    }
    for (var j = 0; j < items.length; j++) {
      items[j].classList.toggle('is-active', j === active);
      items[j].classList.toggle('is-past', j < active);
    }

    /* 精修 G · 宣传部照片：滚动到照片附近自动触发扇形展开；离开范围后收回，可再次进入重播 */
    var decks = root.querySelectorAll('.tl-media--deck');
    for (var d = 0; d < decks.length; d++) {
      var dr = decks[d].getBoundingClientRect();
      var near = dr.top < vh * 0.72 && dr.bottom > vh * 0.16;
      var fan = decks[d].querySelector('.tl-fan'), strip = decks[d].querySelector('.tl-strip');
      if (fan) fan.classList.toggle('is-open', near);
      if (strip) strip.classList.toggle('is-open', near);
    }

    /* 精修 G · 设计竞赛奖：小球随页面滚动沿奖项列表移动，停在哪一项就切换哪张证书 */
    var boxes = root.querySelectorAll('.tl-awards');
    for (var b = 0; b < boxes.length; b++) {
      var box = boxes[b], boxItem = box.closest ? box.closest('.tl-item') : null;
      if (!boxItem) continue;
      var rows = box.querySelectorAll('.tl-award');
      var n = rows.length; if (!n) continue;
      var br = boxItem.getBoundingClientRect();
      var live = br.top < vh * 0.82 && br.bottom > vh * 0.12;
      box.classList.toggle('is-ball-live', live);
      if (!live) continue;
      var t = Math.max(0, Math.min(1, (vh * 0.52 - br.top) / Math.max(1, br.height)));
      var tf = t * (n - 1);
      var k = Math.round(tf);
      if (k !== (parseInt(box.getAttribute('data-tl-cur'), 10) || 0)) tlSelectAward(box, k, true);
      /* 小球对准当前奖项行中心：换项时平滑滑到下一行，停下即与高亮行重合 */
      tlPlaceAwardBall(box, k);
    }
  }
  function initCampusTL() {
    var root = homeEl.querySelector('.tl'); if (!root) return;
    tlUpdate();
    Array.prototype.forEach.call(root.querySelectorAll('img'), function (img) {
      function fix() {
        if (!img.naturalWidth || !img.naturalHeight) return;
        var host = img.closest('.tl-card, .tl-card2, .tl-single__btn, .tl-cert__btn');
        if (!host) return;
        var r = (img.naturalWidth / img.naturalHeight).toFixed(4);
        if (host.style.getPropertyValue('--ar') !== r) host.style.setProperty('--ar', r);
      }
      if (img.complete && img.naturalWidth) fix(); else { img.addEventListener('load', fix, { once: true }); }
    });
    if (!initCampusTL._pre) {
      initCampusTL._pre = true;
      setTimeout(function () {
        var c = CAMPUS[4];
        if (c && c.awards) c.awards.forEach(function (a) { var p = new Image(); p.src = a.img; });
      }, 1500);
    }
  }
  function tlPlaceAwardBall(box, t) {
    var rows = box.querySelectorAll('.tl-award');
    if (!rows.length) return;
    var max = rows.length - 1;
    t = Math.max(0, Math.min(max, t || 0));
    var i0 = Math.floor(t), i1 = Math.min(max, i0 + 1), f = t - i0;
    var c0 = rows[i0].offsetTop + rows[i0].offsetHeight / 2;
    var c1 = rows[i1].offsetTop + rows[i1].offsetHeight / 2;
    var y = c0 + (c1 - c0) * f;
    box.style.setProperty('--by', y.toFixed(1) + 'px');
  }
  function tlSelectAward(box, k, fromScroll) {
    var ri = parseInt(box.getAttribute('data-tl-awards'), 10);
    var c = CAMPUS[ri]; var a = c && c.awards && c.awards[k]; if (!a) return;
    var cur = parseInt(box.getAttribute('data-tl-cur'), 10);
    if (cur === k) { if (!fromScroll) tlPlaceAwardBall(box, k); return; }
    box.setAttribute('data-tl-cur', String(k));
    Array.prototype.forEach.call(box.querySelectorAll('.tl-award'), function (b) {
      var on = parseInt(b.getAttribute('data-award'), 10) === k;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var pic = box.querySelector('.tl-awardpic'); var im = pic.querySelector('img');
    pic.style.setProperty('--ar', tlAr(a.w, a.h));
    pic.setAttribute('aria-label', '放大当前证书：' + a.cap);
    pic.setAttribute('data-tl-idx', String(k));
    im.src = a.img; im.alt = a.cap; im.width = a.w; im.height = a.h;
    pic.classList.remove('is-swap'); void pic.offsetWidth; pic.classList.add('is-swap');
    var cap = box.querySelector('.tl-awardcap');
    cap.innerHTML = '<b>' + tlEsc(a.proj) + '</b><span>' + tlEsc(a.name) + '</span><em>' + tlEsc(a.year) + '</em>';
    Array.prototype.forEach.call(box.querySelectorAll('.tl-more[data-tl-kind="awards"]'), function (b) { b.setAttribute('data-tl-idx', String(k)); });
    if (!fromScroll) { box.classList.add('is-ball-live'); tlPlaceAwardBall(box, k); }
  }

  /* ---------- 校园相册（站内灯箱）：左右切、手势、双指/按钮缩放、Esc、焦点与滚动位置恢复 ---------- */
  var tlb = {
    el: null, open: false, list: [], idx: 0, trigger: null, savedY: 0,
    scale: 1, tx: 0, ty: 0, pointers: {}, drag: null, pinch: null
  };
  function tlAwardsList(c) {
    return (c.awards || []).map(function (a) {
      return { src: a.img, cap: a.proj + ' · ' + a.name + ' · ' + a.year, alt: a.cap, w: a.w, h: a.h };
    });
  }
  function tlShotsList(c) {
    return (c.shots || []).map(function (s) {
      return { src: s[0], cap: s[1], alt: s[1], w: s[2], h: s[3] };
    });
  }
  function tlbDist() {
    var ks = Object.keys(tlb.pointers); if (ks.length < 2) return 0;
    var a = tlb.pointers[ks[0]], b = tlb.pointers[ks[1]];
    return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
  }
  function tlbApply() {
    var el = tlb.el; if (!el) return;
    var im = el.querySelector('[data-tlb-img]');
    im.style.transform = 'translate3d(' + tlb.tx.toFixed(1) + 'px,' + tlb.ty.toFixed(1) + 'px,0) scale(' + tlb.scale.toFixed(3) + ')';
    el.querySelector('[data-tlb-stage]').classList.toggle('is-zoomed', tlb.scale > 1.01);
    el.querySelector('[data-tlb-zv]').textContent = Math.round(tlb.scale * 100) + '%';
    var zo = el.querySelector('[data-tlb-zoomout]'), zr = el.querySelector('[data-tlb-reset]'), zi = el.querySelector('[data-tlb-zoomin]');
    zo.disabled = tlb.scale <= 1.001; zr.disabled = tlb.scale <= 1.001; zi.disabled = tlb.scale >= 3.999;
  }
  function tlbSetZoom(s, tx, ty) {
    s = Math.max(1, Math.min(4, s));
    if (s <= 1.001) { tlb.scale = 1; tlb.tx = 0; tlb.ty = 0; tlbApply(); return; }
    var im = tlb.el.querySelector('[data-tlb-img]');
    var w = im.offsetWidth || 1, h = im.offsetHeight || 1;
    var mx = (s - 1) * w / 2, my = (s - 1) * h / 2;
    tlb.scale = s;
    tlb.tx = Math.max(-mx, Math.min(mx, tx || 0));
    tlb.ty = Math.max(-my, Math.min(my, ty || 0));
    tlbApply();
  }
  function tlbZoomBy(f) { tlbSetZoom(tlb.scale * f, tlb.tx * f, tlb.ty * f); }
  function tlbShow(idx) {
    var n = tlb.list.length; if (!n) return;
    tlb.idx = ((idx % n) + n) % n;
    var it = tlb.list[tlb.idx], el = tlb.el, im = el.querySelector('[data-tlb-img]');
    tlb.scale = 1; tlb.tx = 0; tlb.ty = 0;
    im.src = it.src; im.alt = it.alt;
    if (it.w && it.h) { im.width = it.w; im.height = it.h; }
    el.querySelector('[data-tlb-cur]').textContent = String(tlb.idx + 1);
    el.querySelector('[data-tlb-all]').textContent = String(n);
    el.querySelector('[data-tlb-cap]').textContent = it.cap;
    el.querySelector('[data-tlb-orig]').href = it.src;
    el.classList.toggle('is-single', n < 2);
    el.classList.remove('is-swap'); void im.offsetWidth; el.classList.add('is-swap');
    tlbApply();
    [1, -1].forEach(function (d) {
      var nb = tlb.list[(tlb.idx + d + n) % n];
      if (nb && nb !== it) { var p = new Image(); p.src = nb.src; }
    });
  }
  function tlbStep(d) { if (tlb.open) tlbShow(tlb.idx + d); }
  function openTlb(list, idx, trigger) {
    if (!list || !list.length) return;
    ensureTlb();
    tlb.list = list; tlb.trigger = trigger || null;
    tlb.savedY = window.scrollY || window.pageYOffset || 0;
    tlb.open = true;
    tlb.pointers = {}; tlb.drag = null; tlb.pinch = null;
    tlb.el.hidden = false;
    document.documentElement.classList.add('is-tlb-open');
    document.documentElement.style.overflow = 'hidden';
    tlb.el.classList.remove('is-open'); void tlb.el.offsetWidth; tlb.el.classList.add('is-open');
    tlbShow(idx || 0);
    var fe = tlb.el.querySelector('[data-tlb-close]');
    if (fe) { try { fe.focus({ preventScroll: true }); } catch (e1) { fe.focus(); } }
  }
  function closeTlb() {
    if (!tlb.open || !tlb.el) return;
    tlb.open = false;
    tlb.el.classList.remove('is-open');
    tlb.el.hidden = true;
    document.documentElement.classList.remove('is-tlb-open');
    document.documentElement.style.overflow = '';
    tlb.pointers = {}; tlb.drag = null; tlb.pinch = null;
    jumpTo(tlb.savedY);
    var tr = tlb.trigger;
    if (tr && tr.isConnected) { try { tr.focus({ preventScroll: true }); } catch (e2) { /* 忽略 */ } }
  }
  function tlbZoomAt(e) {
    var im = tlb.el.querySelector('[data-tlb-img]');
    var r = im.getBoundingClientRect();
    var cx = e.clientX - (r.left + r.width / 2), cy = e.clientY - (r.top + r.height / 2);
    var s = 2.2;
    tlbSetZoom(s, cx * (1 - s), cy * (1 - s));
  }
  function tlbDown(e) {
    if (!tlb.open) return;
    if (e.target.closest && (e.target.closest('button') || e.target.closest('a'))) return;
    tlb.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (e1) { /* 忽略 */ }
    var ks = Object.keys(tlb.pointers);
    if (ks.length === 1) {
      tlb.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, stx: tlb.tx, sty: tlb.ty, moved: 0, swiping: false, t: Date.now() };
    } else if (ks.length === 2) {
      tlb.pinch = { d0: tlbDist() || 1, s0: tlb.scale };
      tlb.drag = null;
    }
  }
  function tlbMove(e) {
    if (!tlb.open) return;
    var p = tlb.pointers[e.pointerId]; if (!p) return;
    p.x = e.clientX; p.y = e.clientY;
    var ks = Object.keys(tlb.pointers);
    if (ks.length >= 2 && tlb.pinch) {
      var d = tlbDist() || 1;
      tlbSetZoom(tlb.pinch.s0 * (d / tlb.pinch.d0), tlb.tx, tlb.ty);
      return;
    }
    var dr = tlb.drag; if (!dr || dr.id !== e.pointerId) return;
    var dx = e.clientX - dr.sx, dy = e.clientY - dr.sy;
    dr.moved = Math.max(dr.moved, Math.sqrt(dx * dx + dy * dy));
    if (tlb.scale > 1.01) {
      tlb.el.querySelector('[data-tlb-stage]').classList.add('is-dragging');
      tlbSetZoom(tlb.scale, dr.stx + dx, dr.sty + dy);
    } else if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      dr.swiping = true;
      tlb.el.querySelector('[data-tlb-stage]').classList.add('is-dragging');
      tlb.el.style.setProperty('--tlb-drag', Math.max(-70, Math.min(70, dx)).toFixed(0) + 'px');
    }
  }
  function tlbUp(e) {
    if (!tlb.open) return;
    var p = tlb.pointers[e.pointerId]; if (!p) return;
    delete tlb.pointers[e.pointerId];
    var dr = tlb.drag;
    var stage = tlb.el.querySelector('[data-tlb-stage]');
    stage.classList.remove('is-dragging');
    tlb.el.style.setProperty('--tlb-drag', '0px');
    if (dr && dr.id === e.pointerId) {
      var dx = e.clientX - dr.sx, dy = e.clientY - dr.sy;
      var dt = Date.now() - dr.t;
      var onCtrl = e.target.closest && (e.target.closest('button') || e.target.closest('a'));
      if (tlb.scale > 1.01) {
        if (dr.moved < 6 && dt < 450 && !onCtrl) tlbSetZoom(1, 0, 0);
      } else if (dr.swiping && Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        tlbStep(dx < 0 ? 1 : -1);
      } else if (dr.moved < 6 && dt < 450 && !onCtrl) {
        tlbZoomAt(e);
      }
      tlb.drag = null;
    }
    var ks = Object.keys(tlb.pointers);
    if (ks.length < 2) tlb.pinch = null;
    if (ks.length === 1) {
      var q = tlb.pointers[ks[0]];
      tlb.drag = { id: Number(ks[0]), sx: q.x, sy: q.y, stx: tlb.tx, sty: tlb.ty, moved: 99, swiping: false, t: Date.now() };
    }
  }
  function ensureTlb() {
    if (tlb.el) return tlb.el;
    var el = document.createElement('div');
    el.className = 'tlb';
    el.id = 'campusAlbum';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '校园经历照片与证书相册');
    el.innerHTML =
      '<div class="tlb__panel">' +
        '<header class="tlb__bar">' +
          '<div class="tlb__id">' +
            '<span class="tlb__count" aria-live="polite"><b data-tlb-cur>1</b><i>/</i><span data-tlb-all>1</span></span>' +
            '<span class="tlb__title" data-tlb-cap></span>' +
          '</div>' +
          '<div class="tlb__tools">' +
            '<button type="button" class="tlb__btn tlb__btn--ico" data-tlb-zoomout aria-label="缩小" title="缩小（−）">−</button>' +
            '<button type="button" class="tlb__btn tlb__btn--ico" data-tlb-zoomin aria-label="放大" title="放大（＋）">＋</button>' +
            '<button type="button" class="tlb__btn tlb__btn--ico" data-tlb-reset aria-label="还原原始比例" title="还原（0）">1:1</button>' +
            '<a class="tlb__btn tlb__orig" data-tlb-orig href="#" target="_blank" rel="noopener">打开原图 ↗</a>' +
            '<button type="button" class="tlb__btn tlb__close" data-tlb-close aria-label="关闭相册">关闭 ✕</button>' +
          '</div>' +
        '</header>' +
        '<div class="tlb__stage" data-tlb-stage>' +
          '<button type="button" class="tlb__nav tlb__nav--prev" data-tlb-prev aria-label="上一张" title="上一张（←）"><span aria-hidden="true">←</span></button>' +
          '<div class="tlb__fig"><img class="tlb__img" data-tlb-img alt="" draggable="false"></div>' +
          '<button type="button" class="tlb__nav tlb__nav--next" data-tlb-next aria-label="下一张" title="下一张（→）"><span aria-hidden="true">→</span></button>' +
        '</div>' +
        '<footer class="tlb__foot"><span class="tlb__hint">← → 切换 · 点图或 ＋ − 缩放 · 放大后拖动 / 双指移动 · Esc 关闭</span>' +
          '<span class="tlb__zoomv" data-tlb-zv>100%</span></footer>' +
      '</div>';
    document.body.appendChild(el);
    tlb.el = el;
    el.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      if (t === el) { closeTlb(); return; }
      if (t.closest('[data-tlb-close]')) { closeTlb(); return; }
      if (t.closest('[data-tlb-prev]')) { tlbStep(-1); return; }
      if (t.closest('[data-tlb-next]')) { tlbStep(1); return; }
      if (t.closest('[data-tlb-zoomin]')) { tlbZoomBy(1.35); return; }
      if (t.closest('[data-tlb-zoomout]')) { tlbZoomBy(1 / 1.35); return; }
      if (t.closest('[data-tlb-reset]')) { tlbSetZoom(1, 0, 0); return; }
    });
    var zone = el.querySelector('[data-tlb-stage]');
    zone.addEventListener('pointerdown', tlbDown);
    zone.addEventListener('pointermove', tlbMove);
    zone.addEventListener('pointerup', tlbUp);
    zone.addEventListener('pointercancel', tlbUp);
    zone.addEventListener('dragstart', function (e) { e.preventDefault(); });
    zone.addEventListener('wheel', function (e) {
      if (!tlb.open) return;
      e.preventDefault();
      tlbZoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
    }, { passive: false });
    document.addEventListener('keydown', function (e) {
      if (!tlb.open) return;
      if (e.key === 'Escape') { e.preventDefault(); closeTlb(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); tlbStep(-1); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); tlbStep(1); return; }
      if (e.key === '+' || e.key === '=') { e.preventDefault(); tlbZoomBy(1.35); return; }
      if (e.key === '-' || e.key === '_') { e.preventDefault(); tlbZoomBy(1 / 1.35); return; }
      if (e.key === '0') { e.preventDefault(); tlbSetZoom(1, 0, 0); return; }
      if (e.key === 'Tab') {
        var fs = Array.prototype.slice.call(el.querySelectorAll('button:not([disabled]), a[href]')).filter(function (n) {
          return n.offsetWidth > 0 || n.offsetHeight > 0;
        });
        if (!fs.length) return;
        var first = fs[0], last = fs[fs.length - 1], a = document.activeElement;
        if (e.shiftKey && (a === first || !el.contains(a))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (a === last || !el.contains(a))) { e.preventDefault(); first.focus(); }
      }
    });
    return el;
  }

  /* ---------------------------------------------------------------- s09 简历与联系 */
  function contactHTML() {
    /* 原「下载个人简历 + 作品选集」下载区（.portfolio-files）已按需求整块移除，只保留标题与复制邮箱 */
    return '<section class="sec contact" id="s09" aria-labelledby="contactTitle">' +
      '<div class="wrap">' +
        '<h2 class="contact__title" id="contactTitle">想聊聊哪件作品？</h2>' +
        '<div class="mail-wrap">' +
          '<button class="mail-btn" id="mailBtn" type="button" data-mail="' + CONTACT_EMAIL + '" aria-label="复制邮箱 ' + CONTACT_EMAIL + '">' +
            '<span class="mail-btn__txt">' + CONTACT_EMAIL + '</span>' +
            '<span class="mail-btn__act">复制邮箱</span>' +
            '<span class="mail-btn__stars" aria-hidden="true"><i>★</i><i>★</i><i>★</i></span>' +
          '</button>' +
          '<input class="mail-fallback" id="mailFallback" type="text" readonly hidden aria-label="邮箱地址，可手动复制" value="' + CONTACT_EMAIL + '">' +
          '<span class="mail-toast" id="mailToast" role="status" aria-live="polite"></span>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function footHTML() {
    /* 原页脚右下角公仔探头（.foot__peek）已按需求移除 */
    return '<footer class="foot">' +
      '<div class="wrap foot__in">' +
        '<span class="foot__brand"><img src="assets/img/willa-w.svg" alt="" width="30" height="19"><span>王雪媛 Willa · 个人作品集</span></span>' +
        '<span class="foot__acts">' +
          '<button class="foot__replay" type="button" data-replay="intro">再玩一次工牌</button>' +
          '<a href="#/home" data-top>回到顶部 ↑</a>' +
        '</span>' +
      '</div>' +
    '</footer>';
  }

  /* ==========================================================================
     第 3 轮 · 开场工牌（Lanyard）+ 首屏呼应
     分镜：织带垂下 → 工牌落位过冲回摆 → 真实素材加载进度 → 翻面 180° 露出潮玩照
          → 停 350ms → 卡片上收 / 蓝点沿小弧线飞到 Willa 的 i 上 → 字母依次就位 → 公仔探头回弹
     规则：只在首次直接进首页播一次（sessionStorage）；跳过 / Esc 随时可用；深链、后退、同会话再访问不重播；
          减弱动效直接跳过；页尾「再玩一次工牌」可自由拖动、点按翻面，按「进入作品集」退出。
     ========================================================================== */
  var INTRO_KEY = 'willa:intro-v1';
  var introState = null;

  function newIntroState(mode) {
    return {
      mode: mode, phase: 'idle', el: null, badge: null, flip: null, lanyard: null, drop: null, pos: null, skipBtn: null,
      dot: null, progressEl: null, fly: null, flyAnim: null, keyHandler: null,
      timers: [], raf: 0, physOn: false, lastT: 0,
      ang: 0, angVel: 0, pull: 0, pullVel: 0,
      drag: null, dragging: false, dropped: false, flipped: false, closing: false, armed: false,
      total: 0, loadedCount: 0, failed: false, progressVal: 0,
      cardTop: 0, cardH: 0, lastFocus: null, replayY: null,
      prevHtmlOverflow: '', prevBodyOverflow: ''
    };
  }
  function iSet(st, fn, ms) {
    var id = setTimeout(function () {
      st.timers = st.timers.filter(function (x) { return x !== id; });
      if (introState === st) fn();
    }, ms);
    st.timers.push(id);
    return id;
  }

  function badgeFaceHTML(side) {
    var front = side === 'front';
    return '<div class="badge__face badge__face--' + side + '">' +
      '<span class="badge__slot" aria-hidden="true"></span>' +
      '<div class="badge__photo"><img src="assets/img/' + (front ? 'badge-id.jpg' : 'badge-doll.jpg') + '" alt="' + (front ? '王雪媛证件照' : '王雪媛潮玩形象证件照') + '" width="640" height="854" draggable="false"></div>' +
      '<div class="badge__info">' +
        '<img class="badge__wm" src="assets/img/willa-wordmark.svg" alt="" width="920" height="330" draggable="false">' +
        '<div class="badge__txt"><b class="badge__name">王雪媛</b><span class="badge__school">潍坊学院 · 数字媒体技术</span></div>' +
        '<span class="badge__tag">PORTFOLIO</span>' +
      '</div>' +
    '</div>';
  }
  function introHTML(mode) {
    var first = mode === 'first';
    return '<div class="opening' + (first ? ' opening--first' : ' opening--replay') + '" id="introRoot">' +
      '<div class="opening__paper" aria-hidden="true"></div>' +
      '<button class="opening__skip" type="button" data-intro-exit>' + (first ? '跳过' : '进入作品集') + '</button>' +
      '<div class="lanyard-pos">' +
        '<div class="lanyard">' +
          '<div class="lanyard__drop">' +
            '<span class="lanyard__strap" aria-hidden="true"></span>' +
            '<span class="lanyard__clip" aria-hidden="true"><i></i></span>' +
            '<div class="badge" id="introBadge" tabindex="0" role="button" aria-label="' + (first ? 'Willa 工牌，可以按住拖动' : 'Willa 工牌，点按翻面，或按住拖动') + '">' +
              '<div class="badge__flip">' + badgeFaceHTML('front') + badgeFaceHTML('back') + '</div>' +
              '<span class="badge__glare" aria-hidden="true"></span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (first ? '<div class="opening__progress" aria-hidden="true"><span class="opening__bar"></span><i class="opening__dot"></i></div>' : '') +
    '</div>';
  }

  function layoutLanyard(st) {
    if (!st.badge || !st.el) return;
    var vh = window.innerHeight || 800;
    var cardH = st.badge.offsetHeight || 420;
    var top = Math.max(64, Math.round((vh - cardH) / 2 - 6));
    st.cardTop = top; st.cardH = cardH;
    st.el.style.setProperty('--card-top', top + 'px');
  }

  function lockScroll(st) {
    st.prevHtmlOverflow = document.documentElement.style.overflow;
    st.prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.classList.add('intro-open');
  }
  function unlockScroll(st) {
    document.documentElement.style.overflow = st.prevHtmlOverflow || '';
    document.body.style.overflow = st.prevBodyOverflow || '';
    document.body.classList.remove('intro-open');
    if (st.mode === 'replay' && st.replayY != null) jumpTo(st.replayY);
  }

  function stopPhysics(st) {
    st.physOn = false;
    if (st.raf) {
      if (window.W6 && W6.frame && st.physFrame) W6.frame.remove(st.physFrame);
      else if (!(window.W6 && W6.frame)) cancelAnimationFrame(st.raf);
      st.raf = 0;
    }
  }
  function kickPhysics(st) {
    if (reduceMotion || !st.lanyard) return;
    st.physOn = true;
    if (st.raf) return;
    st.lastT = 0;
    if (window.W6 && W6.frame) {
      st.physFrame = st.physFrame || function (t) { physicsTick(st, t); };
      st.raf = 1;
      W6.frame.add(st.physFrame);
    } else {
      st.raf = requestAnimationFrame(function (t) { physicsTick(st, t); });
    }
  }
  function applyLanyard(st) {
    if (!st.lanyard) return;
    if (Math.abs(st.ang) < 0.0006 && Math.abs(st.pull) < 0.05) { st.lanyard.style.transform = ''; return; }
    st.lanyard.style.transform = 'translate3d(0,' + st.pull.toFixed(2) + 'px,0) rotate(' + (st.ang * 180 / Math.PI).toFixed(2) + 'deg)';
  }
  function physicsTick(st, now) {
    var useW6 = !!(window.W6 && W6.frame);
    if (!useW6) st.raf = 0;
    if (introState !== st || !st.physOn || st.dragging) {
      if (useW6 && st.physFrame) W6.frame.remove(st.physFrame);
      st.raf = 0; return;
    }
    if (!st.lastT) st.lastT = now;
    var dt = Math.min(0.032, Math.max(0.004, (now - st.lastT) / 1000));
    st.lastT = now;
    /* 单摆弹簧：角度（k=38 / c=6.4）+ 竖向拉长（k=130 / c=15）；松开后自然摆回（约 1 秒内静止），残幅 <0.34° 时归零 */
    st.angVel += (-38 * st.ang - 6.4 * st.angVel) * dt;
    st.ang += st.angVel * dt;
    st.pullVel += (-130 * st.pull - 15 * st.pullVel) * dt;
    st.pull += st.pullVel * dt;
    if (Math.abs(st.ang) < 0.006 && Math.abs(st.angVel) < 0.05 && Math.abs(st.pull) < 0.5 && Math.abs(st.pullVel) < 2.0) {
      st.ang = 0; st.angVel = 0; st.pull = 0; st.pullVel = 0; st.physOn = false;
      if (st.lanyard) st.lanyard.style.transform = '';
      if (useW6 && st.physFrame) W6.frame.remove(st.physFrame);
      st.raf = 0;
      return;
    }
    applyLanyard(st);
    if (!useW6) st.raf = requestAnimationFrame(function (t) { physicsTick(st, t); });
  }

  function createIntro(st) {
    var wrap = document.createElement('div');
    wrap.innerHTML = introHTML(st.mode);
    st.el = wrap.firstChild;
    document.body.appendChild(st.el);
    st.badge = st.el.querySelector('.badge');
    st.flip = st.el.querySelector('.badge__flip');
    st.lanyard = st.el.querySelector('.lanyard');
    st.drop = st.el.querySelector('.lanyard__drop');
    st.pos = st.el.querySelector('.lanyard-pos');
    st.skipBtn = st.el.querySelector('[data-intro-exit]');
    st.dot = st.el.querySelector('.opening__dot');
    st.progressEl = st.el.querySelector('.opening__progress');
    layoutLanyard(st);
    bindIntro(st);
    st.el.classList.add('is-dropping');
  }

  function bindIntro(st) {
    st.skipBtn.addEventListener('click', function (e) { e.preventDefault(); exitIntroByUser(st); });
    st.badge.addEventListener('pointerdown', function (e) { onBadgeDown(st, e); });
    st.badge.addEventListener('pointermove', function (e) { onBadgeMove(st, e); });
    st.badge.addEventListener('pointerup', function (e) { onBadgeUp(st, e, false); });
    st.badge.addEventListener('pointercancel', function (e) { onBadgeUp(st, e, true); });
    st.badge.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (st.mode === 'replay') toggleReplayFlip(st);
      else if (st.phase === 'wait' || st.phase === 'drop') { st.angVel = 1.5; st.pullVel = -110; kickPhysics(st); }
    });
    st.keyHandler = function (e) {
      if (introState !== st) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); exitIntroByUser(st); return; }
      if (e.key === 'Tab') {
        var f = [st.skipBtn, st.badge];
        var idx = f.indexOf(document.activeElement);
        e.preventDefault();
        var n = (idx + (e.shiftKey ? -1 : 1) + f.length) % f.length;
        f[n].focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', st.keyHandler, true);
  }

  function onBadgeDown(st, e) {
    if (st.closing || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (st.mode === 'first' && (st.phase === 'flip' || st.phase === 'back' || st.phase === 'exit')) return;
    e.preventDefault();
    var L = (st.cardTop || 200) + (st.cardH || 420) / 2;
    var now = performance.now();
    st.drag = { pid: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, L: L, vx: 0, vy: 0, lastT: now, lastX: e.clientX, lastY: e.clientY };
    st.dragging = true;
    st.badge.classList.add('is-dragging');
    try { st.badge.setPointerCapture(e.pointerId); } catch (err) { /* 旧浏览器忽略 */ }
    stopPhysics(st);
  }
  function onBadgeMove(st, e) {
    var d = st.drag; if (!d || d.pid !== e.pointerId) return;
    e.preventDefault();
    var now = performance.now();
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.moved = Math.max(d.moved, Math.abs(dx) + Math.abs(dy));
    var dt = Math.max(8, now - d.lastT);
    d.vx = (e.clientX - d.lastX) / dt; d.vy = (e.clientY - d.lastY) / dt;
    d.lastX = e.clientX; d.lastY = e.clientY; d.lastT = now;
    if (reduceMotion) return;
    var ang = Math.atan2(dx, Math.max(80, d.L + dy)) * 0.9;
    ang = Math.max(-0.42, Math.min(0.42, ang));
    st.ang = ang;
    st.pull = Math.max(-14, Math.min(90, dy * 0.55));
    applyLanyard(st);
  }
  function onBadgeUp(st, e, cancel) {
    var d = st.drag; if (!d || d.pid !== e.pointerId) return;
    st.drag = null; st.dragging = false;
    st.badge.classList.remove('is-dragging');
    try { st.badge.releasePointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
    if (reduceMotion) { st.ang = 0; st.pull = 0; st.angVel = 0; st.pullVel = 0; applyLanyard(st); }
    else {
      var vx = d.vx * 1000, vy = d.vy * 1000; /* px/s → 初始角速度与拉伸速度，松手后按速度摆回 */
      st.angVel = Math.max(-3.2, Math.min(3.2, vx / d.L * 0.8));
      st.pullVel = Math.max(-180, Math.min(260, vy * 0.35));
      kickPhysics(st);
    }
    var isTap = !cancel && d.moved < 7;
    if (st.mode === 'replay' && isTap) toggleReplayFlip(st);
    /* 首轮：松开后先让工牌按速度摆回一小段（约 360ms），回到正面再翻；主动拖动不被计时器抢走 */
    if (st.mode === 'first' && st.phase === 'wait') {
      st.armed = false;
      iSet(st, function () { st.armed = true; maybeFlip(st); }, 360);
    }
  }

  function toggleReplayFlip(st) {
    if (st.mode !== 'replay' || st.closing) return;
    st.flipped = !st.flipped;
    st.el.classList.toggle('is-flipped', st.flipped);
    st.el.classList.remove('is-glaring');
    void st.el.offsetWidth;
    st.el.classList.add('is-glaring');
    iSet(st, function () { st.el.classList.remove('is-glaring'); }, 640);
  }

  function trackAsset(st, img) {
    var done = false;
    function fin(ok) {
      if (done) return; done = true;
      st.loadedCount++;
      if (ok === false) st.failed = true;
      updateProgress(st);
      maybeFlip(st);
    }
    if (!img) { fin(); return; }
    if (img.complete) { fin(img.naturalWidth > 0 ? true : false); return; }
    img.addEventListener('load', function () { fin(true); }, { once: true });
    img.addEventListener('error', function () { fin(false); }, { once: true });
  }
  function updateProgress(st) {
    if (!st.el) return;
    var g = st.total ? Math.min(1, st.loadedCount / st.total) : 1;
    st.progressVal = g;
    if (st.progressEl) st.progressEl.style.setProperty('--g', g.toFixed(3));
  }

  function onFirstDropped(st) {
    if (introState !== st) return;
    st.dropped = true;
    st.phase = 'wait';
    st.angVel = 1.05; /* 落位后的小回摆 */
    kickPhysics(st);
    /* 落位后先让回摆走约 340ms 再翻面（即使素材早已加载完） */
    st.armed = false;
    iSet(st, function () { st.armed = true; maybeFlip(st); }, 340);
  }
  function maybeFlip(st) {
    if (introState !== st || st.phase !== 'wait' || st.dragging || !st.armed) return;
    if (st.loadedCount < st.total) return;
    if (st.failed) { finishIntro(st); return; } /* 素材失败：直接放行到有内容的首页 */
    st.phase = 'flip';
    stopPhysics(st);
    st.lanyard.style.transform = '';
    st.badge.classList.add('is-flipping');
    st.flip.classList.add('is-flipping');
    iSet(st, function () { onFirstFlipped(st); }, 590);
  }
  function onFirstFlipped(st) {
    if (introState !== st) return;
    st.phase = 'back';
    st.badge.classList.remove('is-flipping');
    /* 背面停约 350ms */
    iSet(st, function () { startExit(st); }, 350);
  }

  function startExit(st) {
    if (introState !== st) return;
    st.phase = 'exit';
    st.el.classList.add('is-exit');
    /* 工牌上收的同时露出首页：纸面直接淡出到真实首屏，蓝点落在字标上、字母和公仔在首页上就位 */
    document.body.classList.add('is-exiting');
    var heroDot = homeEl.querySelector('.wm-i-dot');
    var sx = window.innerWidth / 2, sy = window.innerHeight - 46;
    var tx = window.innerWidth / 2, ty = window.innerHeight * 0.5, tr = 20;
    if (heroDot) {
      var t = heroDot.getBoundingClientRect();
      tx = t.left + t.width / 2; ty = t.top + t.height / 2; tr = Math.max(9, t.width / 2);
    }
    if (st.dot) {
      var pd = st.dot.getBoundingClientRect();
      sx = pd.left + pd.width / 2; sy = pd.top + pd.height / 2;
    }
    /* 飞行的蓝点挂在 body 上，不跟随遮罩淡出 */
    var fly = document.createElement('span');
    fly.className = 'opening-flydot';
    fly.setAttribute('aria-hidden', 'true');
    fly.style.left = sx + 'px'; fly.style.top = sy + 'px';
    document.body.appendChild(fly);
    st.fly = fly;
    var dx = tx - sx, dy = ty - sy;
    var mx = dx * 0.5 - dy * 0.16, my = dy * 0.40 - 26; /* 向左上飞行时向右鼓出的小弧线 */
    var frames = [
      { transform: 'translate(-50%,-50%) translate(0px,0px) scale(1)', offset: 0 },
      { transform: 'translate(-50%,-50%) translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px) scale(1.3)', offset: 0.52 },
      { transform: 'translate(-50%,-50%) translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px) scale(' + (tr / 5.5).toFixed(2) + ')', offset: 1 }
    ];
    if (fly.animate) {
      st.flyAnim = fly.animate(frames, { duration: 1040, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }); /* 蓝点飞行放慢 2 倍：520ms → 1040ms */
    } else {
      fly.style.transform = frames[2].transform;
    }
    iSet(st, function () { if (st.progressEl) st.progressEl.classList.add('is-gone'); }, 60);
    iSet(st, function () { document.body.classList.add('is-letters-go'); }, 170);
    iSet(st, function () { document.body.classList.add('is-peek-go'); }, 330);
    iSet(st, function () {
      if (st.fly) { st.fly.remove(); st.fly = null; st.flyAnim = null; }
      document.body.classList.add('is-dot-landed');
    }, 1065);
    iSet(st, function () { finishIntro(st); }, 1620); /* 蓝点飞行放慢 2 倍后，收尾后移 500ms */
  }

  function exitIntroByUser(st) {
    if (introState !== st) return;
    if (st.mode === 'first') { finishIntro(st); return; }
    if (st.closing) return;
    st.closing = true;
    st.el.classList.add('is-closing');
    iSet(st, function () { finishIntro(st); }, 240);
  }

  function finishIntro(st) {
    if (introState !== st) return;
    st.phase = 'closed';
    st.timers.forEach(function (id) { clearTimeout(id); });
    st.timers = [];
    stopPhysics(st);
    if (st.fly) { try { st.fly.remove(); } catch (e) { /* 忽略 */ } st.fly = null; }
    if (st.flyAnim) { try { st.flyAnim.cancel(); } catch (e) { /* 忽略 */ } st.flyAnim = null; }
    if (st.drag && st.badge && st.badge.hasPointerCapture) { try { st.badge.releasePointerCapture(st.drag.pid); } catch (e) { /* 忽略 */ } }
    st.drag = null; st.dragging = false;
    document.body.classList.remove('intro-lock', 'is-exiting', 'is-letters-go', 'is-peek-go', 'is-dot-landed');
    if (st.el && st.el.parentNode) st.el.parentNode.removeChild(st.el);
    /* 精修 E：工牌收起、遮罩真正揭开后，纹理从 i 上蓝点落点向外回应一次（否则会被遮罩盖住） */
    if (st.mode === 'first' && window.HeroLight) {
      (function () {
        var fire = function () { try { window.HeroLight.pulseAtDot(); } catch (eLight) { /* 忽略 */ } };
        if (window.requestAnimationFrame) requestAnimationFrame(function () { setTimeout(fire, 70); });
        else setTimeout(fire, 90);
      })();
    }
    if (st.keyHandler) document.removeEventListener('keydown', st.keyHandler, true);
    unlockScroll(st);
    introState = null;
    /* 所有退出路径都恢复焦点：首轮还给首屏区域（不加可见焦点环），回放还给触发按钮 */
    if (st.mode === 'first') {
      var heroSec = homeEl.querySelector('#s01');
      if (heroSec) {
        if (!heroSec.hasAttribute('tabindex')) heroSec.setAttribute('tabindex', '-1');
        try { heroSec.focus({ preventScroll: true }); } catch (e) { /* 忽略 */ }
      }
    } else if (st.lastFocus && document.contains(st.lastFocus)) {
      try { st.lastFocus.focus({ preventScroll: true }); } catch (e) { /* 忽略 */ }
    }
  }

  function safetyRelease(st) {
    if (introState !== st || st.phase === 'closed' || st.phase === 'exit' || st.phase === 'back' || st.phase === 'flip') return;
    if (st.dragging || (st.phase === 'wait' && !st.armed)) {
      /* 用户正在拖动 / 松手后的回摆还没结束：再等一会儿，不打断用户 */
      iSet(st, function () { safetyRelease(st); }, 480);
      return;
    }
    /* 约 3.5 秒仍未走完（资源卡住 / 失败）：放行到有内容的首页 */
    finishIntro(st);
  }

  function startFirstIntro() {
    var st = newIntroState('first');
    introState = st;
    st.lastFocus = document.activeElement;
    jumpTo(0);
    lockScroll(st);
    document.body.classList.add('intro-lock');
    createIntro(st);
    st.phase = 'drop';
    st.total = 3; st.loadedCount = 0; st.failed = false;
    var imgs = [
      st.el.querySelector('.badge__face--front img'),
      st.el.querySelector('.badge__face--back img'),
      homeEl.querySelector('.hero__peek')
    ];
    imgs.forEach(function (im) { trackAsset(st, im); });
    updateProgress(st);
    var done = false;
    function dropEnd(e) {
      if (e && e.target !== st.drop) return;
      if (done) return; done = true;
      onFirstDropped(st);
      /* 兜底按回摆阶段重新计时，避免首帧绘制较慢时把后面的翻面/飞行截断 */
      iSet(st, function () { safetyRelease(st); }, 3800);
    }
    st.drop.addEventListener('animationend', dropEnd);
    iSet(st, function () { dropEnd(); }, 1500);
    st.skipBtn.focus({ preventScroll: true });
  }

  function openReplayIntro() {
    if (introState) return;
    var st = newIntroState('replay');
    introState = st;
    st.lastFocus = document.activeElement;
    st.replayY = window.scrollY || 0;
    lockScroll(st);
    createIntro(st);
    st.phase = 'replay';
    var done = false;
    function dropEnd(e) {
      if (e && e.target !== st.drop) return;
      if (done) return; done = true;
      if (introState !== st) return;
      st.dropped = true;
      st.angVel = 0.9;
      kickPhysics(st);
    }
    st.drop.addEventListener('animationend', dropEnd);
    iSet(st, function () { dropEnd(); }, 1500);
    st.badge.focus({ preventScroll: true });
  }

  function initIntroGate() {
    /* 直接打开详情深链接：不播开场，只记下本会话已访问 */
    if (/^#\/detail\//.test(location.hash || '')) {
      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* 忽略 */ }
      return;
    }
    var allowed = !reduceMotion;
    try { if (new URLSearchParams(location.search).get('intro') === '0') allowed = false; } catch (e) { /* 忽略 */ }
    var seen = false;
    try { seen = sessionStorage.getItem(INTRO_KEY) === '1'; } catch (e) { /* 忽略 */ }
    if (!allowed || seen) return;
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e) { /* 忽略 */ }
    startFirstIntro();
  }

  /* ---------------------------------------------------------------- 首屏公仔：指针缓慢跟随 ±6° / ±3°，手机点公仔圆点轻跳 */
  var peekCtl = { raf: 0, tx: 0, ty: 0, cx: 0, cy: 0, bound: false };
  function resetPeekFollow() { peekCtl.tx = 0; peekCtl.ty = 0; peekCtl.cx = 0; peekCtl.cy = 0; }
  function stopPeekLoop() {
    if (!peekCtl.raf) return;
    if (window.W6 && W6.frame) W6.frame.remove(peekFrame);
    else cancelAnimationFrame(peekCtl.raf);
    peekCtl.raf = 0;
  }
  function startPeekLoop() {
    if (peekCtl.raf) return;
    if (window.W6 && W6.frame) { peekCtl.raf = 1; W6.frame.add(peekFrame); }
    else peekCtl.raf = requestAnimationFrame(peekTick);
  }
  function peekAdvance() {
    var peek = homeEl.querySelector('.hero__peek');
    if (!peek || reduceMotion || introState) return false;
    peekCtl.cx += (peekCtl.tx - peekCtl.cx) * 0.09;
    peekCtl.cy += (peekCtl.ty - peekCtl.cy) * 0.09;
    var settling = Math.abs(peekCtl.tx - peekCtl.cx) > 0.02 || Math.abs(peekCtl.ty - peekCtl.cy) > 0.02;
    if (Math.abs(peekCtl.tx) < 0.01 && Math.abs(peekCtl.ty) < 0.01 && Math.abs(peekCtl.cx) < 0.02 && Math.abs(peekCtl.cy) < 0.02) {
      peekCtl.cx = 0; peekCtl.cy = 0;
      peek.style.transform = '';
      return false;
    }
    peek.style.transform = 'perspective(720px) rotateY(' + peekCtl.cx.toFixed(2) + 'deg) rotateX(' + peekCtl.cy.toFixed(2) + 'deg)';
    return settling || Math.abs(peekCtl.cx) >= 0.02 || Math.abs(peekCtl.cy) >= 0.02;
  }
  function peekFrame() {
    if (!peekAdvance()) {
      if (window.W6 && W6.frame) W6.frame.remove(peekFrame);
      peekCtl.raf = 0;
    }
  }
  function peekTick() {
    peekCtl.raf = 0;
    if (!peekAdvance()) return;
    peekCtl.raf = requestAnimationFrame(peekTick);
  }
  function initPeekFollow() {
    resetPeekFollow();
    if (reduceMotion || peekCtl.bound) return;
    if (!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
    peekCtl.bound = true;
    var aim = function (tx, ty) {
      peekCtl.tx = tx; peekCtl.ty = ty;
      startPeekLoop();
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || introState || current.view !== 'home') return;
      var cv = homeEl.querySelector('.hero__canvas');
      if (!cv) return;
      var c = cv.getBoundingClientRect();
      var inside = e.clientX >= c.left - 40 && e.clientX <= c.right + 40 && e.clientY >= c.top - 40 && e.clientY <= c.bottom + 40;
      if (!inside) { aim(0, 0); return; }
      var nx = Math.max(-1, Math.min(1, ((e.clientX - c.left) / c.width) * 2 - 1));
      var ny = Math.max(-1, Math.min(1, ((e.clientY - c.top) / c.height) * 2 - 1));
      aim(nx * 6, ny * -3); /* 左右不超过 6°，上下不超过 3° */
    }, { passive: true });
    document.addEventListener('mouseleave', function () { aim(0, 0); });
    window.addEventListener('blur', function () { aim(0, 0); });
  }
  var dotBounceTimer = 0;
  function bounceHeroDot() {
    if (reduceMotion) return;
    var dot = homeEl.querySelector('.wm-i-dot');
    if (!dot) return;
    dot.classList.remove('is-bouncing');
    void dot.getBoundingClientRect();
    dot.classList.add('is-bouncing');
    clearTimeout(dotBounceTimer);
    dotBounceTimer = setTimeout(function () { dot.classList.remove('is-bouncing'); }, 1280); /* 蓝点轻跳放慢 2 倍：1s 动画 + 留余量 */
  }

  function renderHome(role,returning) {
    document.title = HOME_TITLE;
    galState.role = role;
    homeEl.innerHTML = heroHTML(role) + aboutHTML(role) + worksHTML(role) + extHTML() + methodHTML(role) + toolsHTML() + campusHTML() + contactHTML(role) + footHTML();
    applyHashToDownloads(role);
    BlueStudio.mount(homeEl,returning);
    initNarrative();
    initGallery();
    teaseFolders();
    initPeekFollow();
    if (window.HeroLight) { try { window.HeroLight.init(homeEl); } catch (eLight) { if (window.console) console.error(eLight); } }
    initMailMagnet();
    initCampusTL();
    /* 精修 C：首页「交互实验」真实动作预览（静音自动播、离屏暂停、换路由释放） */
    if (window.R5 && window.R5.mountHome) { try { window.R5.mountHome(homeEl); } catch (eRe) { if (window.console) console.error(eRe); } }
  }
  function applyHashToDownloads() { /* 下载链接为静态文件，无需处理；保留钩子供后续轮次使用 */ }

  /* ---------------------------------------------------------------- 导航：滚动状态 + 手机菜单 */
  function onScroll() {
    if (navEl) navEl.classList.toggle('is-scrolled', (window.scrollY || 0) > 24);
  }
  function closeMenu() {
    if (!navEl) return;
    var wasOpen = navEl.classList.contains('is-open');
    navEl.classList.remove('is-open');
    if (sheetEl) sheetEl.hidden = true;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    if (menuTxt) menuTxt.textContent = '菜单';
    if (wasOpen) document.documentElement.style.overflow = '';
  }
  function toggleMenu() {
    var open = !navEl.classList.contains('is-open');
    navEl.classList.toggle('is-open', open);
    if (sheetEl) sheetEl.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuTxt.textContent = open ? '关闭' : '菜单';
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }
  if (menuBtn) menuBtn.addEventListener('click', toggleMenu);

  function scrollToSection(id) {
    closeMenu();
    var onHome = current.view === 'home';
    function go() {
      var target = document.getElementById(id);
      if (!target) return;
      var navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 60;
      var y = target.getBoundingClientRect().top + (window.scrollY || 0) - navH - 8;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    if (onHome) go();
  }

  /* ---------------------------------------------------------------- 全局点击代理 */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;

    /* 由视频卡进入时沿用 showHome 的原位恢复；直达详情和跨组跳转定位到对应栏目。 */
    var hsLink = t.closest('[data-home-scroll]');
    if (hsLink && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      var hsSec = hsLink.getAttribute('data-home-scroll');
      if (hsLink.hasAttribute('data-lab-back') && lastTriggerHref.indexOf('#/detail/ai/' + hsLink.getAttribute('data-lab-back') + '/') === 0) {
        homeScrollPending = '';
        return;
      }
      if (hsSec) {
        homeScrollPending = hsSec;
        if (current.view === 'home' && hsLink.getAttribute('href') === '#/' + current.role) {
          e.preventDefault();
          requestAnimationFrame(function () { scrollToSection(hsSec); homeScrollPending = ''; });
          return;
        }
      }
    }
    /* 第 5 轮 · 首页延展翻卡：翻面按钮独立，不触发卡片里的「查看详情」链接 */
    var flipBtn = t.closest('[data-flip]');
    if (flipBtn) {
      e.preventDefault();
      var fc = flipBtn.closest('.fcard');
      if (!fc) return;
      var flipped = fc.classList.toggle('is-flipped');
      var fFront = fc.querySelector('.fcard__face--front'), fBack = fc.querySelector('.fcard__face--back');
      if (fFront) { fFront.setAttribute('aria-hidden', flipped ? 'true' : 'false'); fFront.inert = flipped; }
      if (fBack) { fBack.setAttribute('aria-hidden', flipped ? 'false' : 'true'); fBack.inert = !flipped; }
      var fNext = fc.querySelector(flipped ? '.fcard__face--back [data-flip]' : '.fcard__face--front [data-flip]');
      if (fNext) { try { fNext.focus({ preventScroll: true }); } catch (eF) { /* 忽略 */ } }
      return;
    }
    /* 第 5 轮 · 公众号长图墙入口（兼容旧 data-wx-wall；现在主入口本身就是长图墙在前） */
    var wxWallLink = t.closest('[data-wx-wall]');
    if (wxWallLink) {
      e.preventDefault();
      if (current.view === 'detail' && current.detailKey === 'ai/wechat') scrollToWxWall();
      else {
        wxWallPending = true;
        if (location.hash === '#/detail/ai/wechat') onRoute(); else location.hash = '#/detail/ai/wechat';
      }
      return;
    }
    var wxJump = t.closest('[data-wx-jump]');
    if (wxJump) {
      e.preventDefault();
      if (wxJump.getAttribute('data-wx-jump') === 'flow') scrollToWxFlow(); else scrollToWxWall();
      return;
    }
    var mStepBtn = t.closest('[data-mtd-step]');
    if (mStepBtn) {
      setMtdStep(mStepBtn.closest('.mtd-case'), +mStepBtn.getAttribute('data-mtd-step'));
      return;
    }
    /* 精修 B · 校园时间线：照片 / 查看 N 张 → 站内相册；点奖项 → 切换选中证书 */
    var tlTrig = t.closest('[data-tl-open]');
    if (tlTrig) {
      e.preventDefault();
      var tlRowI = parseInt(tlTrig.getAttribute('data-tl-row'), 10);
      var tlC = CAMPUS[tlRowI]; if (!tlC) return;
      var tlKind = tlTrig.getAttribute('data-tl-kind') || tlC.kind;
      var tlList = (tlKind === 'awards') ? tlAwardsList(tlC) : tlShotsList(tlC);
      var tlIdx = parseInt(tlTrig.getAttribute('data-tl-idx'), 10) || 0;
      openTlb(tlList, tlIdx, tlTrig);
      return;
    }
    var awBtn = t.closest('[data-award]');
    if (awBtn) {
      var awBox = awBtn.closest('.tl-awards'); if (!awBox) return;
      tlSelectAward(awBox, parseInt(awBtn.getAttribute('data-award'), 10) || 0);
      return;
    }

    /* 页尾「再玩一次工牌」：自由拖动 + 点按翻面 */
    var replay = t.closest('[data-replay]');
    if (replay) {
      e.preventDefault();
      openReplayIntro();
      return;
    }
    /* 手机点公仔：i 上的蓝点轻跳一下（触屏 / 非鼠标指针才触发；桌面是悬停跟随） */
    if (t.closest('.hero__peek')) {
      var coarse = (window.matchMedia && window.matchMedia('(hover: none)').matches) || (e.pointerType && e.pointerType !== 'mouse');
      if (coarse) bounceHeroDot();
      return;
    }

    /* 页内滚动（导航 / 看作品 / 菜单） */
    var s = t.closest('[data-scroll]');
    if (s) {
      e.preventDefault();
      scrollToSection(s.getAttribute('data-scroll'));
      return;
    }
    /* 回到顶部（首页内处理，避免跳到未知 hash） */
    var top = t.closest('[data-top]');
    if (top) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', '#/' + current.role);
      return;
    }
    /* 顶部 W 图标：回首页顶部 */
    var home = t.closest('[data-home]');
    if (home) {
      if (current.view === 'home') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        return;
      }
    }
    /* 触屏：独立「展开预览 / 收起预览」按钮（不触发进入，只切换文件夹打开态） */
    var peekBtn = t.closest('[data-peek]');
    if (peekBtn) {
      e.preventDefault();
      var wrap = peekBtn.closest('.ffolder-wrap');
      if (!wrap) return;
      var opened = wrap.classList.toggle('is-open');
      peekBtn.setAttribute('aria-expanded', String(opened));
      peekBtn.textContent = opened ? '收起预览' : '展开预览';
      return;
    }
    /* 记住从哪张卡片进入详情，回来时恢复位置与焦点 */
    var work = t.closest('#homeView a[href^="#/detail/"]');
    if (work) {
      lastTriggerHref = work.getAttribute('href');
      return;
    }
    /* 复制邮箱 */
    var mail = t.closest('#mailBtn');
    if (mail) {
      copyMail(mail.getAttribute('data-mail'), mail);
      return;
    }
  });

  /* 键盘：Esc 关闭手机菜单 */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navEl && navEl.classList.contains('is-open')) { closeMenu(); if (menuBtn) menuBtn.focus(); }
  });

  function copyMail(text, btn) {
    var toast = document.getElementById('mailToast');
    var fallback = document.getElementById('mailFallback');
    var starTimer = 0;
    function stars() {
      btn.classList.remove('is-copied');
      void btn.offsetWidth;
      btn.classList.add('is-copied');
      clearTimeout(starTimer);
      starTimer = setTimeout(function () { btn.classList.remove('is-copied'); }, 1100);
    }
    function ok() {
      if (toast) { toast.textContent = '邮箱已复制：' + text; toast.classList.remove('is-err'); }
      if (fallback) fallback.hidden = true;
      var act = btn.querySelector('.mail-btn__act');
      if (act) { act.textContent = '已复制 ✓'; clearTimeout(toastTimer); toastTimer = setTimeout(function () { act.textContent = '复制邮箱'; }, 1900); }
      stars();
    }
    function fail() {
      if (toast) { toast.textContent = '自动复制没成功，邮箱已选中，按 Ctrl / ⌘ + C 复制：' + text; toast.classList.add('is-err'); }
      if (fallback) {
        fallback.hidden = false;
        try { fallback.focus(); fallback.select(); fallback.setSelectionRange(0, text.length); } catch (eS) { /* 忽略 */ }
      }
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok, function () { legacyCopy(text) ? ok() : fail(); });
    } else {
      legacyCopy(text) ? ok() : fail();
    }
  }
  /* 第 5 轮 · 邮箱按钮的轻微磁吸（仅精确指针 + 未减弱动效；位移上限 7px） */
  function initMailMagnet() {
    var wrap = homeEl.querySelector('.mail-wrap');
    var btn = homeEl.querySelector('#mailBtn');
    if (!wrap || !btn) return;
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    wrap.addEventListener('pointermove', function (e) {
      if (reduceMotion || e.pointerType !== 'mouse') return;
      var r = btn.getBoundingClientRect();
      var bx = r.left + r.width / 2, by = r.top + r.height / 2;
      var dx = Math.max(-7, Math.min(7, (e.clientX - bx) * 0.16));
      var dy = Math.max(-6, Math.min(6, (e.clientY - by) * 0.22));
      btn.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)';
    });
    wrap.addEventListener('pointerleave', function () {
      if (!btn.classList.contains('is-pulled')) btn.style.transform = '';
    });
    wrap.addEventListener('pointerenter', function () { btn.style.transition = 'transform .18s ease-out'; setTimeout(function () { btn.style.transition = ''; }, 200); });
  }
  /* 第 5 轮 · 跳到公众号长图墙 */
  function scrollToWxEl(id) {
    var w = document.getElementById(id);
    if (!w) return;
    var target = w.getBoundingClientRect().top + (window.scrollY || 0) - 64;
    var far = Math.abs(target - (window.scrollY || 0)) > 3000;
    window.scrollTo({ top: target, behavior: (reduceMotion || far) ? 'auto' : 'smooth' });
  }
  function scrollToWxWall() { scrollToWxEl('wxWall'); }
  function scrollToWxFlow() { scrollToWxEl('wxWorkflow'); }
  /* 第 5 轮 · 首页编辑式目录：悬停 / 键盘聚焦任意一行，右侧（或左侧）预览跟着换 */
  function activateEdirRow(row) {
    if (!row || !row.closest) return;
    var box = row.closest('.edir'); if (!box) return;
    var feat = box.querySelector('.edir__feature'); if (!feat) return;
    var href = row.getAttribute('data-edir-href'); if (href) feat.setAttribute('href', href);
    if (row.hasAttribute('data-eng-pick')) feat.setAttribute('data-eng-pick', row.getAttribute('data-eng-pick'));
    var img = feat.querySelector('img'); var im = row.getAttribute('data-edir-img');
    if (img && im && img.getAttribute('src') !== im) { img.src = im; img.alt = row.getAttribute('data-edir-alt') || ''; }
    ['no', 'title', 'desc'].forEach(function (k) {
      var el = feat.querySelector('[data-edir-feat="' + k + '"]');
      if (el) el.textContent = row.getAttribute('data-edir-' + k) || '';
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-edir-row]'), function (r) { r.classList.toggle('is-on', r === row); });
  }
  document.addEventListener('mouseover', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var row = t.closest('#s06 [data-edir-row]');
    if (row) activateEdirRow(row);
  });
  document.addEventListener('focusin', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var row = t.closest('#s06 [data-edir-row]');
    if (row) activateEdirRow(row);
  });
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var done = document.execCommand('copy');
      document.body.removeChild(ta);
      return done;
    } catch (err) { return false; }
  }

  /* ---------------------------------------------------------------- 路由 */
  /* 详情页内切换（如实验页九段换段）后用 history.replaceState 改写地址时，同步内部 key，避免 hashchange 被当成新页面重渲染 */
  window.__willaSyncDetailKey = function (key) { current.detailKey = key; };

  function parseRoute() {
    var h = location.hash.replace(/^#\/?/, '');
    var p = h.split('/').filter(Boolean);
    if (p[0] === 'detail') {
      if (p[1] === 'ai') return { key: p.slice(1).join('/'), page: 'ai', id: p[2] || '', sub: p.slice(3).join('/') };
      return { key: p.slice(1).join('/'), page: p[1] || '', id: '', sub: '' };
    }
    var role = ROLES.indexOf(p[0]) >= 0 ? DEFAULT_ROLE : '';
    return { key: '', page: 'home', role: role };
  }

  function buildDetail(r) {
    state.role = current.role; /* 详情页“返回首页”会回到当前方向 */
    if (r.page === 'ai') {
      if (r.id === 'report') {
        if (r.sub === 'papers') return { theme: '', html: renderAi('paper') };
        if (r.sub) return { theme: '', html: renderReportReader(r.sub) };
        return { theme: '', html: renderReportList() };
      }
      if (r.id === 'paper' && r.sub) return { theme: '', html: renderPaperReader(r.sub) };
      /* 无效视频编号回到相应分组。 */
      if (r.id === 'ae') {
        if (!r.sub || (typeof aeLabIdx === 'function' && aeLabIdx(r.sub) < 0)) {
          homeScrollPending = 'aeSection';
          return null;
        }
        return { theme: '', html: renderAeDetail(r.sub) };
      }
      /* 精修 G · 交互实验不再有二级总览页：无子路径或无效编号都回首页九宫格 */
      if (r.id === 'engine') {
        if (!r.sub || (typeof engLabIdx === 'function' && engLabIdx(r.sub) < 0)) {
          homeScrollPending = 'engineSection';
          return null;
        }
        return { theme: '', html: renderEngineDetail(r.sub) };
      }
      if (r.id === 'typesetting' || (r.id === 'wechat' && r.sub === 'workflow')) return {theme:'theme-press',html:WillaPress.page(current.role,true)};
      if (r.id === 'wechat') return {theme:'theme-press campus-press',html:WillaPress.page(current.role,false)};
      return { theme: '', html: renderAi(r.id) };
    }
    switch (r.page) {
      case 'guanmo': return { theme: '', html: renderGuanmo() };
      case 'yunzhengji': return { theme: '', html: renderYunzhengji() };
      case 'xueshan': return { theme: '', html: renderXueshan() };
      case 'yunyuanlu': return { theme: 'theme-yunyuanlu', html: renderYunyuanlu() };
      case 'sansu': return { theme: 'theme-sansu', html: renderSansu() };
      case 'meibao': return { theme: 'theme-meibao', html: renderMeibao() };
      case 'pingmian': return { theme: '', html: renderPingmian() };
      default: return null;
    }
  }

  function pauseStageMedia() {
    if (!stageEl) return;
    Array.prototype.forEach.call(stageEl.querySelectorAll('video, audio'), function (m) {
      try { if (m && !m.paused) m.pause(); } catch (e) { /* 忽略 */ }
    });
  }

  function wrapDocTables() {
    if (!stageEl) return;
    Array.prototype.forEach.call(stageEl.querySelectorAll('.fs-doc table'), function (tbl) {
      if (!tbl.parentNode || (tbl.parentNode.classList && tbl.parentNode.classList.contains('w6-tablewrap'))) return;
      var wrap = document.createElement('div');
      wrap.className = 'w6-tablewrap';
      wrap.setAttribute('tabindex', '0');
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', '表格，可横向滚动查看');
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
      var cols = 0;
      if (tbl.rows && tbl.rows[0]) cols = tbl.rows[0].cells.length;
      if (cols >= 3) tbl.classList.add('is-wide');
    });
  }

  /* 宽表在窄屏里局部横滑：只有确实溢出时才显示“左右滑动”提示，最右列不被藏起 */
  function fitTableHints() {
    if (!stageEl) return;
    Array.prototype.forEach.call(stageEl.querySelectorAll('.w6-tablewrap'), function (w) {
      var hint = w.nextElementSibling && w.nextElementSibling.classList && w.nextElementSibling.classList.contains('w6-tablehint') ? w.nextElementSibling : null;
      if (!hint) {
        hint = document.createElement('p');
        hint.className = 'w6-tablehint';
        hint.textContent = '表格较宽 · 左右滑动查看 →';
        w.parentNode.insertBefore(hint, w.nextSibling);
      }
      var over = w.scrollWidth > w.clientWidth + 2;
      hint.hidden = !over;
    });
  }
  window.addEventListener('resize', function () {
    if (document.body.classList.contains('is-detail')) fitTableHints();
  });

  function showDetail(r, fromDetail) {
    var out = buildDetail(r);
    if (!out) { location.replace('#/' + current.role); return; }
    var isProj = r.page === r.key && isProjectKey(r.page);
    var flip = flipPending;
    flipPending = null;
    var willFlip = isProj && !!flip && flip.key === r.page && !reduceMotion;
    var html = isProj ? detailShell(r.page, out.html) : out.html;
    /* 详情 → 下一件：沿用来源记录，把缩回目标换成新的这一件；直达 / 非画廊入口不参与 FLIP */
    if (isProj && fromDetail && detailOrigin) {
      detailOrigin.key = r.page;
      galState.key = r.page;
    } else if (!willFlip) {
      detailOrigin = null;
    }
    /* 第 5 轮：先卸掉上一个详情页的交互模块（长图墙的漂移循环、监听、阅读层） */
    pauseStageMedia();
    if (window.R5) { try { window.R5.unmount(); } catch (eR5a) { /* 忽略 */ } }
    BlueStudio.stop(); disposeOrbit(); stopGalRaf();
    stageEl.className = 'stage dv-in ' + out.theme;
    stageEl.innerHTML = html;
    var noteKey = isProj ? r.page : (r.id==='wechat' && r.sub==='workflow'?'typesetting':r.id);
    var footer = stageEl.querySelector(isProj ? '.dvx-end' : '.dp-foot');
    if (footer && Object.prototype.hasOwnProperty.call(window.projectNotes,noteKey)) {
      var notes=document.createElement('article');
      notes.className='project-review';
      notes.dataset.project=noteKey;
      notes.innerHTML='<header><h2>项目复盘</h2><a target="_blank" rel="noopener" href="assets/reviews/'+noteKey+'.pdf">查看原稿 PDF ↗</a></header>'+window.projectNotes[noteKey];
      footer.before(notes);
    }
    if (r.id === 'wechat' && r.sub !== 'workflow') BlueStudio.materials(stageEl);
    wrapDocTables();
    if (isProj) {
      /* 原详情里的「返回首页」统一改口为「返回作品」（原 .subnav 由样式隐藏，避免与新头图里的返回重复） */
      Array.prototype.forEach.call(stageEl.querySelectorAll('.wf-footer span'), function (s) {
        if (s.textContent.indexOf('返回首页') >= 0) s.textContent = s.textContent.replace('返回首页', '返回作品');
      });
    }
    detailEl.hidden = false;
    requestAnimationFrame(fitTableHints);
    closeMenu();
    if (typeof layoutWxMasonry === 'function' && document.getElementById('wxGrid')) layoutWxMasonry();
    if (window.R5) { try { window.R5.mount(stageEl); } catch (eR5b) { if (window.console) console.error(eR5b); } }
    if (r.id === 'wechat') {
      var wxs = r.sub || '';
      var wxGo = function () {
        if (!window.R5) return;
        if (wxs === 'workflow') return;
        else if (wxs === 'wall' || wxWallPending) { if (window.R5.scrollWechatTo) window.R5.scrollWechatTo('wall'); }
        else if (wxs.indexOf('read/') === 0) {
          var rid = parseInt(wxs.slice(5), 10);
          if (!isNaN(rid) && window.R5.openWechatReader) window.R5.openWechatReader(rid);
        }
      };
      wxWallPending = false;
      requestAnimationFrame(function () { requestAnimationFrame(wxGo); });
    }
    if (window.PmGallery) { try { window.PmGallery.init(); } catch (ePm) { if (window.console) console.error(ePm); } }
    if (window.RdxToc) { try { window.RdxToc.init(); } catch (eToc) { if (window.console) console.error(eToc); } }

    if (willFlip) {
      runEnterFlip(flip);
    } else {
      removeFlipEls();
      document.body.classList.remove('is-flipping', 'is-flip-in', 'is-returning');
      stageEl.classList.remove('is-out');
      document.body.classList.add('is-detail');
      jumpTo(0);
    }
  }

  function showHome(role, fromDetail) {
    pauseStageMedia();
    if (window.R5) { try { window.R5.unmount(); } catch (eR5c) { /* 忽略 */ } }
    if (window.PmGallery) { try { window.PmGallery.reset(); } catch (ePm2) { /* 忽略 */ } }
    if (window.RdxToc) { try { window.RdxToc.reset(); } catch (eToc2) { /* 忽略 */ } }
    removeFlipEls();
    document.body.classList.remove('is-detail', 'is-flipping', 'is-flip-in', 'is-returning');
    stageEl.classList.remove('is-out');
    detailEl.hidden = true;
    detailEl.className = '';
    stageEl.className = 'stage';
    stageEl.innerHTML = '';
    state.role = role;
    flipBusy = false;
    if (!fromDetail) galState.key = 'guanmo'; /* 首次进入首页默认让观默居中 */
    renderHome(role,fromDetail);
    onScroll();
    jumpTo(fromDetail ? (savedY || 0) : 0);
    requestAnimationFrame(function () { jumpTo(fromDetail ? (savedY || 0) : 0); updateNarrative(); tlUpdate(); });
    if (fromDetail && lastTriggerHref) {
      var t = homeEl.querySelector('a[href="' + lastTriggerHref + '"]');
      if (t) { try { t.focus({ preventScroll: true }); } catch (e) { /* 旧浏览器忽略 */ } }
      if (t && t.matches('[data-home-ae],[data-home-eng]') && !homeScrollPending) {
        requestAnimationFrame(function () {
          if (!t.isConnected || current.view !== 'home') return;
          var box = t.getBoundingClientRect();
          if (box.bottom <= 64 || box.top >= window.innerHeight) t.scrollIntoView({ block: 'center', behavior: 'instant' });
        });
      }
      lastTriggerHref = '';
    }
  }

  function onRoute() {
    if (/^#\/(pm|ui|ip)$/.test(location.hash)) history.replaceState(null, '', '#/home');
    if (tlb.open) closeTlb();
    var r = parseRoute();
    if (r.page === 'home') {
      var role = r.role || DEFAULT_ROLE;
      var fromDetail = current.view === 'detail';
      if (fromDetail && flipBusy && document.body.classList.contains('is-flipping')) abortEnterFlip();
      if (fromDetail && detailOrigin && !reduceMotion && !flipBusy) {
        /* 从详情返回画廊：沿原路缩回到该作品（先恢复画廊位置再量终点） */
        current.view = 'home';
        current.detailKey = '';
        current.role = role;
        closeMenu();
        playReturnFlip(role);
        return;
      }
      detailOrigin = null;
      flipPending = null;
      var needRender = fromDetail || !homeEl.querySelector('#s01') || !!homeEl.querySelector('.boot-fallback') || role !== current.role;
      current.view = 'home';
      current.detailKey = '';
      current.role = role;
      if (needRender) showHome(role, fromDetail);
      else closeMenu();
      if (homeScrollPending) {
        var hsSec2 = homeScrollPending;
        homeScrollPending = '';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if ((hsSec2 === 'aeSection' || hsSec2 === 'engineSection') && current.view === 'home') {
              var head = homeEl.querySelector('#' + hsSec2 + ' h3');
              if (head) {
                jumpTo(head.getBoundingClientRect().top + window.scrollY - (navEl ? navEl.offsetHeight : 60) - 14);
                head.focus({ preventScroll: true });
                return;
              }
            }
            scrollToSection(hsSec2);
          });
        });
      }
      return;
    }
    if (current.view === 'home' && !document.body.classList.contains('is-detail')) {
      savedY = window.scrollY || window.pageYOffset || 0;
    }
    var wasDetail = current.view === 'detail';
    if (r.key === current.detailKey && wasDetail) return;
    if (flipBusy && document.body.classList.contains('is-returning')) return; /* 正在缩回时忽略中途的详情跳转 */
    current.view = 'detail';
    current.detailKey = r.key;
    current.role = current.role || DEFAULT_ROLE;
    showDetail(r, wasDetail);
  }

  /* ---------------------------------------------------------------- 启动 */
  if (!location.hash || location.hash === '#' || location.hash === '#/') {
    if (history.replaceState) history.replaceState(null, '', '#/' + DEFAULT_ROLE);
    else location.hash = '#/' + DEFAULT_ROLE;
  }
  window.addEventListener('hashchange', onRoute);
  window.addEventListener('scroll', function () { onScroll(); onNarrativeScroll(); tlUpdate(); }, { passive: true });
  window.addEventListener('resize', function () {
    /* 转场途中横竖屏 / 改窗口：立即收尾到终点，避免封面色块与目标错位 */
    if (flipEls && flipEls.commit) { flipEls.commit(); }
    onScroll(); initNarrative(); tlUpdate();
    if (gal && current.view === 'home' && galState.view === 'arc' && !gal.dragging && gal.root && gal.root.isConnected) {
      stopGalRaf(); galSpringTarget = null;
      gal.pos = gal.idx;
      gal.geom = galGeomFor(gal.stage.clientWidth || window.innerWidth);
      layoutGal();
    }
    if (introState && introState.el && !introState.dragging) layoutLanyard(introState);
  });
  window.addEventListener('load', function () { initNarrative(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { initNarrative(); });
  onRoute();
  initIntroGate();
  /* 首页或开场已就位：放出第一帧（此前由 html.is-booting 挡住无脚本备用文案的闪现） */
  window.__willaReady = true;
  document.documentElement.classList.remove('is-booting');
})();
