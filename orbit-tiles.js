/* Observatory passage — a radial engraving cut directly into the running scene.
 * Historical public API name retained. No image/poster, tile source, or GSAP dependency. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg', clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function element(name,attrs={}){const e=document.createElementNS(NS,name);for(const k in attrs)e.setAttribute(k,attrs[k]);return e}
  function guard(work,signal,limit){
    return new Promise(resolve=>{
      let done=false;
      const finish=s=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',stop);resolve(s)};
      const stop=()=>finish('aborted'),timer=setTimeout(()=>finish('timeout'),limit);
      signal.addEventListener('abort',stop,{once:true});
      if(signal.aborted){stop();return}
      Promise.resolve().then(work).then(()=>finish('ok'),()=>finish('failed'));
    })
  }
  function sweep(job,ms,paint){return new Promise(resolve=>{
    const start=performance.now(),signal=job.signal;let f=0;
    const end=()=>{cancelAnimationFrame(f);clearTimeout(timer);signal.removeEventListener('abort',end);if(!signal.aborted)paint(1);resolve()};
    const timer=setTimeout(end,ms+280);
    signal.addEventListener('abort',end,{once:true});
    function tick(now){if(signal.aborted||now>=start+ms){end();return}paint(clamp((now-start)/ms,0,1));f=requestAnimationFrame(tick)}
    tick(start);
  })}
  window.OrbitTiles=(host,{reduced=false}={})=>{
    let active=null;
    function clear(){active?.abort();active=null;host.hidden=true;host.replaceChildren();delete host.dataset.orbitPhase;host.style.removeProperty('--pulse-ink')}
    host.classList.add('orbit-host');clear();
    async function play({origin,enter=()=>{},ready=()=>{},color='#d8bdce'}={}){
      clear();const job=new AbortController(),signal=job.signal;active=job;let entered=false;
      async function commit(){
        if(signal.aborted)return 'aborted';
        const state=await guard(()=>{if(signal.aborted)return;entered=true;return enter()},signal,5000);
        return state==='ok'?guard(ready,signal,8800):state;
      }
      try{
        const less=(typeof reduced==='function'?reduced():reduced)||matchMedia('(prefers-reduced-motion: reduce)').matches;
        if(less){const status=await commit();return {status:status==='ok'?'skipped':status,entered}}
        host.hidden=false;host.dataset.orbitPhase='gather';
        if(CSS.supports('color',color))host.style.setProperty('--pulse-ink',color);
        const plate=element('svg',{'class':'pulsePlate','aria-hidden':'true',focusable:'false'}),dark=element('path',{'class':'pulseDark','fill-rule':'evenodd'}),
          marks=element('g',{'class':'pulseRings'}),rings=Array.from({length:4},(_,i)=>element('circle',{'class':'pulseR'+i,'vector-effect':'non-scaling-stroke'}));
        marks.append(...rings);plate.append(dark,marks);host.append(plate);
        const initial=host.getBoundingClientRect(),ow=origin?.width??0,oh=origin?.height??0;
        const normX=clamp(((origin?.left??origin?.x??initial.width*.5)+ow/2-initial.left)/Math.max(1,initial.width),0,1);
        const normY=clamp(((origin?.top??origin?.y??initial.height*.48)+oh/2-initial.top)/Math.max(1,initial.height),0,1);
        const r0=clamp(Math.min(ow,oh)*.48,18,160),disk=(x,y,r)=>'M '+(x-r)+' '+y+' a '+r+' '+r+' 0 1 0 '+(2*r)+' 0 a '+r+' '+r+' 0 1 0 '+(-2*r)+' 0 Z';
        function draw(open,t){
          const w=host.clientWidth||1,h=host.clientHeight||1,x=w*normX,y=h*normY;
          const end=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+3;
          const z=open?1-(1-t)**2.45:t*t*(3-2*t);
          const r=open?end*z:r0+(end-r0)*z;
          const area='M0 0 H'+w+' V'+h+' H0 Z';
          dark.setAttribute('d',open?area+(r>.01?' '+disk(x,y,r):''):disk(x,y,Math.max(.01,r)));
          dark.setAttribute('opacity',open?'1':Math.min(1,t*5).toFixed(3));
          rings.forEach((c,i)=>{
            const delay=[0,7,19,33][i],rr=open?r-delay*(.55+.95*t):r-delay*(.4+1.3*t);
            c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',Math.max(0,rr).toFixed(2));
            c.setAttribute('opacity',(Math.sin(Math.PI*t)**.55*[.95,.55,.50,.25][i]).toFixed(3));
          });
        }
        await sweep(job,480,t=>draw(false,t));
        if(signal.aborted)return {status:'aborted',entered};
        host.dataset.orbitPhase='cover';dark.setAttribute('d','M0 0H100000V100000H0Z');
        const result=await commit();if(signal.aborted)return {status:'aborted',entered};
        host.dataset.orbitPhase='reveal';await sweep(job,610,t=>draw(true,t));
        return {status:signal.aborted?'aborted':result==='ok'?'finished':result,entered};
      }finally{if(active===job)clear()}
    }
    return {play,clear};
  };
})();
