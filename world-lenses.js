/* A single decoder & mesh do all the moving observation work.
 * Mesh generator adapted from three.js r180, SphereGeometry (MIT; licenses/three-MIT.txt).
 * Optics, camera response, lifecycle, scene selection and poster fallback are local. */
window.WorldLenses=function(homes,{reduced=()=>false}={}){
 const centers=[[.50,.50],[.51,.52],[.50,.50],[.50,.53],[.58,.52],[.51,.53]],tints=[[.77,.78,.72],[.94,.64,.56],[.89,.66,.76],[.65,.83,.88],[.91,.80,.72],[.65,.78,.90]];
 const url=(folder,i,ext)=>'portal-media/'+folder+'/0'+(i+1)+'.'+ext,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const surfaces=homes.map((node,i)=>{const s=document.createElement('span'),img=new Image();s.className='world-lens';s.dataset.act=i;s.dataset.material='baked';s.setAttribute('aria-hidden','true');img.className='wl-proof';img.alt='';img.draggable=false;img.decoding='async';img.src=url('spheres',i,'webp');
 // If only the pre-baked asset is missing, the undistorted original remains visible behind the glass.
 img.onerror=()=>{img.onerror=null;img.src=url('plates',i,'webp');s.dataset.material='flat-backup'};s.append(img);node.append(s);return s});
 const canvas=document.createElement('canvas');canvas.className='wl-field';
 const video=document.createElement('video');video.muted=video.defaultMuted=true;video.playsInline=true;video.loop=true;video.preload='none';video.tabIndex=-1;video.className='wl-decoder';video.setAttribute('aria-hidden','true');
 const ac=new AbortController(),sig={signal:ac.signal};let focus=-1,paused=false,held=false,dead=false,timer=0,raf=0,token=0,gone=false,previous=-1e4,frames=0,lastDecoded=-1;
 let gl=null,program,buffer,indices,tex,meshLength,u,mirrorX=0,mirrorY=0,x=0,y=0,attempted=false,live=false;
 const smallScreen=matchMedia('(max-width:680px), (pointer:coarse)'),isSmall=()=>smallScreen.matches;
 function canMove(){return !dead&&(!paused||held)&&!document.hidden&&!reduced()&&!navigator.connection?.saveData}
 function sphere(widthSegments,heightSegments){const pos=[],ids=[],grid=[];let index=0;
  // Upstream vertex parameterization and triangle order; unit positions are their own normals.
  for(let iy=0;iy<=heightSegments;iy++){const row=[],v=iy/heightSegments;for(let ix=0;ix<=widthSegments;ix++){const u=ix/widthSegments;
   pos.push(-Math.cos(u*2*Math.PI)*Math.sin(v*Math.PI),Math.cos(v*Math.PI),Math.sin(u*2*Math.PI)*Math.sin(v*Math.PI));row.push(index++)}grid.push(row)}
  for(let iy=0;iy<heightSegments;iy++)for(let ix=0;ix<widthSegments;ix++){const a=grid[iy][ix+1],b=grid[iy][ix],c=grid[iy+1][ix],d=grid[iy+1][ix+1];if(iy!==0)ids.push(a,b,d);if(iy!==heightSegments-1)ids.push(b,c,d)}
  return [new Float32Array(pos),new Uint16Array(ids)]}
 const vs='attribute vec3 p;varying vec3 n;void main(){n=p;gl_Position=vec4(p.xy,-.9*p.z,1.);}';
 const fs=[
 'precision mediump float;varying vec3 n;uniform sampler2D scene;uniform vec2 center,eye;uniform vec3 tint;',
 'vec2 mirror(vec2 x){return 1.-abs(mod(x,2.)-1.);}',
 'void main(){vec3 N=normalize(n);if(N.z<=0.)discard;',
 'vec3 ray=refract(vec3(0.,0.,-1.),N,.76);float k=.66+.34/(.33+.67*N.z);',
 'vec2 q=k*N.xy+.18*ray.xy+eye*(.022+.055*(1.-N.z));',
 'vec2 st=center+vec2(.365,-.485)*q;float rim=pow(1.-N.z,2.45);vec2 edge=.009*rim*vec2(N.x,-N.y);',
 'vec3 c=vec3(texture2D(scene,mirror(st+edge)).r,texture2D(scene,mirror(st)).g,texture2D(scene,mirror(st-edge)).b);',
 'c*=.69+.31*sqrt(N.z);c=mix(c,tint,.54*rim);',
 'vec3 H=normalize(normalize(vec3(-.46+.12*eye.x,.63+.09*eye.y,.69))+vec3(0.,0.,1.));',
 'float spec=pow(max(0.,dot(N,H)),92.);float streak=exp(-pow((.77*N.x+.63*N.y-.14+.04*eye.x)/.075,2.))*smoothstep(.37,.84,N.y)*(1.-N.z);',
 'c+=spec*vec3(.17,.16,.15)+streak*vec3(.48,.51,.57);gl_FragColor=vec4(c,1.);}'].join('\n');
 function initGL(){if(gl)return true;if(attempted)return false;attempted=true;
  try{gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,depth:true,powerPreference:'low-power'});if(!gl)return false;
   const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};
   const vert=compile(gl.VERTEX_SHADER,vs),frag=compile(gl.FRAGMENT_SHADER,fs);program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);const [pos,idx]=sphere(isSmall()?32:52,isSmall()?24:38);meshLength=idx.length;buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
   indices=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
   u={};for(const name of ['scene','center','eye','tint'])u[name]=gl.getUniformLocation(program,name);tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
   for(const type of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,type,gl.CLAMP_TO_EDGE);for(const type of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,type,gl.LINEAR);
   gl.uniform1i(u.scene,0);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);return true;
  }catch{if(gl)dispose();return false}}
 function dispose(){if(!gl)return;if(buffer)gl.deleteBuffer(buffer);if(indices)gl.deleteBuffer(indices);if(tex)gl.deleteTexture(tex);if(program)gl.deleteProgram(program);const ex=gl.getExtension('WEBGL_lose_context');if(ex)ex.loseContext();gl=null}
 function stop(){++token;clearTimeout(timer);timer=0;if(raf)cancelAnimationFrame(raf);raf=0;live=false;lastDecoded=-1;canvas.remove();canvas.classList.remove('wl-ready');video.classList.remove('wl-native');
  video.onloadeddata=video.onerror=null;video.pause();if(video.hasAttribute('src')){video.removeAttribute('src');video.load()}video.remove();
  if(focus>=0&&['live','optical-video'].includes(surfaces[focus].dataset.material))surfaces[focus].dataset.material='baked'}
 function render(t){raf=0;if(!canMove()||!live||!gl||focus<0)return;const small=isSmall(),hz=small?17:25;
  if(t-previous>=1000/hz-1&&video.readyState>=2&&!video.paused){previous=t;
   // A single fixed-size render target, including during a fullscreen portal zoom.
   const size=held?(small?400:660):(small?240:400);if(canvas.width!==size||canvas.height!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
   x+=(mirrorX-x)*.22;y+=(mirrorY-y)*.22;
   try{const f=video.getVideoPlaybackQuality?.().totalVideoFrames;if(f===undefined||f!==lastDecoded){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video);lastDecoded=f}gl.uniform2fv(u.center,centers[focus]);gl.uniform3fv(u.tint,tints[focus]);gl.uniform2f(u.eye,x,y);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,meshLength,gl.UNSIGNED_SHORT,0);
    frames++;if(surfaces[focus].dataset.material!=='live'){canvas.classList.add('wl-ready');surfaces[focus].dataset.material='live'}
   }catch{nativePlayback();return}}
  raf=requestAnimationFrame(render)}
 function nativePlayback(){stop();if(!canMove()||focus<0)return;const ticket=token,el=surfaces[focus];el.append(video);video.src=url('optical',focus,'mp4');
  video.onerror=()=>{if(ticket===token)stop()};video.play().then(()=>{if(ticket!==token||!canMove())return;live=true;video.classList.add('wl-native');el.dataset.material='optical-video'}).catch(()=>{if(ticket===token)stop()})}
 function queue(){stop();if(!canMove()||focus<0)return;const ticket=token;
  timer=setTimeout(()=>{timer=0;if(ticket!==token||!canMove())return;if(location.protocol==='file:'||gone||!initGL()){nativePlayback();return}const el=surfaces[focus];el.append(video,canvas);
   video.onerror=()=>{if(ticket===token)nativePlayback()};video.src=url('loops',focus,'mp4');
   video.play().then(()=>{if(ticket!==token||!canMove())return;live=true;previous=-1e4;raf=requestAnimationFrame(render)}).catch(()=>{if(ticket===token)stop()})
  },150)}
 function select(i){if(dead||held||focus===i)return;stop();focus=i;x=y=mirrorX=mirrorY=0;queue()}
 function hold(on=true){held=!!on;if(!held){const s=surfaces[focus];if(s&&s.parentNode!==homes[focus])homes[focus].append(s);if(paused)stop()}else if(!live&&!timer&&canMove())queue()}
 function suspend(on=true){paused=!!on;if(held&&on)return;if(paused)stop();else queue()}
 function sight(e){if(focus<0||held||paused||reduced())return;const s=surfaces[focus].getBoundingClientRect();if(!s.width)return;mirrorX=clamp((e.clientX-s.left-s.width*.5)/(s.width*1.1),-1,1);mirrorY=clamp((s.top+s.height*.5-e.clientY)/(s.height*1.1),-1,1)}
 homes[0].parentNode.addEventListener('pointermove',sight,sig);homes[0].parentNode.addEventListener('pointerleave',()=>{mirrorX=mirrorY=0},sig);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gone=true;nativePlayback()},sig);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(canMove())queue()},sig);
 return {select,hold,suspend,surface:()=>surfaces[focus],stats:()=>({focus,held,paused,frames,live,meshTriangles:meshLength?meshLength/3:0,media:video.getAttribute('src'),resolution:canvas.width,staticReason:reduced()?'reduced':navigator.connection?.saveData?'save-data':null}),destroy(){if(dead)return;dead=true;ac.abort();stop();dispose();surfaces.forEach(s=>s.remove())}};
};