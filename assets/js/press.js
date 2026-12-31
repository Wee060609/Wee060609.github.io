/* The campus archive and the later AI experiment have separate entry points.
   Only the small selection below uses detail crops. Reader and wall use whole originals. */
(function () {
  'use strict';
  const base = '#/detail/ai/wechat';
  const features = [
    [27, '新年海报', '我参与设计了 2026 年新年海报和专属日历，把熟悉的校园风景排进了十二个月。', 0, 'assets/newyear/poster-2026.jpg'],
    [26, '月度总结', '我负责《潍院2025：十二个月的奋进刻度》十二个月的海报设计。从一月到十二月，每个月都有一张自己的扉页。', 0, 'assets/newyear/summary-2025.jpg'],
    ['rp', '红包封面', '我为学校设计了六款红包封面，把校门、亭台、图书馆和马年祝福画进微信红包。', 0, 'assets/newyear/packet-1.jpg'],
    [17, '健步行的镜头', '这次健步行，我负责推文里的视频。比起单张照片，我更想留下大家一起走起来的样子。', .235],
    [10, '写给考研的同学', '我为这篇考研推文拍了照片。备考的日子，就藏在这一张张校园日常里。', .235],
    [23, '毕业生的故事', '这次我负责编辑。把采访文字、照片和人物介绍编在一起，讲一位学姐的求学经历。', 1.39],
    [15, '新年第一声问候', '这是我参与编辑的春节推文。祝福、年俗和插画，沿着手机屏幕一路展开。', .235]
  ];
  const extras = {
    rp: {
      title: '小年到，福将至|潍院专属红包来咯！', account: '潍坊学院', date: '2026-02-10',
      url: 'https://mp.weixin.qq.com/s?__biz=MzIxMTIzMjg3Nw==&mid=2652090765&idx=1&sn=b015ebf48c3836867a9b21e6d07a504a&chksm=8d3a67952723108b51fc1457770598982618ffa0151fb27868a93da7ddac51c6d79d992a358a&mpshare=1&scene=24&srcid=0218IidfTxVheUBCLkOd6Lbk&sharer_shareinfo=597820982141db75cf911c918cb92e4d&sharer_shareinfo_first=597820982141db75cf911c918cb92e4d#rd'
    }
  };
  const drafts = [
    ['当“我只是想……”被算法接管', '随笔', 'PeRNbZ2q1oSR6dxasEecjGXXnzh', 'Bi0wb1VS7ojrTNxyySkcYbAjnVf'],
    ['芒格拆解的 7 种人性偏误（上篇）', '读书笔记', 'PgR7bl2A4odVbAxhBtAcx8Kanq3', 'NtjKbD0cQoaestxfU7YcPwGSnBc'],
    ['“我买不起”与“我如何才能买得起”', '阅读随记', 'WEjLbRW1coXF24xC9OncN5qOnLb', 'Na1zbc7RToEsVix4RepcFU1anPd'],
    ['被朋友骂“狼心狗肺”那天，我妈教我把腰杆挺直', '随笔', 'WaaQbk2VsoCeHox98IXc6qXenfh', 'Hdo5bTXF4o7Y3sxrmlMcwdqBnVe']
  ];
  const wf = key => 'assets/wf/' + key + '.jpg';
  const items = () => window.WX_WALL.items;
  const safe = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const byId = n => typeof n === 'number' ? items().find(it => it.id === n) : extras[n];
  const pad = n => String(n).padStart(2, '0');
  const mark = '<svg class="press-mark" viewBox="0 0 175 20" aria-hidden="true" preserveAspectRatio="none"><path d="M5 15 Q79 0 169 10 M46 16 Q100 6 147 13" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="5"/></svg>';
  const sparks = '<svg class="press-sparks" viewBox="0 0 80 72" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5.6" stroke-linecap="round"><path d="m9 38 7-29M27 45 51 16M40 61l31-9"/></svg>';
  function page(role, workflow) {
    const back = '<a class="dnav__back" href="#/' + role + '"><i aria-hidden="true">←</i> 返回首页</a>';
    return '<div class="dnav"><div class="dnav__in">'+back+'</div></div>'+
      (workflow ? workflowPage() : archivePage()) +
      '<div class="dp-foot">' + back + '</div>';
  }
    function archivePage() {
    return `    <section id="wxWall"  class="press-archive" aria-label="校园推文档案">
      <div id="wxWallApp" data-wx-root class="wxw"></div>
    </section>
    <section class="press-hero" aria-labelledby="pressTitle">
      <div class="press-lead">
        <p class="press-imprint">潍大传媒 · 潍坊学院　<time>2024.10 — 2026.02</time></p>
        <h1 id="pressTitle">精选<span>推文${mark}</span></h1>
        <p class="press-lede">从操场上的健步行，到新年的第一张海报。<br>我在宣传部写稿、拍照，也做编辑。</p>
      </div>
      <div class="press-deck" role="group" aria-label="精选推文，左右滑动翻看">
        ${features.map(([id,label,desc,y,cover]) => {
          const item=byId(id);
          return `<button type="button" data-sheet="${id}" class="press-sheet" aria-label="${label}">
              ${cover
                ? `<span class="press-print press-print--cover"><img draggable="false" src="${cover}" alt=""></span>`
                : `<span class="press-print" style="--trim:${-y*100}%"><img width="${item.prevW}" height="${item.prevH}" draggable="false" src="${item.prev}" alt=""></span>`}
              <span class="press-credit"><b>${safe(item.account)}</b><time>${item.date.replaceAll('-','.')}</time></span>
            </button>`;
        }).join('')}
        ${sparks}
      </div>
      <div class="press-feature">
        <div class="press-choice"><span class="press-count"></span>
          <button type="button" data-turn="-1" aria-label="上一张精选">←</button>
          <button type="button" data-turn="1" aria-label="下一张精选">→</button>
        </div>
        <div class="press-story" aria-live="polite" aria-atomic="true">
          <button type="button" class="press-open"></button>
          <p></p>
        </div>
      </div>
    </section>
    <div class="press-materials"></div>
`;
  }
  function mount(host, open) {
    const hero=host.closest('.theme-press').querySelector('.press-hero');
    const deck=hero.querySelector('.press-deck');
    const sheets=Array.from(hero.querySelectorAll('.press-sheet'));
    let index=0, drag=null, ignoreUntil=0;
    const story=hero.querySelector('.press-story');
    const opener=story.querySelector('.press-open');
    function select(n) {
      index=(n+sheets.length)%sheets.length;
      const [id,label,desc]=features[index];
      const item=byId(id);
      sheets.forEach((sheet,i)=>{
        const offset=(i-index+sheets.length)%sheets.length;
        const pos=offset>sheets.length/2 ? offset-sheets.length : offset;
        sheet.dataset.pos=pos;
        sheet.tabIndex=pos===0?0:-1;
        sheet.setAttribute('aria-hidden', Math.abs(pos)>1?'true':'false');
        sheet.setAttribute('aria-label', (pos===0?'阅读全文，':'切换到')+features[i][1]);
      });
      hero.querySelector('.press-count').innerHTML='精选　<b>'+pad(index+1)+'</b> / '+pad(features.length);
      opener.innerHTML=safe(label)+' <i aria-hidden="true">↗</i>';
      opener.setAttribute('aria-label','阅读'+item.title);
      story.querySelector('p').textContent=desc;
      if (story.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        story.animate([{opacity:.35,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:265,easing:'ease-out'});
    }
    select(0);
    hero.addEventListener('click',e=>{
      const trigger=e.target.closest('button');
      if(!trigger || (e.detail && performance.now()<ignoreUntil))return;
      if(trigger.dataset.turn) select(index+Number(trigger.dataset.turn));
      else if(trigger.dataset.sheet && Number(trigger.dataset.pos)) select(sheets.indexOf(trigger));
      else if(index<3) BlueStudio.openMaterial([1,0,2][index],trigger);
      else { const fid=features[index][0]; if(typeof fid==='string') window.open(byId(fid).url,'_blank','noopener'); else open(fid, trigger); }
    });
    hero.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      select(index+(e.key==='ArrowLeft'?-1:1));
      if(deck.contains(e.target))sheets[index].focus({preventScroll:true});
    });
    deck.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary)return;
      drag={x:e.clientX,y:e.clientY,id:e.pointerId};
    });
    deck.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const x=e.clientX-drag.x,y=e.clientY-drag.y;
      if(!drag.on&&Math.abs(y)>8&&Math.abs(y)>Math.abs(x)){drag=null;return;}
      if(Math.abs(x)>7 && !drag.on){drag.on=true;deck.setPointerCapture(drag.id);deck.classList.add('held');}
      if(drag.on)deck.style.setProperty('--slide',Math.max(-75,Math.min(75,x*.6))+'px');
    });
    function release(e){
      if(!drag || drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      deck.classList.remove('held');deck.style.removeProperty('--slide');
      if(drag.on){ignoreUntil=performance.now()+260;if(e.type==='pointerup'&&Math.abs(dx)>35)select(index+(dx<0?1:-1));}
      drag=null;
    }
    ['pointerup','pointercancel','lostpointercapture'].forEach(k=>deck.addEventListener(k,release));
    deck.addEventListener('pointerleave',()=>{if(drag&&!drag.on)drag=null;});
  }
  function workflowPage() {
    return `<article class="press-process" id="wxWorkflow">
      <header class="press-process-top">
        <div><p class="press-imprint">个人实践　/　AI 辅助排版</p>
          <h1>从素材到<span>草稿箱${mark}</span></h1>
          <p class="press-lede">做校园公众号时，我常在图文编辑器里反复调格式。后来做自己的阅读笔记，我把整理素材、插图和排版交给 AI，自己把关选题、事实和最后一遍校对。</p>
          <a class="press-link" href="${base}">回看校园推文 ↗</a>
        </div>
        <button type="button" data-proof="0" class="press-leaf">
          <img src="${wf(drafts[0][2])}" alt="当「我只是想……」被算法接管，文章封面">
          <span>当“我只是想……”被算法接管 <i>看草稿 ↗</i></span>
        </button>
      </header>
      <section class="press-method" id="wxFlow">
        <h2>一篇随笔怎么成稿？</h2>
        <div class="press-steps">
        <div><small>01　整理</small><h3>先留下自己的话</h3><p>我把录音、随手写的句子和图片放在一起。录音转写后，对照原话校正，再核对文章里提到的人、事和数据。</p></div>
        <div><small>02　编排</small><h3>把长文拆成能读完的段落</h3><p>我先理顺叙述顺序，再让工具统一标题和段落样式。封面与正文插图分开处理，避免首图在文章里重复出现。</p></div>
        <div><small>03　校对</small><h3>最后一遍，自己读</h3><p>先存草稿，在手机上检查断行、图片和链接。确认标题、封面和正文都没有错位，再决定是否发布。</p></div>
        </div>
        <details id="wxSkills"><summary>展开工具与步骤</summary>
          <p>收集素材 → 录音转写与查证 → 整理初稿 → 正文插图 → 制作封面 → 压缩与检查 → 存入草稿箱</p>
          <dl><dt>结构</dt><dd>baoyu-format-markdown 整理段落与标题。</dd>
          <dt>图像</dt><dd>baoyu-article-illustrator、baoyu-cover-image 分别生成插图与封面，baoyu-compress-image 压缩过大的图片。</dd>
          <dt>图文</dt><dd>长文保留完整排版，短内容用 baoyu-xhs-images 生成系列图片。最后用 baoyu-post-to-wechat 存入草稿箱。</dd></dl>
        </details>
      </section>
      <section class="press-proofs"><h2>更多排版样稿</h2><div>
        ${drafts.slice(1).map(([t,k,c],i)=>`<button type="button" class="press-leaf" data-proof="${i+1}"><img loading="lazy" src="${wf(c)}" alt=""><small>${k}</small><span>${safe(t)}<i>↗</i></span></button>`).join('')}
      </div></section>
      <dialog class="press-proof" aria-label="样稿预览"><form method="dialog"><span></span><button aria-label="关闭样稿">关闭 ×</button></form><img alt=""></dialog>
    </article>`;
  }
  function mountWorkflow(root) {
    const dlg=root.querySelector('.press-proof'), img=dlg.querySelector('img');
    root.addEventListener('click',e=>{
      const btn=e.target.closest('[data-proof]');
      if(btn){
        const d=drafts[+btn.dataset.proof];
        img.src=wf(d[3]);img.alt=d[0]+'，排版预览';
        dlg.querySelector('span').textContent=d[0];
        dlg.showModal();dlg.scrollTop=0;
      }else if(e.target===dlg)dlg.close();
    });
  }
  window.WillaPress={page,mount,mountWorkflow};
})();
