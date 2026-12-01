/* A projected spherical atlas. Coordinates are geographic marks in the exhibit, not scene thumbnails. */
window.FieldMap=function(stage,{acts,reduced=false,onSelect=()=>{},onPeek=()=>{},onEnter=()=>{}}={}){
 const story=BeyondNarrative,six=story.order.length,wrap=n=>(n%six+six)%six,rad=Math.PI/180,ns='http://www.w3.org/2000/svg';
 const still=()=>typeof reduced==='function'?reduced():!!reduced;
 const newEl=(tag,cls,parent)=>{const n=document.createElement(tag);n.className=cls;parent.append(n);return n};
 const svg=(tag,attrs,parent)=>{const n=document.createElementNS(ns,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);parent.append(n);return n};
 const map=newEl('div','fm-map',stage),background=svg('svg',{class:'fm-orbits','aria-hidden':'true',preserveAspectRatio:'none'},map);
 const anchor=stage.closest('#indexSheet')||stage, nodes=[], axes=[0,4,5,1,2,3], ctl=new AbortController();
 const cuts=[[-28,39,17],[-64,-18,37],[21,48,12],[-43,25,51],[50,-19,-33],[10,75,45]];
 // Nine differently tilted wire hoops, in actual 3D. Depth-split paths keep rear ink subordinate to front ink.
 function curves(i){let front='',back='';const orient=[-48,33,77,-15,59,-72,9,-30,21],incline=[56,-67,39,66,56,45,-56,-51,71],extent=[.99,.86,.94,.80,.91,.84,.83,.98,.72];
  for(let line=0;line<orient.length;line++){
   const az=(orient[line]+cuts[i][0]+9*Math.sin(line+i*1.7))*rad,tilt=(incline[line]+cuts[i][2]*.12)*rad;
   const radius=39.7*extent[line],lift=2.2*Math.sin(line*1.4+i*.7),u=Math.cos(az),v=Math.sin(az),ct=Math.cos(tilt),st=Math.sin(tilt),pts=[];
   for(let j=0;j<=68;j++){const t=2*Math.PI*j/68,x=radius*Math.cos(t),y=radius*Math.sin(t)*ct-lift*st,z=radius*Math.sin(t)*st+lift*ct;
    pts.push([x*u-y*v,y*u+x*v,z])}
   let prev=0;for(let j=1;j<pts.length;j++){const a=pts[j-1],b=pts[j],side=(a[2]+b[2])>=0?1:-1;
    const seg=(prev===side?'':'M'+a[0].toFixed(2)+' '+a[1].toFixed(2))+'L'+b[0].toFixed(2)+' '+b[1].toFixed(2);if(side===1)front+=seg;else back+=seg;prev=side}
  }return [back,front]}
 for(const i of story.order){
  const btn=newEl('button','fm-node',map);btn.type='button';btn.dataset.act=i;btn.dataset.focus='false';btn.setAttribute('aria-label','观察'+story.roman(i)+' '+acts[i][0]);btn.setAttribute('aria-pressed','false');
  const graphic=svg('svg',{class:'fm-orb',viewBox:'-54 -54 108 108','aria-hidden':'true'},btn);
  const defs=svg('defs',{},graphic);const gradient=svg('radialGradient',{id:'fm-ink-'+i,cx:'37%',cy:'34%',r:'69%'},defs);
  for(const [offset,cl] of [['0%','fm-tone1'],['72%','fm-tone2'],['100%','fm-tone3']])svg('stop',{offset,class:cl},gradient);
  svg('circle',{r:51,class:'fm-observer fm-far'},graphic);svg('circle',{r:47.5,class:'fm-observer fm-near'},graphic);
  svg('circle',{r:40.3,fill:'url(#fm-ink-'+i+')',class:'fm-core'},graphic);
  const [back,front]=curves(i);svg('path',{d:back,class:'fm-wire fm-back'},graphic);svg('path',{d:front,class:'fm-wire fm-front'},graphic);
  svg('circle',{r:40.4,class:'fm-skin'},graphic);svg('path',{class:'fm-sighting',d:'M-53 0h3M50 0h3M0-53v3M0 50v3'},graphic);
  const lab=newEl('span','fm-label',btn);newEl('span','fm-roman',lab).textContent=story.roman(i);newEl('span','fm-name',lab).textContent=acts[i][0];lab.setAttribute('aria-hidden','true');
  nodes[i]=btn; // The decoder still indexes assets by stable scene ID.
 }
 const lenses=WorldLenses(nodes,{reduced:still});let holding=false;
 let W=0,H=0,spots=[],display=[],selected=story.order[0],feedback=null,drag=null,suspended=false,dead=false,anim=0,transition=null;
 let hovered=null,focused=null,mutePeekUntil=0,lastPeek=null,wheelAccum=0,wheelStamp=0,wheelLock=0,suppressClick=0;
 const now=()=>performance.now(), getSlot=i=>axes.indexOf(wrap(story.rank(i)-story.rank(selected))), options={signal:ctl.signal};
 // At act III focus, satellite order is I, II, IV, V, VI.
 function goals(){return nodes.map((_,i)=>spots[getSlot(i)])}
 function tellPeek(){const pick=suspended||drag||now()<mutePeekUntil?null:(hovered??focused);const next=pick===selected?null:pick;if(next!==lastPeek){lastPeek=next;onPeek(next)}}
 function ui(){nodes.forEach((el,i)=>{const center=i===selected;el.dataset.focus=String(center);el.setAttribute('aria-pressed',String(center));el.setAttribute('aria-label',(center?'进入':'观察')+story.roman(i)+' '+acts[i][0]);el.style.zIndex=center?'2':'1'})}
 function place(i,p){const el=nodes[i];el.style.setProperty('--fm-x',p[0].toFixed(2)+'px');el.style.setProperty('--fm-y',p[1].toFixed(2)+'px');el.style.setProperty('--fm-size',p[2].toFixed(2)+'px')}
 // The thin second orbit carries form V back toward the seed plate III. Endpoints track the live layout.
 function traceFeedback(){
  if(!feedback||!display.length)return;
  const [x,y,r]=display[4],[u,v,z]=display[2],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
  if(d<1)return;const nx=-dy/d,ny=dx/d,bend=Math.min(W,H)*.095;
  const a=x+dx/d*r*.53,b=y+dy/d*r*.53,c=u-dx/d*z*.56,e=v-dy/d*z*.56;
  feedback.setAttribute('d',`M ${a} ${b} Q ${(a+c)/2+nx*bend} ${(b+e)/2+ny*bend} ${c} ${e}`);
  feedback.dataset.active=String(selected===4||selected===2||selected===5);
 }
 function paint(t){if(!transition)return;const k=Math.min(1,(t-transition.at)/transition.ms),v=k*k*(3-2*k),bend=Math.sin(v*Math.PI);
  display=transition.to.map((end,i)=>{const a=transition.from[i],dx=end[0]-a[0],dy=end[1]-a[1],curve=transition.sign*(i===selected?.19:.11);return[a[0]+dx*v-dy*curve*bend,a[1]+dy*v+dx*curve*bend,a[2]+(end[2]-a[2])*v]});display.forEach((p,i)=>place(i,p));traceFeedback();
  if(k>=1){transition=null;anim=0}}
 function tick(t){anim=0;if(dead||suspended)return;paint(t);if(transition)anim=requestAnimationFrame(tick)}
 function endMotion(){if(anim)cancelAnimationFrame(anim);anim=0;transition=null;if(spots.length){display=goals();display.forEach((p,i)=>place(i,p));traceFeedback()}}
 function select(index,instant=false){if(dead||holding||!Number.isFinite(+index)||!spots.length)return;const i=wrap(Math.round(index)),old=selected;
  if(transition)paint(now());selected=i;ui();lenses.select(i);
  if(i!==old){hovered=null;focused=null;mutePeekUntil=now()+(instant||still()?60:540);tellPeek();onSelect(i)}
  if(instant||still()||suspended||!display.length){endMotion();return}
  if(i===old)return;
  const diff=wrap(story.rank(i)-story.rank(old));transition={from:display.map(p=>p.slice()),to:goals(),at:now(),ms:500,sign:diff===3?1:diff<3?1:-1};
  if(!anim)anim=requestAnimationFrame(tick);
 }
 function resize(){if(dead)return;W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;
  const mobile=W/H<.86,short=H<500&&!mobile;
  const xy=mobile?[[.50,.45],[.135,.347],[.365,.23],[.793,.276],[.861,.555],[.145,.685]]:
   [[.50,.48],[.155,.32],[.318,.22],[.755,.265],[.825,.59],[.24,.72]];
  const d=mobile?Math.min(W*.42,H*.255):Math.min(W*.213,H*.366);
  const ratio=mobile?[1,.33,.36,.39,.39,.43]:[1,.413,.54,.51,.572,.46];
  spots=xy.map(([x,y],j)=>[x*W,y*H,d*ratio[j]]);
  anchor.style.setProperty('--focus-y',spots[0][1].toFixed(2)+'px');anchor.style.setProperty('--focus-r',(d/2).toFixed(2)+'px');anchor.style.setProperty('--focus-d',d.toFixed(2)+'px');
  background.setAttribute('viewBox','0 0 '+W+' '+H);background.replaceChildren();
  const c=spots[0],rx=mobile?W*.56:W*.468,ry=mobile?H*.315:H*.39;
  // A single tilted observational plane: all six elliptical orbits have the same focus and orientation.
  for(const [k,alpha] of [[.27,.19],[.41,.20],[.55,.22],[.70,.23],[.85,.24],[1,.26]]){
   svg('ellipse',{cx:c[0],cy:c[1],rx:rx*k,ry:ry*k,transform:'rotate(-17 '+c[0]+' '+c[1]+')',opacity:alpha},background);
  }
  const rot='rotate(-17 '+c[0]+' '+c[1]+')';
  svg('ellipse',{cx:c[0],cy:c[1],rx:rx*.85,ry:ry*.85,transform:rot,pathLength:120,class:'fm-drift'},background);
  const defs=svg('defs',{},background),tip=svg('marker',{id:'fm-return-tip',viewBox:'0 0 10 10',refX:8,refY:5,markerWidth:8,markerHeight:8,orient:'auto'},defs);
  svg('path',{d:'M1 1L8 5L1 9',fill:'none',stroke:'#dab7a7','stroke-width':1.5},tip);
  feedback=svg('path',{class:'fm-feedback','marker-end':'url(#fm-return-tip)'},background);
  map.dataset.narrow=String(mobile);map.dataset.short=String(short);endMotion();
 }
 function down(e){if(suspended||dead||drag||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,el:e.target.closest('.fm-node'),moved:false}}
 function move(e){if(!drag||e.pointerId!==drag.id)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(x,y)<9)return;
  if(!drag.moved){drag.moved=true;map.setPointerCapture?.(e.pointerId);map.classList.add('fm-held');tellPeek()}
  if(e.cancelable)e.preventDefault();
  const pull=Math.tanh(x/Math.max(72,W*.2));if(!still())background.style.transform='translate('+Math.round(pull*10)+'px, '+Math.round(pull*-3)+'px) rotate('+(.9*pull)+'deg)';
 }
 function up(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;map.classList.remove('fm-held');background.style.transform='';
  if(map.hasPointerCapture?.(e.pointerId))map.releasePointerCapture(e.pointerId);
  if(d.moved){suppressClick=now()+340;const x=e.clientX-d.x,y=e.clientY-d.y,v=Math.abs(x)>Math.abs(y)*.68?x:y;
   if(e.type!=='pointercancel'&&Math.abs(v)>=Math.min(75,Math.max(28,W*.087)))select(story.order[wrap(story.rank(selected)-Math.sign(v))]);}
  tellPeek()
 }
 function wheel(e){if(dead||suspended||drag||e.ctrlKey)return;e.preventDefault();let d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(e.deltaMode===1)d*=16;else if(e.deltaMode===2)d*=H;
  const t=now();if(t<wheelLock)return;if(t-wheelStamp>140||Math.sign(d)!==Math.sign(wheelAccum))wheelAccum=0;wheelStamp=t;wheelAccum+=d;
  if(Math.abs(wheelAccum)>30){select(story.order[wrap(story.rank(selected)+Math.sign(wheelAccum))]);wheelLock=t+350;wheelAccum=0}}
 nodes.forEach((el,i)=>{el.addEventListener('pointerenter',e=>{if(e.pointerType==='touch'||now()<mutePeekUntil)return;hovered=i;tellPeek()},options);
  el.addEventListener('pointerleave',()=>{if(hovered===i)hovered=null;tellPeek()},options);
  el.addEventListener('focus',()=>{if(now()<mutePeekUntil)return;focused=i;tellPeek()},options);
  el.addEventListener('blur',()=>{if(focused===i)focused=null;tellPeek()},options);
  el.addEventListener('click',e=>{if(suspended||dead||(e.detail!==0&&now()<suppressClick))return;
   if(i===selected)onEnter(i);else select(i)},options)});
 map.addEventListener('pointerdown',down,options);map.addEventListener('pointermove',move,options);map.addEventListener('pointerup',up,options);map.addEventListener('pointercancel',up,options);
 map.addEventListener('pointerleave',e=>{if(drag&&!drag.moved&&e.pointerType==='mouse')drag=null},options);
 map.addEventListener('wheel',wheel,{...options,passive:false});
 const ro=new ResizeObserver(resize);ro.observe(stage);ui();resize();lenses.select(selected);
 function suspend(on=true){if(dead)return;suspended=!!on;lenses.suspend(on);if(drag&&map.hasPointerCapture?.(drag.id))map.releasePointerCapture(drag.id);drag=null;hovered=focused=null;map.classList.remove('fm-held');background.style.transform='';tellPeek();endMotion()}
 return {index:()=>selected,select,resize,suspend,activeRect:()=>lenses.surface().getBoundingClientRect(),portalSurface:lenses.surface,holdPortal(on=true){holding=!!on;lenses.hold(on)},portalStats:lenses.stats,destroy(){if(dead)return;suspend(true);dead=true;ro.disconnect();ctl.abort();lenses.destroy();map.remove()}};
};