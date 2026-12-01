// Display position is not a renderer, font, soundtrack, or media ID.
window.BeyondNarrative=(()=>{
 const order=Object.freeze([1,0,2,3,4,5]),roman=['I','II','III','IV','V','VI'];
 const lines=['扰动，在规则中获得形状。','局部的规则，生长为整体的复杂。','形态已经发生，理解尚未完成。','理解规则，才能重新塑造可能。','留下的形态，成为下一次变化的起点。','没有终点，只有新的初始条件。'];
 const rank=id=>order.indexOf(id);
 return Object.freeze({order,rank,roman:id=>roman[rank(id)],line:id=>lines[rank(id)],step:(id,d)=>order[(rank(id)+d+order.length)%order.length]});
})();
