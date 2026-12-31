/* Home choreography and the shared campus design viewer. */
window.BlueStudio = (() => {
  let controller, observer, dialog, origin;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const list = () => CAMPUS.find(c => c.kind==='works').works;
  const packets=['校门','风筝与亭台','图书馆','新春纳福','校园雕塑','万事顺遂'];
  const materialHTML = works => '<div class="blue-works">'+works.map((w,i)=>
    '<div>'+(i===2?'<div class="packet-strip">'+packets.map((title,k)=>'<button type="button" data-material="2" data-packet="'+k+'"><span class="packet-face'+(k>=4?' from-phone':'')+'"><img src="assets/newyear/'+(k>=4?'packet-'+(k+1)+'-1.jpg':'preview-'+(k+1)+'.png')+'" alt="'+title+'红包封面" loading="lazy"></span></button>').join('')+'</div><b>红包封面 <small>6 款</small></b>':
      '<button type="button" data-material="'+i+'"><span class="blue-print"><img loading="lazy" src="'+w.img+'" alt="'+w.label+'"></span><b>'+w.label+' <small>'+['12 个月','2026'][i]+'</small></b></button>')+
    '<a href="'+w.url+'" rel="noopener noreferrer" target="_blank">公众号原文 ↗</a></div>').join('')+'</div>';
  function materials(root) {
    const el=root.querySelector('.press-materials');
    if(el)el.innerHTML='<h2>学校新年物料</h2>'+materialHTML(list());
  }
  function openMaterial(i,trigger) {
    origin=trigger;
    if(!dialog){
      dialog=document.createElement('dialog');
      dialog.className='art-view';
      dialog.setAttribute('aria-labelledby','artHeading');
      dialog.innerHTML='<header><strong id="artHeading"></strong><div class="month-nav"><button aria-label="上个月">←</button><output></output><button aria-label="下个月">→</button></div><a target="_blank" rel="noopener noreferrer">公众号原文 ↗</a><button class="art-close" aria-label="关闭预览">×</button></header><div class="art-scroll"><img></div>';
      document.body.append(dialog);
      dialog.querySelector('.art-close').onclick=()=>dialog.close();
      dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
      dialog.onclose=()=>origin?.focus({preventScroll:true});
    }
    const w=list()[i],nav=dialog.querySelector('.month-nav'),scroll=dialog.querySelector('.art-scroll'),img=scroll.querySelector('img');
    dialog.querySelector('strong').textContent=w.label;
    dialog.querySelector('a').href=w.url;
    dialog.dataset.type=i;
    nav.hidden=i===1;
    nav.firstElementChild.setAttribute('aria-label',i===2?'上一款':'上个月');
    nav.lastElementChild.setAttribute('aria-label',i===2?'下一款':'下个月');
    let month=0;
    let states=dialog.querySelector('.packet-states');
    if(!states){
      states=document.createElement('div');states.className='packet-states';
      scroll.before(states);
    }
    states.hidden=i!==2;
    function show(m){
      scroll.classList.remove('zoom');
      if(i===2){
        month=(m+packets.length)%packets.length;
        nav.querySelector('output').textContent=(month+1)+' / '+packets.length;
        const no=month+1;
        const options=no<=4 ? [['设计原图','packet-'+no+'.jpg'],['拆红包','preview-'+no+'.png']] :
          ['聊天气泡','拆红包','领取后'].map((name,j)=>[name,'packet-'+no+'-'+j+'.jpg']);
        states.replaceChildren();
        function pick(index){
          const opt=options[index];
          img.src='assets/newyear/'+opt[1];
          img.alt=packets[month]+' · '+opt[0];
          Array.from(states.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===index)));
          scroll.classList.remove('zoom');scroll.scrollTop=scroll.scrollLeft=0;
        }
        options.forEach(([name],index)=>{
          const b=document.createElement('button');b.type='button';b.textContent=name;
          b.onclick=()=>pick(index);states.append(b);
        });
        pick(no<=4?0:1);
        scroll.scrollTop=scroll.scrollLeft=0;return;
      }
      month=(m+12)%12;
      nav.querySelector('output').textContent=(month+1)+' 月';
      img.alt=w.title+(i===0?' · '+(month+1)+' 月':'');
      img.src=(i===0&&month)?'assets/newyear/month-'+(month+1)+'.jpg':w.img;
      scroll.scrollTop=0;scroll.scrollLeft=0;
    }
    nav.firstElementChild.onclick=()=>show(month-1);
    nav.lastElementChild.onclick=()=>show(month+1);
    dialog.onkeydown=e=>{
      if(i!==1&&e.key==='ArrowLeft')show(month-1);
      if(i!==1&&e.key==='ArrowRight')show(month+1);
      e.stopPropagation();
    };
    img.onclick=()=>scroll.classList.toggle('zoom');
    scroll.classList.remove('zoom');
    show(Number(trigger?.dataset.packet)||0);
    dialog.showModal();
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-material]');
    if(b)openMaterial(+b.dataset.material,b);
  });
  function stop(){
    observer?.disconnect();controller?.abort();window.HeroLight?.destroy();
    if(dialog?.open)dialog.close();
  }
  // Each card already has a live orbital transform. The independent scale is applied
  // around the common stage centre, so the orbit can keep moving throughout entry.
  function enterStage(stage,kind,signal){
    if (!stage || reduced.matches || !window.IntersectionObserver || !stage.animate) return;
    const fade=kind==='fade', ae=kind==='ae';
    const targets=fade?[stage]:[...stage.querySelectorAll(ae?'.engcard':'.gal-slide')];
    const threshold=fade ? .16 : .32;
    let pending=false, effects=[];
    function finish(){
      effects.forEach(effect=>effect.cancel());
      effects=[];
      for(const el of targets){
        el.style.removeProperty('opacity');
        el.style.removeProperty('scale');
      }
      pending=false;
    }
    function prepare(){
      finish();
      pending=true;
      for(const el of targets){
        el.style.opacity='0';
        if(!fade) el.style.scale='0.08';
      }
    }
    function reveal(){
      pending=false;
      const n=targets.length;
      const start=ae?0:Math.max(0,targets.findIndex(el=>el.classList.contains('is-active')));
      targets.forEach((el,i)=>{
        const offset=(i-start+n)%n;
        // Opposite AE clips leave together. Front project comes first, then its neighbours.
        const rank=ae?offset%(n/2):Math.min(offset,n-offset);
        const frames=fade ? [{opacity:0},{opacity:1}] : [
          {scale:'0.08',opacity:0,offset:0,easing:'cubic-bezier(.33,0,.4,1)'},
          {scale:'0.32',opacity:1,offset:.23,easing:'cubic-bezier(.16,.72,.22,1)'},
          {scale:'1.016',opacity:1,offset:.84,easing:'ease-in-out'},
          {scale:'1',opacity:1,offset:1}
        ];
        const effect=el.animate(frames,{
          duration:fade?840:ae?920:1040,
          delay:fade?0:(ae?115:155)+rank*(ae?80:95),
          easing:fade?'ease-out':'linear',fill:'backwards'
        });
        effects.push(effect);
        el.style.removeProperty('scale');
        el.style.removeProperty('opacity');
      });
    }
    const io=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const box=entry.boundingClientRect;
        if (!box.height || !box.width || reduced.matches) {finish();continue;}
        if (!entry.isIntersecting && box.top>=innerHeight-1) {
          if(!pending)prepare();
        } else if (box.bottom<=0){
          finish();
        } else if (pending && entry.isIntersecting && (entry.intersectionRatio>=threshold || entry.intersectionRect.height>=innerHeight*.3 || box.top<=innerHeight*.35)){
          reveal();
        }
      }
    },{threshold:[0,threshold,.7]});
    prepare();
    io.observe(stage);
    // Clicking, tabbing and dragging always take priority over the entrance animation.
    const host=stage.closest('.gal,.edir')||stage;
    host.addEventListener('pointerdown',finish,{signal});
    host.addEventListener('focusin',finish,{signal});
    reduced.addEventListener('change',finish,{signal});
    signal.addEventListener('abort',()=>{io.disconnect();finish()},{once:true});
  }
  function mount(root,returning){

    stop();
    controller=new AbortController();
    const signal=controller.signal;
    root.querySelectorAll('.campus-tools__icons').forEach(row=>{
      const track=document.createElement('div');track.className='tool-track';
      const items=document.createElement('div');items.className='tool-set';
      items.append(...row.childNodes);track.append(items);
      for(let i=0;i<3;i++){
        const copy=items.cloneNode(true);copy.setAttribute('aria-hidden','true');track.append(copy);
      }
      row.append(track);
    });
    root.querySelectorAll('.edir--ae,.edir--eng').forEach(group=>window.VideoExhibition(group,signal));
    if(reduced.matches)return;
    // Keep the returning case in place while its cover animates back to the gallery.
    for(const [selector,kind] of [['.gal__stage','projects'],['.film-orbit','ae'],['#engineSection','fade']]){
      const stage=root.querySelector(selector);
      if(!returning)enterStage(stage,kind,signal);
      else requestAnimationFrame(()=>{
        if(!signal.aborted && stage && stage.getBoundingClientRect().top>=innerHeight)enterStage(stage,kind,signal);
      });
    }
    const targets=root.querySelectorAll('#s04 .sec-head,#s06 .sec-head,.extcard,.study-col,#s07 .sec-head,.mtd-steps,.process-view:not([hidden]),.campus-tools>div,#s08 .sec-head,.tl-item,#s09 .wrap');
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries) {
        if(entry.isIntersecting || entry.boundingClientRect.top<0){
          entry.target.classList.add('blue-in');observer.unobserve(entry.target);
        }
      }
    },{rootMargin:'0px 0px -4% 0px'});
    targets.forEach(el=>{el.classList.add('blue-enter');observer.observe(el)});
  }
  return {mount,stop,materials,materialHTML,openMaterial};
})();
