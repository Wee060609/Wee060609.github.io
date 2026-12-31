/* Dye advection on a low-resolution velocity field. The canvas only runs while ink is wet. */
window.HeroLight=(()=>{
  let clear, pulse;
  function destroy(){clear?.();clear=pulse=null;}
  function init(root){
    destroy();
    const hero=root.querySelector('.hero'), canvas=hero.querySelector('.hero__light');
    if(!canvas||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const ctx=canvas.getContext('2d'), ctrl=new AbortController(),options={passive:true,signal:ctrl.signal};
    if(!ctx)return;
    let w,h,u,v,color,U,V,C,pressure,div,frame=0,prev=0,until=0,point,visible=true,pending=[],demo=0;
    function resize(){
      w=canvas.width=Math.min(420,Math.ceil(hero.clientWidth/3.4));
      h=canvas.height=Math.min(370,Math.ceil(hero.clientHeight/3.4));
      const buf=()=>new Float32Array(w*h);
      u=buf();v=buf();color=buf();U=buf();V=buf();C=buf();pressure=buf();div=buf();
      point=null;pending=[];
    }
    resize();
    const ro=new ResizeObserver(resize);ro.observe(hero);
    const io=new IntersectionObserver(entries=>{
      visible=entries[0].isIntersecting;
      if(!visible){cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,w,h);color.fill(0);demo=0;point=null;}
    });io.observe(hero);
    function start(){until=performance.now()+2100;if(visible&&!frame)frame=requestAnimationFrame(tick);}
    function mark(x,y,t){
      if(!point||t-point.t>110)point={x,y,t};
      pending.push([point.x,point.y,x,y]);point={x,y,t};start();
    }
    hero.addEventListener('pointermove',e=>{
      const box=hero.getBoundingClientRect();
      mark((e.clientX-box.left)*w/box.width,(e.clientY-box.top)*h/box.height,performance.now());
      demo=0;
    },options);
    hero.addEventListener('pointerleave',()=>point=null,options);
    function inject(ax,ay,bx,by){
      let dx=bx-ax,dy=by-ay;
      const dist=Math.hypot(dx,dy),r=Math.min(20,6+dist*.49),count=Math.min(30,Math.ceil(dist/3)+1);
      for(let j=1;j<=count;j++){
        const px=ax+dx*j/count,py=ay+dy*j/count;
        for(let y=Math.max(1,Math.floor(py-r));y<=Math.min(h-2,py+r);y++)
          for(let x=Math.max(1,Math.floor(px-r));x<=Math.min(w-2,px+r);x++){
            let a=x-px,b=y-py,k=Math.exp(-4*(a*a+b*b)/(r*r)),i=x+y*w;
            color[i]=Math.min(1.8,color[i]+k*.84);
            const f=k*1.65/(1+dist*.18)/count;
            const swirl=Math.cos((px+py)*.165)*k*.39/count;
            u[i]-=swirl*b;v[i]+=swirl*a;
            u[i]+=(dx-b*.65)*f;v[i]+=(dy+a*.65)*f;
          }
      }
    }
    function tick(t){
      frame=0;
      if(!visible||!hero.isConnected||document.hidden)return;
      if(t-prev<15){frame=requestAnimationFrame(tick);return}
      const dt=Math.min(2,(t-prev)/16.67);prev=t;
      if(demo){
        let n=(t-demo)/1150;
        if(n>=1){demo=0;point=null}
        else {const angle=n*5.6;mark(w*(.085+n*.79),h*(.54-.225*Math.sin(angle+.1)-n*.19),t);}
      }
      for(const p of pending.splice(0))inject(...p);
      pressure.fill(0);
      for(let y=1;y<h-1;y++)for(let i=y*w+1;i<(y+1)*w-1;i++)
        div[i]=.5*(u[i+1]-u[i-1]+v[i+w]-v[i-w]);
      for(let n=0;n<5;n++)for(let y=1;y<h-1;y++)for(let i=y*w+1;i<(y+1)*w-1;i++)
        pressure[i]=.25*(pressure[i-1]+pressure[i+1]+pressure[i-w]+pressure[i+w]-div[i]);
      for(let y=1;y<h-1;y++)for(let i=y*w+1;i<(y+1)*w-1;i++){
        u[i]-=.5*(pressure[i+1]-pressure[i-1]);v[i]-=.5*(pressure[i+w]-pressure[i-w]);
      }
      const out=ctx.createImageData(w,h),pixels=out.data,loss=Math.pow(.961,dt),drag=Math.pow(.969,dt);
      for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
        let i=y*w+x,X=Math.max(0,Math.min(w-1.01,x-u[i]*dt)),Y=Math.max(0,Math.min(h-1.01,y-v[i]*dt));
        let j=(X|0)+(Y|0)*w,a=X%1,b=Y%1,k=(1-a)*(1-b),l=a*(1-b),m=(1-a)*b,n=a*b;
        U[i]=(k*u[j]+l*u[j+1]+m*u[j+w]+n*u[j+w+1])*drag;
        V[i]=(k*v[j]+l*v[j+1]+m*v[j+w]+n*v[j+w+1])*drag;
        let d=C[i]=(k*color[j]+l*color[j+1]+m*color[j+w]+n*color[j+w+1])*loss;
        if(d>.004){pixels[4*i]=17;pixels[4*i+1]=176-120*Math.min(1,d);pixels[4*i+2]=255;pixels[4*i+3]=Math.min(212,247*Math.pow(d,.78));}
      }
      [u,U]=[U,u];[v,V]=[V,v];[color,C]=[C,color];
      ctx.putImageData(out,0,0);
      if(t<until){if(!frame)frame=requestAnimationFrame(tick)}else ctx.clearRect(0,0,w,h);
    }
    pulse=()=>{if(visible){demo=performance.now();point=null;start()}};
    const timer=setTimeout(()=>{if(!document.body.classList.contains('intro-lock')&&!point&&!frame)pulse?.()},520);
    clear=()=>{clearTimeout(timer);cancelAnimationFrame(frame);ctrl.abort();io.disconnect();ro.disconnect()};
  }
  return {init,destroy,pulseAtDot:()=>pulse?.()};
})();

