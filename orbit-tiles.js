/* Live lens passage. LensPush quintic travel & CircleOpen mask: gre, gl-transitions, MIT.
 * See licenses/gl-transitions-MIT.txt and research/门户-穿越.md. No second player or renderer. */
(()=>{
 'use strict';
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 // LensPush.glsl, original fifth-order position function: zero velocity and acceleration at both ends.
 const glide=p=>p*p*p*(p*(p*6-15)+10);
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 const ramp=(a,b,t)=>smooth((t-a)/(b-a));
 function box(cls,parent){const el=document.createElement('div');el.className=cls;parent.append(el);return el}
 function guard(work,signal,ms){return new Promise(resolve=>{
   let finished=false;const stop=()=>finish('aborted'),tm=setTimeout(()=>finish('timeout'),ms);
   function finish(s){if(finished)return;finished=true;clearTimeout(tm);signal.removeEventListener('abort',stop);resolve(s)}
   if(signal.aborted){stop();return}signal.addEventListener('abort',stop,{once:true});
   Promise.resolve().then(()=>{if(!signal.aborted)return work()}).then(()=>finish('ok'),()=>finish('failed'));
 })}
 function move(signal,ms,paint){return new Promise(resolve=>{
   let frame=0,done=false;const start=performance.now(),timer=setTimeout(finish,ms+250);
   function finish(){if(done)return;done=true;clearTimeout(timer);cancelAnimationFrame(frame);signal.removeEventListener('abort',finish);if(!signal.aborted)paint(1);resolve()}
   function tick(now){if(signal.aborted||now>=start+ms){finish();return}paint(clamp((now-start)/ms));frame=requestAnimationFrame(tick)}
   signal.addEventListener('abort',finish,{once:true});tick(start);
 })}
 // CircleOpen: m=smoothstep(-softness,0,dist-progress*(1+softness)).
 // Express the same edge field on composited DOM: pixel-space distance, six intervals through smoothstep.
 function iris(w,h,x,y,t){
   if(t<=0)return 'none';if(t>=1)return 'linear-gradient(transparent,transparent)';
   const far=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+3,soft=.30,edge=t*(1+soft);
   const stops=Array.from({length:7},(_,i)=>'rgb(0 0 0 / '+smooth(i/6).toFixed(3)+') '+((edge-soft+soft*i/6)*far).toFixed(1)+'px');
   return 'radial-gradient(circle at '+x.toFixed(1)+'px '+y.toFixed(1)+'px,'+stops.join(',')+')';
 }
 window.OrbitTiles=(host,{reduced=false}={})=>{
   const dialog=host.closest('dialog'),shell=dialog?.querySelector('.spaceShell');
   const still=()=>!!(typeof reduced==='function'?reduced():reduced)||matchMedia('(prefers-reduced-motion:reduce)').matches;
   let active=null;host.classList.add('orbit-host');
   function clear(){const old=active;active=null;old?.controller.abort();old?.restore?.();
     host.replaceChildren();host.hidden=true;host.removeAttribute('data-orbit-phase');host.style.removeProperty('--portal-ink');host.style.removeProperty('mask-image');
     if(dialog)delete dialog.dataset.passage;if(shell){shell.style.removeProperty('mask-image');shell.style.removeProperty('--flight')}
   }
   function begin(mode,color,origin,surface){clear();const controller=new AbortController(),job={controller,signal:controller.signal};active=job;
     host.hidden=false;host.dataset.orbitPhase=mode==='in'?'gather':'return';if(dialog)dialog.dataset.passage=mode;
     if(color&&CSS.supports('color',color))host.style.setProperty('--portal-ink',color);
     const outer=box('portalViewport',host),crop=box('portalCrop',outer),bed=box('portalLensBed',crop),engraving=box('portalRails',outer);
     for(let n=0;n<3;n++)box('portalRail',engraving);
     if(mode==='back'&&surface?.isConnected)origin=surface.getBoundingClientRect();
     const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight,f={w,h,x:clamp((origin?.left??origin?.x??w/2)+(origin?.width||0)/2,0,w)/w,y:clamp((origin?.top??origin?.y??h*.48)+(origin?.height||0)/2,0,h)/h,d:Math.max(24,Math.min(origin?.width||128,origin?.height||128))};
     function position(z,capture){
       const W=host.clientWidth||w,H=host.clientHeight||h,X=mix(f.x*W,W*.5,z),Y=mix(f.y*H,H*.5,z);
       // A round opening remains round until its rim has physically passed all four screen corners.
       const d=f.d*(1.09*Math.hypot(W,H)/f.d)**z, pad=.3*z;
       Object.assign(crop.style,{left:(X-d/2)+'px',top:(Y-d/2)+'px',width:d+'px',height:d+'px',borderRadius:'50%'});
       bed.style.setProperty('--portal-d',(capture?0:d*(1+.09*z))+'px');
       if(capture){const scale=Math.max(Math.min(1,(d+pad)/W),Math.min(1,(d+pad)/H));crop.style.setProperty('--print-w',(W*scale)+'px');crop.style.setProperty('--print-h',(H*scale)+'px')}
       const scaleD=f.d*(1.60*Math.hypot(W,H)/f.d)**z;
       engraving.style.cssText='left:'+X+'px;top:'+Y+'px;width:'+scaleD+'px;height:'+scaleD+'px;opacity:'+(Math.sin(Math.PI*z)**.8*.80).toFixed(3);
       return {W,H,X,Y};
     }
     Object.assign(job,{outer,crop,bed,f,position});return job
   }
   function borrow(job,surface){
     if(!surface?.parentElement)return false;
     const parent=surface.parentElement,next=surface.nextSibling;
     const marker=document.createComment('occupied lens');parent.insertBefore(marker,surface);
     job.bed.append(surface);
     job.restore=()=>{if(surface.parentNode===job.bed){if(marker.parentNode)marker.replaceWith(surface);else if(parent.isConnected)parent.insertBefore(surface,next?.parentNode===parent?next:null)}marker.remove()};
     return true
   }
   async function play({origin,surface,color,enter=()=>{},ready=()=>{}}={}){
     const j=begin('in',color,origin),s=j.signal;let entered=false;
     const commit=async()=>{const state=await guard(()=>{entered=true;return enter()},s,5000);return state==='ok'?guard(ready,s,8800):state};
     try{
       if(still()){host.hidden=true;const st=await commit();return {status:st==='ok'?'skipped':st,entered}}
       const hasSurface=borrow(j,surface||shell?.querySelector('.fm-node[data-focus=true] .world-lens, .fm-node[data-focus=true] .fm-orb'));j.crop.dataset.live=String(hasSurface);
       await move(s,860,t=>{const z=glide(t);j.position(z,false);shell?.style.setProperty('--flight',t.toFixed(4))});
       if(s.aborted)return {status:'aborted',entered};host.dataset.orbitPhase='cover';
       const state=await commit();if(s.aborted)return {status:'aborted',entered};
       host.dataset.orbitPhase='reveal';
       await move(s,590,t=>{const {W,H,X,Y}=j.position(1,false);host.style.maskImage=iris(W,H,X,Y,t);j.bed.style.scale=(1+.075*t).toFixed(4)});
       return {status:s.aborted?'aborted':state==='ok'?'finished':state,entered}
     }finally{if(active===j)clear()}
   }
   async function back({origin,surface,scene,ready,color}={}){
     const j=begin('back',color,origin,surface),s=j.signal;
     try{
       if(still())return {status:'skipped'};
       let frame=null,progress=0,acquiredAt=0;
       // Read only a snapshot produced by the renderer at its own frame end. Never read its WebGL default buffer here.
       const arrived=guard(async()=>{const shot=await (typeof scene==='function'?scene():scene);if(s.aborted||progress>.6||!(shot instanceof HTMLCanvasElement)||!shot.width||!shot.height)return;
         frame=shot;acquiredAt=performance.now();shot.classList.add('portalScenePrint');j.crop.prepend(shot);j.crop.dataset.capture='true';},s,240);
       j.outer.classList.add('portalReturning');
       await move(s,950,t=>{progress=t;const z=1-glide(t),{W,H,X,Y}=j.position(z,true);
         if(shell)shell.style.setProperty('--flight',(1-t).toFixed(4));
         const paintMix=frame?ramp(0,90,performance.now()-acquiredAt):0;
         if(frame){frame.style.opacity=(paintMix*(1-ramp(.69,1,t))).toFixed(3)}
         // As the current real scene shrinks into the centered lens, peripheral anchors and captions return in reverse beats.
         if(shell){const aperture=(1-ramp(.08,.92,t))*(1-paintMix);shell.style.maskImage=iris(W,H,X,Y,aperture)}
       });
       if(s.aborted)return {status:'aborted'};await arrived;
       if(typeof ready==='function')await guard(ready,s,650);
       return {status:s.aborted?'aborted':'finished',source:frame?'renderer-frame':'live-aperture'};
     }finally{if(active===j)clear()}
   }
   clear();return {play,back,clear}
 };
})();
