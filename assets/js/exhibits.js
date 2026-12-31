/* Two continuous displays. R5 controls playback and unloads media on route changes. */
window.VideoExhibition = function(group,signal) {
  const ae=group.id==='aeSection';
  const screen=group.querySelector('.engcards--home');
  const originals=[...group.querySelectorAll('.engcard')];
  screen.className='engcards engcards--home '+(ae?'film-orbit':'film-panorama');
  screen.setAttribute('aria-label',ae?'八段 AE 动效':'九段 Unity 与 Unreal Engine 实验');
  screen.append(...originals);
  group.querySelector('#aeCards')?.remove();
  const head=group.querySelector('.enghead');
  head.querySelector('h3').textContent=ae?'AE 案例':'Unity / UE 案例';
  head.querySelector('.edir__meta').textContent=ae?'8 段动效练习':'9 段交互实验';
  const toggle=document.createElement('button');
  toggle.type='button';toggle.className='motion-control';
  head.append(toggle);
  if(ae) {
    // Start each home preview on a distinct frame. The full films still start at 0.
    const offsets=[32,5,3.7,3,5,4,1.7,2.5];
    originals.forEach((card,k)=>{
      const v=card.querySelector('video');
      v.addEventListener('loadedmetadata',()=>{if(v.duration>offsets[k])v.currentTime=offsets[k]},{once:true});
    });
  }
  // Each curved row has three primary films and three alternate excerpts from the other rows.
  const cards=originals.slice();
  if(!ae) {
    for(let k=0;k<9;k++) {
      const copy=originals[(k+4)%9].cloneNode(true);
      copy.tabIndex=-1;copy.setAttribute('aria-hidden','true');
      copy.removeAttribute('data-home-eng');
      copy.querySelector('video').addEventListener('loadedmetadata',function(){
        if(Number.isFinite(this.duration))this.currentTime=this.duration*(.31+.12*(k%3));
      },{once:true});
      screen.append(copy);cards.push(copy);
    }
  }
  cards.forEach(card=>{
    card.draggable=false;
    card.querySelector('video').muted=true;
    card.title=card.querySelector('b').textContent;
  });
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let paused=reduce.matches,visible=false,raf=0,last=0,phase=0,drag=null,block=0;
  let width=0,height=0,pitch=0,rx=0,ry=0;
  const tau=2*Math.PI;
  function layout(){
    width=screen.clientWidth;
    if(!width)return;
    const small=width<670;
    if(ae){
      rx=width*(small ? .34:.365);
      ry=width*(small ? .34:.225);
      height=ry*2+width*(small ? .255:.205);
      screen.style.setProperty('--panel',width*(small ? .256:.217)+'px');
    }else{
      pitch=width/(small?2.32:5.1);
      height=pitch*2.19;
      screen.style.setProperty('--panel',(pitch*.96)+'px');
      screen.style.perspective=(pitch*5.6)+'px';
    }
    screen.style.height=height+'px';paint();
  }
  function paint(){
    cards.forEach((card,k)=>{
      if(ae){
        const theta=phase*tau+k*tau/8-Math.PI/2;
        const x=rx*Math.cos(theta),y=ry*Math.sin(theta);
        card.style.transform='translate3d('+x+'px,'+y+'px,0)';
      }else{
        const row=Math.floor(k%9/3),col=k%3+(k>=9?3:0);
        const offset=col-1+phase*6;
        const d=((offset+3)%6+6)%6-3;
        // Project onto the inside of a cylinder. The outer columns curve towards the viewer.
        const angle=d*.228,r=pitch/.228;
        const z=r*(1-Math.cos(angle));
        const x=r*Math.sin(angle),y=(row-1)*pitch*.57;
        card.style.transform='translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+(-angle)+'rad)';
      }
    });
  }
  function animate(t){
    raf=0;
    if(!visible||document.hidden||signal.aborted||paused||drag)return;
    const delta=last?Math.min(80,t-last):0;last=t;
    if(!screen.querySelector(':focus-visible')){
      phase=(phase+delta/(ae?29000:-24500))%1;
      paint();
    }
    raf=requestAnimationFrame(animate);
  }
  function run(){
    cancelAnimationFrame(raf);last=0;
    toggle.textContent=paused?(ae?'继续旋转':'继续滚动'):(ae?'暂停旋转':'暂停滚动');
    toggle.setAttribute('aria-pressed',String(paused));
    if(!paused&&visible&&!document.hidden&&!signal.aborted)raf=requestAnimationFrame(animate);
  }
  toggle.addEventListener('click',()=>{paused=!paused;run()},{signal});
  screen.addEventListener('dragstart',e=>e.preventDefault(),{signal});
  screen.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    const b=screen.getBoundingClientRect();
    drag={x:e.clientX,y:e.clientY,cx:b.left+b.width/2,cy:b.top+b.height/2,p:phase,id:e.pointerId,active:false};
  },{signal});
  screen.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active&&Math.hypot(dx,dy)<8)return;
    if(!drag.active){drag.active=true;screen.setPointerCapture(e.pointerId)}
    phase=drag.p+(ae?(Math.atan2((e.clientY-drag.cy)/ry,(e.clientX-drag.cx)/rx)-Math.atan2((drag.y-drag.cy)/ry,(drag.x-drag.cx)/rx))/tau:dx/(pitch*6));
    paint();
  },{signal});
  function release(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(drag.active)block=performance.now()+350;
    drag=null;run();
  }
  window.addEventListener('pointerup',release,{signal});
  window.addEventListener('pointercancel',release,{signal});
  screen.addEventListener('click',e=>{
    if(performance.now()<block){e.stopPropagation();e.preventDefault()}
  },{capture:true,signal});
  screen.addEventListener('focusin',e=>{
    if(ae||!e.target.matches(':focus-visible'))return;
    const k=cards.indexOf(e.target);
    if(k>=0){phase=(1-k%3)/6;screen.scrollLeft=0;paint()}
  },{signal});
  const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;run()});
  io.observe(screen);
  const ro=new ResizeObserver(layout);ro.observe(screen);
  document.addEventListener('visibilitychange',run,{signal});
  signal.addEventListener('abort',()=>{io.disconnect();ro.disconnect();cancelAnimationFrame(raf)});
  layout();run();
};
