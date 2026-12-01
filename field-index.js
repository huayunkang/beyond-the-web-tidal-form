/* One running world; moving the observation point never loads a scene. */
window.FieldIndex=({acts,dialog,buttons,current,enter,reduced,captureFrame})=>{
 const $=id=>document.getElementById(id), key=$('indexKey'),home=$('indexHome'),stage=$('spaceStage'),shell=dialog.querySelector('.spaceShell'),tools=$('instruments'),go=$('enterAct');
 const story=BeyondNarrative,{step}=story;
 const colors=['#d1b78f','#df8468','#cf92aa','#8fb9c7','#dec7a8','#9badca'];
 let phase='closed',choice=story.order[0],peek=null,map=null,returnToken=0,returning=false;
 const state=s=>{phase=s;dialog.dataset.state=s};
 const transit=OrbitTiles($('entryTiles'),{reduced});
 const gate=OrbitGate({key,dialog,surface:shell,reduced,onClosed:()=>{if(phase==='closing')finish()}});
 function keyState(on){key.setAttribute('aria-expanded',String(on));key.setAttribute('aria-label',on?'关闭展谱':'打开展谱');const t=key.querySelector('.gateText');if(t)t.textContent=on?'关闭':'展谱'}
 function label(){const i=peek??choice,[cn,en]=acts[i],round=window.BeyondApp?.snapshot()?.memory.round||1;
  const before=i===story.order[0]?(round===1?'起点':'前轮回响'):acts[step(i,-1)][0];
  $('mapRoute').textContent=before+' → '+cn+' → '+(i===5?'新一轮':acts[step(i,1)][0]);
  $('mapTrace').textContent=[2,4,5].includes(i)?'虚线 V → III · 下一轮的种子':'镜内为实录预览';
  $('mapTrace').dataset.trace=String([2,4,5].includes(i));
  $('lensNo').textContent=story.roman(i);$('spaceCN').textContent=cn;$('spaceEN').textContent=en;$('spacePhrase').textContent=story.line(i);$('fieldNo').textContent='FIELD '+story.roman(choice)+' / VI';shell.dataset.peek=String(peek!==null&&peek!==choice);go.setAttribute('aria-label','进入'+acts[choice][0]+'实验');$('enterLabel').textContent=peek!==null&&peek!==choice?'点按节点聚焦':'进入实验'}
 function stopReturn(){if(!returning)return;returning=false;++returnToken;transit.clear();map?.holdPortal(false)}
 function shiftLabel(){if(reduced())return;
  for(const el of [$('spaceEN'),$('spacePhrase')]){el.getAnimations().forEach(a=>a.cancel());el.animate?.([{opacity:.45,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.22,.72,.28,1)'})}}
 function commitFocus(i){if(returning)stopReturn();const changed=i!==choice;choice=i;peek=null;dialog.dataset.preview=i;dialog.style.setProperty('--hueInk',colors[i]);label();if(changed)shiftLabel();$('spaceStatus').textContent='已聚焦 '+story.roman(i)+'，'+acts[i][0]+'。'+story.line(i)}
 function preview(i){if(phase!=='open')return;peek=(i===choice?null:i);label()}
 function select(i){if(phase==='open'){stopReturn();map?.select(i)}}
 function open(){if(phase==='entering'||phase==='open')return;const fresh=phase==='closed';const snap=fresh&&!reduced()?captureFrame():null;state('open');if(fresh){dialog.append(key);dialog.showModal();tools.open=false;if(!$('meter').hidden)$('observe').click();key.focus({preventScroll:true})}
  keyState(true);gate.set(true);if(fresh){const initial=current();map=FieldMap(stage,{acts,reduced,onSelect:commitFocus,onPeek:preview,onEnter:enterFocus});map.select(initial,true);commitFocus(initial);buttons.splice(0,buttons.length,...stage.querySelectorAll('button[data-act]'));buttons.forEach(b=>b.setAttribute('aria-current',String(+b.dataset.act===initial)));
   if(!reduced()){const id=++returnToken;returning=true;map.holdPortal(true);
    transit.back({origin:map.activeRect(),surface:map.portalSurface(),scene:snap,color:colors[choice]}).catch(()=>{}).finally(()=>{if(id===returnToken&&returning){returning=false;gate.set(true,true);map?.holdPortal(false)}})}
  }else map?.suspend(false)}
 function close(){if(phase!=='open')return;stopReturn();state('closing');tools.open=false;keyState(false);map?.suspend(true);gate.set(false)}
 function toggle(){if(phase==='open')close();else if(phase!=='entering')open()}
 function finish(){stopReturn();transit.clear();map?.holdPortal(false);map?.destroy();map=null;buttons.length=0;tools.open=false;state('closed');if(dialog.open)dialog.close();home.append(key);keyState(false);key.focus({preventScroll:true})}
 function ready(i){return new Promise(resolve=>{const end=performance.now()+8500;function sample(){const s=window.BeyondApp?.snapshot();if((s?.act===i&&s.transition===null&&s.ready)||performance.now()>end)resolve();else setTimeout(sample,35)}sample()})}
 async function enterFocus(){if(phase!=='open')return;stopReturn();const i=choice,origin=map.activeRect(),surface=map.portalSurface();map.holdPortal(true);state('entering');tools.open=false;map.suspend(true);let committed=false,loading;
  const commit=()=>{if(committed)return;committed=true;dialog.dataset.cover='true';gate.set(false,true);enter(i)};
  const loaded=()=>loading??=ready(i);
  try{await transit.play({origin,surface,color:colors[i],enter:commit,ready:loaded})}catch(err){console.warn('穿越动效不可用，直接进入实验',err)}finally{commit();await loaded();delete dialog.dataset.cover;finish()}}
 go.onclick=enterFocus;key.onclick=toggle;dialog.addEventListener('cancel',e=>{e.preventDefault();if(tools.open){tools.open=false;tools.querySelector('summary').focus()}else if(phase!=='entering')toggle()});
 dialog.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||phase==='entering')return;
 if(e.key==='Tab'){const able=[...dialog.querySelectorAll('summary,button,a[href],[tabindex="0"]')].filter(el=>el.tabIndex>=0&&getComputedStyle(el).visibility==='visible'&&el.getClientRects().length&&(!tools.contains(el)||tools.open||el.tagName==='SUMMARY'));if(able.length&&((e.shiftKey&&document.activeElement===able[0])||(!e.shiftKey&&document.activeElement===able.at(-1)))){e.preventDefault();(e.shiftKey?able.at(-1):able[0]).focus()}return}
 if(tools.open&&tools.contains(e.target))return;if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key)||/^[1-6]$/.test(e.key)){e.preventDefault();const i=/^[1-6]$/.test(e.key)?story.order[+e.key-1]:e.key==='Home'?story.order[0]:e.key==='End'?story.order.at(-1):step(choice,['ArrowRight','ArrowDown'].includes(e.key)?1:-1);select(i);return}
 if(e.target===stage&&(e.key==='Enter'||e.key===' ')){e.preventDefault();enterFocus()}});
 return {open,close,toggle,showMeter(on){$('liveName').textContent='正在运行：'+acts[current()][0];if(on)tools.open=true},motionChanged(){if(phase==='open'){stopReturn();map.suspend(true);map.suspend(false)}}}
};
