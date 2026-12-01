/* The two rendering paths read/write the same exhibition memory; no per-renderer history. */
window.BeyondInheritance=(()=>{
 const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x)),signed=x=>clamp(x,-1,1);
 function stroke(m,x,y,travel,dt){
  if(!m)return;
  m.impulse=clamp((m.impulse||0)+dt*.14+travel*.85,0,1);
  m.chaosX=clamp(x,0,1);m.chaosY=clamp(y,0,1);
 }
 // Turbulence shifts the fold phase; the rule itself remains an independently selectable control.
 function basis(m){return (m.impulse||0)*(.65+1.7*((m.chaosX??.5)-.5)+.8*((m.chaosY??.5)-.5))}
 function germ(m){
  // Re-entering after a revised rule/gesture derives a new recipe; unchanged inputs replay it.
  let h=(2166136261^(m.origin>>>0))>>>0;
  for(const x of [m.round||1,m.impulse||0,m.chaosX??.5,m.chaosY??.5,m.order||0])h=Math.imul(h^Math.round(x*4096),16777619)>>>0;
  h=Math.imul(h^(h>>>16),2246822507)>>>0;
  return m.germKey=(h^(h>>>13))>>>0||1;
 }
 // A missing field (after reload, a jump or GPU loss) can still be read as a recipe.
 function grain(m){return m.germKey?((m.germKey>>>8)%1009)/1008*.55+clamp(((m.feed||.045)-.026)/.032,0,1)*.3+.15*Math.sin((m.seeds||0)*1.2):0}
 function sculpt(f,held){
  const {input:i,memory:m}=f;if(!i.down)return;
  const shape=signed((m.shape||0)+i.dy*2.1+f.dt*.2*clamp((held-.18)*2.2,0,1)),twist=signed((m.twist||0)+i.dx*2.4);
  if(shape!==m.shape||twist!==m.twist)m.creation=2;
  m.shape=shape;m.twist=twist;
 }
 return {stroke,basis,germ,grain,sculpt};
})();
