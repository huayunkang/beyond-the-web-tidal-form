/* One running world; moving the observation point never loads a scene. */
window.FieldIndex=({acts,dialog,buttons,current,enter,reduced})=>{
 const $=id=>document.getElementById(id), key=$('indexKey'),home=$('indexHome'),stage=$('spaceStage'),shell=dialog.querySelector('.spaceShell'),tools=$('instruments'),go=$('enterAct');
 const phrases=['一切复杂，始于简单的规则。','一次扰动，改写流向。','规则本身，孕育了形态。','换一个视角，世界随之不同。','规则定义可能，选择赋予意义。','边界之外，仍有回声。'];
 const colors=['#d2cbb1','#d2a3a3','#d7b7ce','#abbfcf','#c7b3a4','#b7add6'];
 let phase='closed',choice=0,peek=null,map=null;
 const state=s=>{phase=s;dialog.dataset.state=s};
 const transit=OrbitTiles($('entryTiles'),{reduced});
 const gate=OrbitGate({key,dialog,surface:shell,reduced,onClosed:()=>{if(phase==='closing')finish()}});
 function keyState(on){key.setAttribute('aria-expanded',String(on));key.setAttribute('aria-label',on?'关闭展谱':'打开展谱');const t=key.querySelector('.gateText');if(t)t.textContent=on?'关闭':'展谱'}
 function label(){const i=peek??choice,[cn,en,no]=acts[i];$('lensNo').textContent=no;$('spaceCN').textContent=cn;$('spaceEN').textContent=en;$('spacePhrase').textContent=phrases[i];$('fieldNo').textContent='FIELD '+acts[choice][2]+' / VI';shell.dataset.peek=String(peek!==null&&peek!==choice);go.setAttribute('aria-label','进入'+acts[choice][0]+'实验');$('enterLabel').textContent=peek!==null&&peek!==choice?'点按节点聚焦':'进入实验'}
 function commitFocus(i){choice=i;peek=null;dialog.dataset.preview=i;dialog.style.setProperty('--hueInk',colors[i]);label();$('spaceStatus').textContent='已聚焦 '+acts[i][2]+'，'+acts[i][0]+'。'+phrases[i]}
 function preview(i){if(phase!=='open')return;peek=(i===choice?null:i);label()}
 function select(i){if(phase==='open')map?.select((i+6)%6)}
 function open(){if(phase==='entering'||phase==='open')return;const fresh=phase==='closed';state('open');if(fresh){dialog.append(key);dialog.showModal();tools.open=false;if(!$('meter').hidden)$('observe').click();key.focus({preventScroll:true})}
  keyState(true);gate.set(true);if(fresh){const initial=current();map=FieldMap(stage,{acts,reduced,onSelect:commitFocus,onPeek:preview,onEnter:enterFocus});map.select(initial,true);commitFocus(initial);buttons.splice(0,buttons.length,...stage.querySelectorAll('button[data-act]'));buttons.forEach(b=>b.setAttribute('aria-current',String(+b.dataset.act===initial)))}else map?.suspend(false)}
 function close(){if(phase!=='open')return;state('closing');tools.open=false;keyState(false);map?.suspend(true);gate.set(false)}
 function toggle(){if(phase==='open')close();else if(phase!=='entering')open()}
 function finish(){map?.destroy();map=null;buttons.length=0;tools.open=false;transit.clear();state('closed');if(dialog.open)dialog.close();home.append(key);keyState(false);key.focus({preventScroll:true})}
 function ready(i){return new Promise(resolve=>{const end=performance.now()+8500;function sample(){const s=window.BeyondApp?.snapshot();if((s?.act===i&&s.transition===null&&s.ready)||performance.now()>end)resolve();else setTimeout(sample,35)}sample()})}
 async function enterFocus(){if(phase!=='open')return;const i=choice,origin=map.activeRect();state('entering');tools.open=false;map.suspend(true);let committed=false;
  const commit=()=>{if(committed)return;committed=true;dialog.dataset.cover='true';gate.set(false,true);enter(i)};
  try{await transit.play({origin,color:colors[i],enter:commit,ready:()=>ready(i)})}catch(err){console.warn('穿越动效不可用，直接进入实验',err)}finally{commit();await ready(i);delete dialog.dataset.cover;finish()}}
 go.onclick=enterFocus;key.onclick=toggle;dialog.addEventListener('cancel',e=>{e.preventDefault();if(tools.open){tools.open=false;tools.querySelector('summary').focus()}else if(phase!=='entering')toggle()});
 dialog.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||phase==='entering')return;
 if(e.key==='Tab'){const able=[...dialog.querySelectorAll('summary,button,a[href],[tabindex="0"]')].filter(el=>el.tabIndex>=0&&getComputedStyle(el).visibility==='visible'&&el.getClientRects().length&&(!tools.contains(el)||tools.open||el.tagName==='SUMMARY'));if(able.length&&((e.shiftKey&&document.activeElement===able[0])||(!e.shiftKey&&document.activeElement===able.at(-1)))){e.preventDefault();(e.shiftKey?able.at(-1):able[0]).focus()}return}
 if(tools.open&&tools.contains(e.target))return;if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key)||/^[1-6]$/.test(e.key)){e.preventDefault();const i=/^[1-6]$/.test(e.key)?+e.key-1:e.key==='Home'?0:e.key==='End'?5:choice+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);select(i);return}
 if(e.target===stage&&(e.key==='Enter'||e.key===' ')){e.preventDefault();enterFocus()}});
 return {open,close,toggle,showMeter(on){$('liveName').textContent='正在运行：'+acts[current()][0];if(on)tools.open=true},motionChanged(){if(phase==='open'){map.suspend(true);map.suspend(false)}}}
};
