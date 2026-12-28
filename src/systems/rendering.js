// RENDERING MODULE
// Source fragment consumed by scripts/build.js. Do not import directly.
// Canvas drawing and visual presentation helpers.

// Reusable particle batches. Reused between frames to avoid per-frame bucket allocations.
const particleDrawBuckets=new Map();
const particleGlyphs=[];
function drawParticleBatches(target,items){
 for(const bucket of particleDrawBuckets.values())bucket.length=0;
 particleGlyphs.length=0;
 for(let i=0;i<items.length;i++){
  const p=items[i],alpha=Math.max(0,Math.min(1,p.life/Math.max(.001,p.max)));
  if(alpha<=0)continue;
  if(p.glyph){particleGlyphs.push(p);continue;}
  const opacity=Math.max(1,Math.min(8,Math.round(alpha*8))),key=(p.color||'#ffffff')+'|'+opacity;
  let bucket=particleDrawBuckets.get(key);
  if(!bucket){bucket=[];particleDrawBuckets.set(key,bucket);}
  bucket.push(p);
 }
 for(const [key,bucket] of particleDrawBuckets){
  if(!bucket.length)continue;
  const split=key.lastIndexOf('|'),color=key.slice(0,split),opacity=Number(key.slice(split+1))/8;
  target.globalAlpha=opacity;target.fillStyle=color;target.beginPath();
  for(let i=0;i<bucket.length;i++){const p=bucket[i],size=Math.max(2,Math.round(p.size||2));target.rect(Math.round(p.x),Math.round(p.y),size,size);}
  target.fill();
 }
 target.globalAlpha=1;
 for(let i=0;i<particleGlyphs.length;i++){
  const p=particleGlyphs[i];target.save();
  target.globalAlpha=Math.max(0,p.life/Math.max(.001,p.max));
  target.font='bold '+(p.glyph==='+'?'20px':'17px')+' monospace';
  target.textAlign='center';target.textBaseline='middle';
  target.shadowColor=p.color||'#72ff9b';target.shadowBlur=p.glyph==='+'?13:10;
  target.fillStyle=p.color||'#72ff9b';target.fillText(p.glyph,p.x,p.y);target.restore();
 }
 target.globalAlpha=1;
}

// Reusable offscreen sprite cache. Static, expensive canvas primitives are
// rasterized once and then blitted during the frame loop.
const renderSpriteCache = new Map();
const enemyBodySpriteCache = new Map();
function getRenderSprite(key, width, height, drawSprite) {
 const cacheKey=key+'@'+width+'x'+height;
 let sprite=renderSpriteCache.get(cacheKey);
 if(sprite)return sprite;
 const canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.ceil(width));
 canvas.height=Math.max(1,Math.ceil(height));
 const spriteCtx=canvas.getContext('2d');
 if(!spriteCtx)return null;
 drawSprite(spriteCtx,canvas.width,canvas.height);
 renderSpriteCache.set(cacheKey,canvas);
 return canvas;
}
// Hostile rounds keep the shooter's tint. The bright rim marks the hit radius
// and its dark outline stays legible over explosions of the same color.
let hostileRim;
const portalIcons={heal:'repair',exchange:'exchange',event:'unknown',shop:'shop',forge:'forge'};
const wellSprites=new Map();
function prewarmRenderAssets(){
 for(const w of [tutorialWorld,...worlds])wellSprites.set(w.id,buildWell(w.accent));
 hostileRim=getRenderSprite('hostile-round',12,12,g=>{
  // Single-pixel light and dark rings frame the underlying enemy tint.
  for(let y=0;y<12;y++)for(let x=0;x<12;x++){
   const d=Math.hypot(x-5.5,y-5.5);
   if(d>5.5||(d<3.1&&d>1.1))continue;
   g.fillStyle=d>4.25?'#190f24':'#fff7d2';
   g.fillRect(x,y,1,1);
  }
 });
 // The event-horizon center is static; only its surrounding accretion bands animate.
 for(const [key,color] of [['aether-horizon','#000000'],['aether-ult-horizon','#02010a']]){
  getRenderSprite(key,96,96,(spriteCtx,w,h)=>{
   const cx=w/2,cy=h/2,r=w*.43;
   const gradient=spriteCtx.createRadialGradient(cx-r*.18,cy-r*.2,1,cx,cy,r);
   gradient.addColorStop(0,color);
   gradient.addColorStop(.76,color);
   gradient.addColorStop(.9,key.includes('ult')?'#171329':'#100b12');
   gradient.addColorStop(1,'#000000');
   spriteCtx.fillStyle=gradient;
   spriteCtx.beginPath();spriteCtx.arc(cx,cy,r,0,Math.PI*2);spriteCtx.fill();
   spriteCtx.strokeStyle=key.includes('ult')?'rgba(255,247,207,.8)':'rgba(255,211,153,.8)';
   spriteCtx.lineWidth=1.2;spriteCtx.beginPath();spriteCtx.arc(cx,cy,r*.94,0,Math.PI*2);spriteCtx.stroke();
  });
 }
}

let lastStatusMarkup;
function renderStatusHud(){
 const host=hud.statusHud;
 const effects=[];if(core?.id==='elemental'&&(player.elementalEmpowerTimer||0)>0)effects.unshift({icon:'◈',label:'Elemental Convergence',time:player.elementalEmpowerTimer,type:'buff',color:'#ff71cd',className:'elemental-convergence'});if(core?.id==='nova'&&player?.voidWeaponPassive==='eventide-array'&&hasAetherEventideSingularity()){const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));const reduction=Math.round([15,20,25,30,35][rank-1]);effects.unshift({icon:'◉',label:'Eventide Aegis · '+reduction+'% DMG Reduction',value:reduction+'%',permanent:true,type:'buff',color:'#fff7cf',className:'eventide-aegis'});}if(core?.id==='remielle')effects.push({icon:'✧',label:'VOID BURST',value:String(player.voidflares||0)+'/'+String(player.maxVoidflares||3),permanent:true,type:'buff',color:'#ff9ed8'});if(player.inv>0)effects.push({icon:'✧',label:'Invulnerable',time:player.inv,type:'buff',color:'#b9f8ff'});if(core?.id==='ember'&&(player.skillActive||0)>0)effects.push({icon:'♨',label:'Ring of Fire',time:player.skillActive,type:'buff',color:'#ff4b2e'});if(core?.id==='frost'&&(player.frostEmpowerTimer||0)>0)effects.push({icon:'✧',label:'Crystal Ascendancy',time:player.frostEmpowerTimer,type:'buff',color:'#a8f4ff'});if(core?.id==='frost'&&(player.frostEmergencyTimer||0)>0)effects.push({icon:'⬡',label:'Emergency Ward',time:player.frostEmergencyTimer,type:'buff',color:'#dffbff'});if(core?.id==='remielle'&&(player.skillActive||0)>0){effects.push({icon:'✧',label:'Prism Flight',time:player.skillActive,type:'buff',color:'#ff9ed8'});if((player.skillShieldHp||0)>0)effects.push({icon:'⬡',label:'Dawn Shield '+Math.ceil(player.skillShieldHp),time:player.skillShield,type:'buff',color:'#ffb7e7'});}if((player.ultHaste||0)>0)effects.push({icon:'ϟ',label:'Overclock',time:player.ultHaste,type:'buff',color:'#c18aff'});const markup=effects.slice(0,6).map(e=>{const permanent=!!e.permanent,display=permanent?(e.value??e.label):(Number.isFinite(e.time)?e.time.toFixed(1)+'s':'');const detail=permanent?e.label:(e.label+': '+(Number.isFinite(e.time)?e.time.toFixed(1)+'s remaining':''));return '<div class="status-chip '+e.type+(e.className?' '+e.className:'')+'" title="Player · '+detail+'"><span class="status-icon" style="color:'+e.color+'">'+perkIcon(e.icon,e.label)+'</span><span class="status-time">'+display+'</span></div>';}).join('');
 if(markup!==lastStatusMarkup){
  host.innerHTML=markup;
  lastStatusMarkup=markup;
 }
 const display=effects.length?'grid':'none';
 if(host.style.display!==display)host.style.display=display;
}

function drawDashChargeDiamonds(){
 if(!player||!core||state!=='playing')return;
 const cap=dashChargeCapacity(),charges=Math.min(cap,Math.max(0,player.dashCharges??1));
 const size=4.5,spacing=13,totalW=(cap-1)*spacing+size*2;
 let y=player.y+(player.r||7)+16;
 if(y+size>H-4)y=Math.max(size+4,player.y-(player.r||7)-17);
 const startX=player.x-totalW/2+(cap>1?0:0);
 const pulse=.5+.5*Math.sin(performance.now()*.009);
 for(let i=0;i<cap;i++){
  const x=startX+size+i*spacing,ready=i<charges;
  ctx.save();ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath();
  ctx.lineWidth=1.15;ctx.strokeStyle=ready?'#d8f3ff':'#62728d';ctx.fillStyle=ready?'#9fe8ff':'rgba(8,15,29,.92)';
  ctx.shadowColor=ready?'#72dfff':'transparent';ctx.shadowBlur=ready?5+pulse*5:0;
  if(ready)ctx.fill();ctx.stroke();ctx.restore();
 }
}

function drawCinematicWorldBackdrop(wc){
 if(coreMedia.worlds&&wc.id>=0){
  const size=Math.floor(Math.min(W,H)*.59);
  const x=Math.floor(W*.79-size/2),y=Math.floor(H*.24-size/2);
  ctx.drawImage(coreMedia.worlds,(wc.id%2)*128,Math.floor(wc.id/2)*128,128,128,x,y,size,size);
  return;
 }
 const t=performance.now()*.001, unit=Math.min(W,H);
 ctx.save();
 // World landmarks are intentionally oversized, low-contrast silhouettes.
 // The gameplay grid and combat actors are rendered above this scenery.
 const haze=ctx.createRadialGradient(W*.78,H*.3,2,W*.78,H*.3,Math.max(W,H)*.6);
 haze.addColorStop(0,(wc.accent||'#72f6ff')+'14');haze.addColorStop(1,'#02040d00');
 ctx.fillStyle=haze;ctx.fillRect(0,0,W,H);
 if(wc.id===0){
  // ASHEN REACH: a huge ball of living fire, with turbulent surface currents and licking flames.
  const x=W*.79,y=H*.23,r=unit*.17;
  const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*2.05);
  halo.addColorStop(0,'#ff672c24');halo.addColorStop(.48,'#e94b2520');halo.addColorStop(1,'#ff4b1800');
  ctx.fillStyle=halo;ctx.fillRect(x-r*2.1,y-r*2.1,r*4.2,r*4.2);
  // Flames rise and curl around the silhouette, rather than forming solar rays.
  ctx.save();ctx.translate(x,y);
  for(let i=0;i<30;i++){
   const a=i*Math.PI*2/30,inner=r*(.91+.035*Math.sin(t*1.8+i)),length=r*(.16+.11*(.5+.5*Math.sin(t*1.45+i*2.17))),width=r*(i%3===0?.095:.06);
   ctx.save();ctx.rotate(a);ctx.globalAlpha=.2+.08*(.5+.5*Math.sin(t*1.6+i));ctx.fillStyle=i%3===0?'#ffcf68':'#ff6333';ctx.beginPath();ctx.moveTo(inner,-width*.55);ctx.quadraticCurveTo(inner+length*.35,-width*.5,inner+length*.72,-width*.12);ctx.quadraticCurveTo(inner+length*1.1,0,inner+length*.72,width*.12);ctx.quadraticCurveTo(inner+length*.25,width*.5,inner,width*.55);ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.restore();
  const fireball=ctx.createRadialGradient(x-r*.32,y-r*.35,r*.025,x,y,r);
  fireball.addColorStop(0,'#ffe8a0');fireball.addColorStop(.2,'#ffb044');fireball.addColorStop(.48,'#ff702c');fireball.addColorStop(.73,'#d63825');fireball.addColorStop(.92,'#71202a');fireball.addColorStop(1,'#27101c');
  ctx.fillStyle=fireball;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  // Rolling plasma streams animate across the surface.
  ctx.save();ctx.beginPath();ctx.arc(x,y,r*.985,0,Math.PI*2);ctx.clip();
  for(let i=0;i<24;i++){
   const yy=y-r+i*r*.085+Math.sin(t*1.25+i*.8)*r*.045;
   ctx.globalAlpha=.12+.09*(.5+.5*Math.sin(t*1.7+i));ctx.strokeStyle=i%3===0?'#ffd06a':'#9f2428';ctx.lineWidth=r*(i%4===0?.055:.025);
   ctx.beginPath();ctx.moveTo(x-r,yy);ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t+i)*r*.15,x+r*.25,yy+Math.cos(t*.9+i)*r*.12,x+r,yy+Math.sin(t*1.1+i)*r*.07);ctx.stroke();
  }
  ctx.restore();
  // Sparks drift upward around the fireball.
  for(let i=0;i<24;i++){const px=x+Math.sin(i*2.4+t*(.35+i%4*.08))*r*(1.05+(i%3)*.12),py=((i*47-t*(10+i%5*4))%(H+30)+H+30)%(H+30)-15;ctx.globalAlpha=.1+.1*(.5+.5*Math.sin(t*2+i));ctx.fillStyle=i%3?'#ff9b53':'#ffe4a0';ctx.fillRect(px,py,1+(i%2),1+(i%2));}
 }else if(wc.id===1){
  // CRYO ARCHIVE: a ringed ice giant, mostly shadowed to preserve combat readability.
  const x=W*.79,y=H*.24,r=unit*.155;
  const planet=ctx.createRadialGradient(x-r*.45,y-r*.42,r*.02,x,y,r);
  planet.addColorStop(0,'#9ddde9');planet.addColorStop(.3,'#397a9c');planet.addColorStop(.72,'#16334d');planet.addColorStop(1,'#07101f');
  ctx.save();ctx.translate(x,y);ctx.rotate(-.24+t*.035);
  ctx.globalAlpha=.3;ctx.strokeStyle='#a9f4ff';ctx.lineWidth=unit*.035;ctx.beginPath();ctx.ellipse(0,0,r*1.65,r*.42,0,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=.18;ctx.strokeStyle='#d6fcff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,r*1.78,r*.47,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  ctx.globalAlpha=1;ctx.fillStyle=planet;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();ctx.globalAlpha=.2;ctx.strokeStyle='#b4f8ff';ctx.lineWidth=2;
  for(let i=0;i<9;i++){const yy=y-r+i*r*.23+Math.sin(t*.7+i*.65)*3;ctx.beginPath();ctx.moveTo(x-r,yy);ctx.bezierCurveTo(x-r*.3,yy+8+Math.sin(t+i)*2,x+r*.3,yy-7,x+r,yy+4);ctx.stroke();}
  ctx.restore();
  ctx.globalAlpha=.22;ctx.strokeStyle='#a8eaff';ctx.lineWidth=1;
  for(let i=0;i<8;i++){const px=(i*127+t*3)%(W+20)-10,py=(i*79+Math.sin(t+i)*18)%H;ctx.beginPath();ctx.moveTo(px,py-5-i%3*2);ctx.lineTo(px+3,py);ctx.lineTo(px,py+5+i%3*2);ctx.lineTo(px-3,py);ctx.closePath();ctx.stroke();}
 }else if(wc.id===2){
  // VERDANT RUIN: a planet wrapped in living vines, with animated tendrils and glowing nodes.
  const x=W*.8,y=H*.24,r=unit*.17;
  const planet=ctx.createRadialGradient(x-r*.38,y-r*.4,r*.035,x,y,r);
  planet.addColorStop(0,'#356d50');planet.addColorStop(.4,'#183b2d');planet.addColorStop(.76,'#0b211c');planet.addColorStop(1,'#030b0d');
  ctx.fillStyle=planet;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  // Broad looping vines cross the planet's face and slowly crawl over its surface.
  ctx.save();ctx.beginPath();ctx.arc(x,y,r*.99,0,Math.PI*2);ctx.clip();
  for(let i=0;i<11;i++){
   const yy=y-r+i*r*.19+Math.sin(t*.65+i*.9)*r*.055;
   ctx.globalAlpha=.16+.06*(.5+.5*Math.sin(t+i));ctx.strokeStyle=i%3===0?'#a0d878':'#3f8b55';ctx.lineWidth=i%3===0?3.5:2.3;
   ctx.beginPath();ctx.moveTo(x-r,yy);
   ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t*.7+i)*r*.2,x-r*.1,yy-Math.cos(t*.6+i)*r*.2,x+r*.15,yy+Math.sin(t*.8+i)*r*.13);
   ctx.bezierCurveTo(x+r*.45,yy+Math.cos(t*.65+i)*r*.2,x+r*.6,yy-Math.sin(t*.7+i)*r*.16,x+r,yy+Math.cos(t+i)*r*.1);ctx.stroke();
   if(i%2===0){const nx=x+Math.sin(t*.45+i)*r*.35,ny=yy+Math.cos(t*.5+i)*r*.12;ctx.globalAlpha=.22+.1*(.5+.5*Math.sin(t*2+i));ctx.fillStyle='#a8f58a';ctx.beginPath();ctx.arc(nx,ny,2.5+Math.sin(t*2+i)*.7,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
  // Tendrils grow in from the edges, swaying slowly; leaf pairs move with each vine.
  ctx.lineCap='round';
  for(let i=0;i<8;i++){
   const left=i%2===0, bx=left?W*.015:W*.985, by=H*(.22+(i%4)*.2), dir=left?1:-1;
   const sway=Math.sin(t*.65+i*1.3)*W*.018, reach=W*(.045+(i%3)*.012);
   ctx.globalAlpha=.19;ctx.strokeStyle='#3e8551';ctx.lineWidth=2.5+(i%2);
   ctx.beginPath();ctx.moveTo(bx,by+H*.16);ctx.bezierCurveTo(bx+dir*reach*.3+sway,by+H*.04,bx+dir*reach*.15-sway,by-H*.05,bx+dir*reach+sway,by-H*.14);ctx.stroke();
   for(let j=0;j<3;j++){const q=(j+1)/4,lx=bx+dir*reach*q+sway*q,ly=by+H*.16-H*.3*q+Math.sin(t*.65+i*1.3)*8*q;ctx.save();ctx.translate(lx,ly);ctx.rotate(dir*(.35+Math.sin(t*.8+i+j)*.16));ctx.beginPath();ctx.ellipse(dir*5,-2,3.2,8,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  }
  // Spores pulse and drift around the living planet.
  for(let i=0;i<20;i++){const px=(i*97+t*(2+i%3)*2)%(W+16)-8,py=(i*59+Math.sin(t*.6+i)*12+H)%H;ctx.globalAlpha=.1+.12*(.5+.5*Math.sin(t*1.8+i));ctx.fillStyle='#9affbc';ctx.beginPath();ctx.arc(px,py,1+i%2,0,Math.PI*2);ctx.fill();}
 }else if(wc.id===3){
  // EVENT HORIZON: a huge distant black hole with a broken, slowly rotating accretion ring.
  const x=W*.78,y=H*.27,r=unit*.17;
  ctx.save();ctx.translate(x,y);ctx.rotate(-.32+t*.032);
  for(let i=0;i<5;i++){ctx.globalAlpha=.1+i*.025;ctx.strokeStyle=i%2?'#e68dff':'#8d77ff';ctx.lineWidth=2+i*.4;ctx.beginPath();ctx.ellipse(0,0,r*(1+i*.13),r*(.3+i*.035),0,i*.28,Math.PI*1.7+i*.22);ctx.stroke();}
  ctx.restore();
  const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*1.5);halo.addColorStop(0,'#090617');halo.addColorStop(.52,'#4b267a28');halo.addColorStop(1,'#4b267a00');ctx.fillStyle=halo;ctx.fillRect(x-r*1.5,y-r*1.5,r*3,r*3);
  const hole=ctx.createRadialGradient(x-r*.15,y-r*.18,1,x,y,r*.78);hole.addColorStop(0,'#000');hole.addColorStop(.72,'#03030a');hole.addColorStop(.9,'#100b25');hole.addColorStop(1,'#080712');
  ctx.fillStyle=hole;ctx.beginPath();ctx.arc(x,y,r*.78,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#d6b0ff';ctx.globalAlpha=.18;ctx.lineWidth=1;
  for(let i=0;i<13;i++){const a=i*2.399+t*.045,rr=r*(.9+(i%4)*.18),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+Math.cos(a+.4)*(8+i%3*5),py+Math.sin(a+.4)*(8+i%3*5));ctx.stroke();}
 }
 ctx.restore();
}
let hoveredWorldPreview=null,worldPreviewChangedAt=0;

// The accretion disk is drawn once at a fixed resolution. Only the orbiting
// lights and stars need animation. Keep this texture independent of viewport size.
function drawMenuSingularity(g,width,height){
 g.translate(width/2,height/2);
 g.rotate(-.29);
 const halo=g.createRadialGradient(0,0,130,0,0,550);
 halo.addColorStop(0,'#d4c3ff');
 halo.addColorStop(.12,'#9265ffba');
 halo.addColorStop(.38,'#5b42c74a');
 halo.addColorStop(1,'#13204700');
 g.fillStyle=halo;
 g.fillRect(-560,-560,1120,1120);
 const spectrum=g.createLinearGradient(-530,0,530,0);
 for(const [offset,color] of [[0,'#2744ae00'],[.24,'#4fcaff'],[.46,'#f5f0ff'],[.68,'#db91ff'],[.8,'#9359fc'],[1,'#454cce00']]){
  spectrum.addColorStop(offset,color);
 }
 g.strokeStyle=spectrum;
 function arc(x,y,r,h,start,end,weight,opacity){
  g.globalAlpha=opacity;
  g.lineWidth=weight;
  g.beginPath();
  g.ellipse(x,y,r,h,0,start,end);
  g.stroke();
 }
 function bands(start,end){
  g.globalCompositeOperation='lighter';
  for(let i=0;i<95;i++){
   const r=184+i*3.75;
   arc(0,0,r,r*.195,start,end,i%9===0?2.1:.8,(1-i/96)*(.13+.09*Math.cos(i*.7)));
  }
  for(let i=0;i<450;i++){
   const a=start+(end-start)*((i*.618)%1);
   const r=182+((i*113)%305);
   arc(0,0,r,r*.195,a,Math.min(end,a+.03+(i%31)*.008),.7+i%4*.32,.12+(i%13)*.021);
  }
  g.globalCompositeOperation='source-over';
  g.globalAlpha=1;
 }
 bands(Math.PI,Math.PI*2);
 const aperture=g.createRadialGradient(0,0,0,0,0,183);
 aperture.addColorStop(0,'#01020a');
 aperture.addColorStop(.75,'#030514');
 aperture.addColorStop(.92,'#151135');
 aperture.addColorStop(.975,'#8661ed');
 aperture.addColorStop(1,'#e6dcff');
 g.fillStyle=aperture;
 g.beginPath();g.arc(0,0,183,0,Math.PI*2);g.fill();
 g.shadowColor='#9e74ff';g.shadowBlur=12;
 arc(0,0,184,184,0,Math.PI*2,3,1);
 g.shadowBlur=0;
 for(let i=0;i<30;i++)arc(0,0,187+i*2,187+i,0,Math.PI*2,1,.2/(1+.18*i));
 bands(0,Math.PI);
 g.globalAlpha=1;
}

function drawMenuCinematicBackground(){
 const portrait=innerWidth<=1100&&innerHeight>=innerWidth;
 if(coreMedia.horizon){
  const w=portrait?Math.max(W,Math.min(H*.85,W*1.74)):Math.max(W,H*1.6);
  const h=Math.round(w*9/16);
  const x=Math.round(portrait?Math.max(W-w,W*.5-w*.72):(W-w)*.67);
  const y=portrait?0:Math.floor((H-h)*.45);
  ctx.fillStyle='#040522';
  ctx.fillRect(0,0,W,H);
  ctx.drawImage(coreMedia.horizon,x,y,Math.round(w),h);
  // A slow field of twinkling pixels, with rare four-point stars.
  const tick=reducedMotion.matches?0:Math.floor(performance.now()/90);
  for(let i=0;i<86;i++){
   const sx=(i*337+87)%W,sy=(i*i*61+41)%H;
   if(Math.hypot(sx-x-w*.72,sy-y-h*.42)<h*.2)continue;
   const p=(i*13+tick)%41;
   ctx.fillStyle=i%3?'#acbffe':'#fff8cb';
   if(p>32){
    ctx.fillRect(sx,sy,2,2);
    if(p===35||p===36){
     ctx.fillRect(sx-2,sy,6,2);
     ctx.fillRect(sx,sy-3,2,8);
    }
   }
  }
  return;
 }
 const t=performance.now()*.001;
 const x=portrait?W*.5:W*.72,y=portrait?H*.17:H*.49;
 const size=portrait?Math.min(W*1.25,H*.63):Math.min(W*.82,H*1.36);
 ctx.save();
 ctx.fillStyle='#030613';
 ctx.fillRect(0,0,W,H);
 for(let i=0;i<Math.max(100,Math.floor(W*H/3500));i++){
  const z=(i%3)+1,xx=((i*137.5+t*(2+z*3))%(W+30))-15,yy=(i*79.7+Math.sin(t*.25+i)*10)%H;
  ctx.globalAlpha=.2+.45*(.5+.5*Math.sin(t*1.3+i));
  ctx.fillStyle=i%7===0?'#b9a7ff':i%5===0?'#72f6ff':'#d8e5ff';
  ctx.fillRect(xx,yy,z*.58,z*.58);
 }
 ctx.globalAlpha=1;
 const disk=getRenderSprite('menu-singularity',1120,1120,drawMenuSingularity);
 if(disk)ctx.drawImage(disk,x-size/2,y-size/2,size,size);
 ctx.translate(x,y);ctx.rotate(-.29);
 for(let i=0;i<cores.length;i++){
  const angle=t*(.045+i*.002)+i*2.4,r=size*(.295+(i%3)*.051);
  const ox=Math.cos(angle)*r,oy=Math.sin(angle)*r*.72;
  const color=cores[i].color;
  ctx.globalAlpha=.35;ctx.strokeStyle=color;
  ctx.beginPath();ctx.ellipse(0,0,r,r*.72,0,angle-.23,angle);ctx.stroke();
  ctx.globalAlpha=.9;
  ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=10;
  ctx.beginPath();ctx.arc(ox,oy,Math.max(2,size*.0045),0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;
 }
 ctx.restore();
}

function drawAetherSingularity(fx){
 const t=performance.now()*.001,isUlt=fx.type==='aetherUltWell'||!!fx.ultimate,isCollapse=fx.type==='aetherCollapse';
 const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max),fade=Math.max(0,fx.life/Math.max(.001,fx.max));
 const fieldRadius=(fx.radius||80)*(isCollapse?.25+progress*.9:1);
 const diskRadius=Math.min(isUlt?76:58,Math.max(22,fieldRadius*(isUlt?.34:fx.weaponEnhanced?.31:.29)));
 const horizonRadius=Math.max(7,diskRadius*(isUlt?.22:.19)),spin=t*(isUlt?-.9:-1.25);
 ctx.save();ctx.translate(fx.x,fx.y);
 // Keep the field readable without rebuilding gradients or dashed strokes every frame.
 ctx.globalAlpha=(isCollapse?fade*.2:.09)*(isUlt?1.2:1);
 ctx.strokeStyle=isUlt?'#fff7cf':'#ffb765';ctx.lineWidth=isUlt?1.2:.8;ctx.beginPath();ctx.arc(0,0,fieldRadius,0,Math.PI*2);ctx.stroke();
 if(isCollapse){
  const pulse=1-progress,expansion=fieldRadius*(.18+progress*1.18);
  ctx.globalAlpha=fade*.62;ctx.strokeStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=18;ctx.lineWidth=2.2+fade*2;
  ctx.beginPath();ctx.arc(0,0,expansion,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=fade*.42;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,expansion*.72,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=fade*.16;ctx.fillStyle='#fff0a6';ctx.beginPath();ctx.arc(0,0,Math.max(2,fieldRadius*(.12+pulse*.12)),0,Math.PI*2);ctx.fill();
  ctx.restore();return;
 }
 // Flat translucent layers replace per-frame radial gradients and shadow filters.
 ctx.globalAlpha=(isUlt?.16:.12)*fade;ctx.fillStyle=isUlt?'#fff0a6':'#ff8b36';ctx.beginPath();ctx.arc(0,0,diskRadius*1.1,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=.16*fade;ctx.fillStyle='#130c12';ctx.beginPath();ctx.ellipse(0,0,diskRadius,diskRadius*.27,Math.sin(t*.18)*.025,0,Math.PI*2);ctx.fill();
 ctx.rotate(-.12+Math.sin(t*.18)*.025);
 const bands=[
  {r:diskRadius,ry:.27,color:'rgba(255,157,76,0.42)',width:1.05,phase:spin},
  {r:diskRadius*.72,ry:.19,color:'rgba(255,190,120,0.48)',width:.9,phase:-spin*.72}
 ];
 for(const band of bands){
  ctx.save();ctx.rotate(band.phase*.08);ctx.globalAlpha=fade;ctx.strokeStyle=band.color;ctx.lineWidth=band.width;
  ctx.beginPath();ctx.ellipse(0,0,band.r,band.r*band.ry,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='rgba(255,210,151,0.72)';ctx.lineWidth=band.width+.2;ctx.beginPath();
  ctx.ellipse(0,0,band.r,band.r*band.ry,0,spin*.45,spin*.45+Math.PI*(.65+band.r/diskRadius*.18));ctx.stroke();ctx.restore();
 }
 // Fewer orbiting photon knots; no per-particle shadow blur.
 ctx.save();ctx.globalCompositeOperation='lighter';
 const knots=isUlt?5:3;
 for(let i=0;i<knots;i++){
  const a=spin*(.8+i*.055)+i*Math.PI*2/knots,rr=diskRadius*(.58+(i%3)*.09);
  ctx.globalAlpha=fade*(i%2?.45:.65);ctx.fillStyle=i%3===0?'#ffe0ae':'#ff9a52';
  ctx.beginPath();ctx.arc(Math.cos(a)*rr,Math.sin(a)*rr*.23,i%3===0?1.15:.8,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
 const horizonSprite=getRenderSprite(isUlt?'aether-ult-horizon':'aether-horizon',96,96,()=>{});
 if(horizonSprite){
  ctx.globalAlpha=fade;
  ctx.drawImage(horizonSprite,-horizonRadius*1.28,-horizonRadius*1.28,horizonRadius*2.56,horizonRadius*2.56);
 }else{
  ctx.globalAlpha=.72*fade;ctx.strokeStyle='rgba(255,211,153,.8)';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,horizonRadius*1.14,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,horizonRadius,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}

function draw(){
 let orbSize=7;
 const overPortal=state==='portal'&&!!hoveredPortal;
 const cursor=arenaCursor(state,overPortal);
 if(c.style.cursor!==cursor)c.style.cursor=cursor;
 ctx.clearRect(0,0,W,H);
 if(state==='start'||(state==='worldselect'&&hoveredWorldPreview===null)){drawMenuCinematicBackground();return;}
 if(state==='worldloading'){const w=world();ctx.fillStyle='#050711';ctx.fillRect(0,0,W,H);ctx.save();ctx.globalAlpha=.14;ctx.fillStyle=w.secondary;ctx.fillRect(0,0,W,H);ctx.restore();ctx.save();ctx.globalAlpha=.22;drawCinematicWorldBackdrop(w);ctx.restore();for(const s of stars){ctx.globalAlpha=s.a*(.75+.25*Math.sin(performance.now()/800+s.p));ctx.fillStyle=s.s===1?'#a9c4ee':w.accent;ctx.fillRect(Math.floor(s.x),Math.floor(s.y),s.s,s.s)}ctx.globalAlpha=1;return;}
 if(state==='worldselect'){
  // Tutorial hover intentionally reuses the main-menu scene; campaign previews never retain its singularity ring.
  if(hoveredWorldPreview===null||hoveredWorldPreview===-1){drawMenuCinematicBackground();return;}
  const savedWorld=currentWorld,previewWorld=hoveredWorldPreview;
  currentWorld=previewWorld;const preview=world();
  const fade=reducedMotion.matches?1:Math.min(1,Math.max(0,(performance.now()-worldPreviewChangedAt)/180));
  ctx.fillStyle='#050711';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.globalAlpha=.12*fade;ctx.fillStyle=preview.secondary;ctx.fillRect(0,0,W,H);ctx.restore();
  ctx.save();ctx.globalAlpha=.13*fade;drawCinematicWorldBackdrop(preview);ctx.restore();
  for(let star of stars){ctx.globalAlpha=fade*star.a*(.75+.25*Math.sin(performance.now()/800+star.p));ctx.fillStyle=star.s===1?'#a9c4ee':preview.accent;ctx.fillRect(Math.floor(star.x),Math.floor(star.y),star.s,star.s);}
  ctx.globalAlpha=1;ctx.strokeStyle=preview.secondary+'99';ctx.lineWidth=1;
  for(let gx=0;gx<W;gx+=40){ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,H);ctx.stroke();}
  for(let gy=0;gy<H;gy+=40){ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(W,gy);ctx.stroke();}
  ctx.save();ctx.globalAlpha=.48*fade;ctx.fillStyle='#030611';ctx.fillRect(0,0,W,H);ctx.restore();
  currentWorld=savedWorld;return;
 }
 ctx.fillStyle='#050711';ctx.fillRect(0,0,W,H);const wc=state==='cutscene'?(worlds[narrative.worldIndex]||world()):world();ctx.save();ctx.globalAlpha=.15;ctx.fillStyle=wc.secondary;ctx.fillRect(0,0,W,H);ctx.restore();ctx.save();ctx.globalAlpha=.45;drawCinematicWorldBackdrop(wc);ctx.restore();for(let s of stars){ctx.globalAlpha=s.a*(.75+.25*Math.sin(performance.now()/800+s.p));ctx.fillStyle=s.s===1?'#a9c4ee':wc.accent;ctx.fillRect(Math.floor(s.x),Math.floor(s.y),s.s,s.s)}ctx.globalAlpha=1;ctx.strokeStyle=wc.secondary+'52';ctx.lineWidth=1;for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.save();ctx.globalAlpha=.48;ctx.fillStyle='#030611';ctx.fillRect(0,0,W,H);ctx.restore();
 // A transmission shows only its world backdrop, including replays outside a run.
 if(state==='cutscene')return;
// Keep the cast behind enemies, projectiles and the player's hitbox.
 if(player&&core&&(state==='playing'||state==='collapse')){
  drawAbilities(ctx,abilitySprites,core.id,player,combatVisuals,ultimateCinematic);
 }
if(portals.length){for(const p of portals){let pulse=Math.sin((p.pulse||0)*3)*3,appear=Math.min(1,(p.age||0)/.7),pop=1-Math.pow(1-appear,3),hovered=state==='portal'&&selectedPortal===p;ctx.save();ctx.globalAlpha=appear;ctx.translate(p.x,p.y);ctx.scale(.25+.75*pop,.25+.75*pop);ctx.rotate((p.pulse||0)*.25);ctx.strokeStyle=p.color;ctx.lineWidth=p.selected?4:3;ctx.shadowColor=p.color;ctx.shadowBlur=p.selected?24:hovered?12:0;ctx.globalAlpha=appear*(p.selected?.9:.55+.2*Math.sin((p.pulse||0)*3));ctx.beginPath();ctx.ellipse(0,0,p.r+8+pulse,p.r*.72+4+pulse*.4,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=appear;ctx.fillStyle='#10152b';ctx.beginPath();ctx.arc(0,0,p.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,p.r-3,0,Math.PI*2);ctx.stroke();ctx.rotate(-(p.pulse||0)*.25);
 ctx.shadowBlur=0;
 if(hovered){
  ctx.strokeStyle='#fff';ctx.lineWidth=2;
  ctx.strokeRect(-p.r-6,-p.r-6,p.r*2+12,p.r*2+12);
 }
 if(!drawIcon(ctx,portalIcons[p.type],0,0,p.r*1.38)){
  ctx.fillStyle=p.color;ctx.font='bold 20px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.glyph,0,0);
 }
 ctx.restore();ctx.save();ctx.globalAlpha=appear;ctx.fillStyle=p.color;ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(p.label,p.x,p.y+p.r+24);ctx.fillStyle='#aab8d4';ctx.font='10px monospace';ctx.fillText(p.desc,p.x,p.y+p.r+39);ctx.restore()}ctx.fillStyle='#e9f3ff';ctx.font='12px monospace';ctx.textAlign='center';/* Destination instructions are already shown in the HUD notification. */}if(blackHole&&!blackHole.inactive){let b=blackHole;ctx.save();const gravPulse=.5+.5*Math.sin(performance.now()*.004);ctx.strokeStyle=b.isFinalBoss?'#ff5da8':b.elite?'#ff72bd':'#a77aff';ctx.globalAlpha=.12+gravPulse*.12;ctx.lineWidth=1.5;ctx.setLineDash([5,7]);ctx.beginPath();ctx.arc(b.x,b.y,(b.dangerRadius||(b.elite?190:172))+gravPulse*5,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;ctx.translate(b.x,b.y);
const well=wellSprites.get(wc.id);
const boss=b.isFinalBoss&&wc.id>=0&&coreMedia.bosses?.[4+wc.id];
if(boss){
 const size=Math.round(b.r*3.1);
 drawFrame(ctx,boss,frameNumber(combatVisuals.time,9,reducedMotion.matches),-size/2,-size/2,size);
 // The tips of the wings extend past the damage zone.
 ctx.strokeStyle='#ff91b9';
 ctx.lineWidth=1.5;
 ctx.setLineDash([4,4]);
 ctx.beginPath();ctx.arc(0,0,b.r,0,Math.PI*2);ctx.stroke();
 ctx.setLineDash([]);
}else if(well&&!b.isFinalBoss){
 const size=(b.r+1)*64/14;
 drawFrame(ctx,well,frameNumber(combatVisuals.time,10,reducedMotion.matches),-size/2,-size/2,size);
}else{
 ctx.rotate(b.spin*.3);
 for(let i=0;i<3;i++){ctx.strokeStyle=i===0?wc.accent:i===1?wc.secondary:'#40266f';ctx.lineWidth=2+i;ctx.beginPath();ctx.ellipse(0,0,b.r+10+i*8,b.r*.55+4+i*3,.35,0,Math.PI*2);ctx.stroke()}
if(b.isFinalBoss){const rr=b.r,phase=b.bossPhase||1,p=.5+.5*Math.sin(performance.now()*.004);
 ctx.shadowBlur=22;ctx.shadowColor=wc.accent;ctx.fillStyle=wc.secondary;ctx.strokeStyle=wc.accent;ctx.lineWidth=3;
 if(currentWorld===0){ // ASHEN TYRANT: vast draconic wings and horns surrounding the singularity
  ctx.beginPath();ctx.moveTo(-rr*.45,-rr*.15);ctx.lineTo(-rr*1.95,-rr*1.3*(1+p*.08));ctx.lineTo(-rr*1.55,-rr*.28);ctx.lineTo(-rr*1.85,rr*.65);ctx.lineTo(-rr*.72,rr*.42);ctx.lineTo(-rr*.35,rr*.72);ctx.lineTo(0,rr*.48);ctx.lineTo(rr*.35,rr*.72);ctx.lineTo(rr*.72,rr*.42);ctx.lineTo(rr*1.85,rr*.65);ctx.lineTo(rr*1.55,-rr*.28);ctx.lineTo(rr*1.95,-rr*1.3*(1+p*.08));ctx.lineTo(rr*.45,-rr*.15);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ff5a36';ctx.beginPath();ctx.moveTo(-rr*.42,-rr*.35);ctx.lineTo(-rr*.62,-rr*1.18);ctx.lineTo(-rr*.12,-rr*.75);ctx.lineTo(0,-rr*1.42);ctx.lineTo(rr*.12,-rr*.75);ctx.lineTo(rr*.62,-rr*1.18);ctx.lineTo(rr*.42,-rr*.35);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#ffe18b';ctx.lineWidth=rr*.09;ctx.beginPath();ctx.moveTo(-rr*.55,rr*.45);ctx.lineTo(-rr*.9,rr*1.05);ctx.lineTo(-rr*.3,rr*.78);ctx.moveTo(rr*.55,rr*.45);ctx.lineTo(rr*.9,rr*1.05);ctx.lineTo(rr*.3,rr*.78);ctx.stroke();
 }else if(currentWorld===1){ // GLACIAL LEVIATHAN: crystal fins and a crown of ice blades
  ctx.beginPath();ctx.moveTo(-rr*.35,-rr*.2);ctx.lineTo(-rr*1.7,-rr*1.25);ctx.lineTo(-rr*1.35,-rr*.25);ctx.lineTo(-rr*1.8,rr*.25);ctx.lineTo(-rr*.6,rr*.55);ctx.lineTo(-rr*.28,rr*.9);ctx.lineTo(0,rr*.55);ctx.lineTo(rr*.28,rr*.9);ctx.lineTo(rr*.6,rr*.55);ctx.lineTo(rr*1.8,rr*.25);ctx.lineTo(rr*1.35,-rr*.25);ctx.lineTo(rr*1.7,-rr*1.25);ctx.lineTo(rr*.35,-rr*.2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#eaffff';for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(k*rr*.25,-rr*.55);ctx.lineTo(k*rr*.25-rr*.14,-rr*1.25-Math.abs(k)*rr*.05);ctx.lineTo(k*rr*.25+rr*.14,-rr*.55);ctx.closePath();ctx.fill();}
 }else if(currentWorld===2){ // WORLDROOT COLOSSUS: branching antlers, vines and leaf-blades
  ctx.beginPath();ctx.moveTo(-rr*.4,-rr*.25);ctx.lineTo(-rr*1.75,-rr*1.1);ctx.lineTo(-rr*1.35,-rr*.25);ctx.lineTo(-rr*1.55,rr*.55);ctx.lineTo(-rr*.62,rr*.35);ctx.lineTo(-rr*.3,rr*.85);ctx.lineTo(0,rr*.5);ctx.lineTo(rr*.3,rr*.85);ctx.lineTo(rr*.62,rr*.35);ctx.lineTo(rr*1.55,rr*.55);ctx.lineTo(rr*1.35,-rr*.25);ctx.lineTo(rr*1.75,-rr*1.1);ctx.lineTo(rr*.4,-rr*.25);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.strokeStyle='#baff9f';ctx.lineWidth=rr*.055;ctx.beginPath();ctx.moveTo(-rr*.38,-rr*.2);ctx.lineTo(-rr*.8,-rr*1.25);ctx.lineTo(-rr*.78,-rr*.82);ctx.moveTo(-rr*.8,-rr*1.25);ctx.lineTo(-rr*1.12,-rr*1.1);ctx.moveTo(rr*.38,-rr*.2);ctx.lineTo(rr*.8,-rr*1.25);ctx.lineTo(rr*.78,-rr*.82);ctx.moveTo(rr*.8,-rr*1.25);ctx.lineTo(rr*1.12,-rr*1.1);ctx.stroke();
 }else{ // EVENT EATER: fractured wings, orbiting shards and void tendrils
  for(let k=0;k<4;k++){const a=k*Math.PI/2+performance.now()*.00025;ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(-rr*.3,-rr*.2);ctx.lineTo(-rr*.9,-rr*1.55);ctx.lineTo(-rr*.48,-rr*1.25);ctx.lineTo(0,-rr*1.75);ctx.lineTo(rr*.22,-rr*.6);ctx.lineTo(rr*.55,-rr*.2);ctx.lineTo(rr*.3,rr*.42);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
 }
 ctx.shadowBlur=0;
}
ctx.rotate(-b.spin*.7);ctx.fillStyle=b.isFinalBoss?'#180515':'#020208';ctx.beginPath();ctx.arc(0,0,b.r,0,Math.PI*2);ctx.fill();if(b.isFinalBoss){ctx.strokeStyle='#ff5da8';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,b.r*.68,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffb6df';ctx.beginPath();ctx.arc(0,0,b.r*.22,0,Math.PI*2);ctx.fill();}ctx.strokeStyle=wc.accent;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r+2,0,Math.PI*2);ctx.stroke();
}
if((b.shieldHp||0)>0){const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(b.shieldPulse||0));ctx.globalAlpha=.72+shieldPulse*.25;ctx.strokeStyle=b.isFinalBoss?'#ff79c6':'#a8f6ff';ctx.fillStyle=b.isFinalBoss?'rgba(255,121,198,.08)':'rgba(168,246,255,.08)';ctx.lineWidth=3;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18+shieldPulse*12;ctx.beginPath();ctx.arc(0,0,b.r+12+shieldPulse*3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([4,5]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,b.r+19+shieldPulse*3,performance.now()*.001,performance.now()*.001+Math.PI*1.65);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;ctx.shadowBlur=8;ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r+27,-Math.PI/2,Math.PI*1.5);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,b.r+27,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,b.shieldHp/Math.max(1,b.shieldMax||1))));ctx.stroke();}ctx.restore();drawElementalEffectIcons(b);let bw=b.isFinalBoss?150:b.elite?110:90;ctx.fillStyle='#25213c';ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw,5);ctx.fillStyle=wc.accent;ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw*Math.max(0,b.hp/b.maxHp),5);if((b.aetherRendStacks||0)>0){ctx.save();ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=8;ctx.fillText(`◉ REND ${b.aetherRendStacks}/10`,b.x,b.y-b.r-53);ctx.restore();}if(b.isFinalBoss&&(b.bossPhase||1)===2){const breakW=bw,breakY=b.y-b.r-19,breakRatio=Math.max(0,Math.min(1,(b.breakHp??b.breakMaxHp)/Math.max(1,b.breakMaxHp)));ctx.fillStyle='#262b39';ctx.fillRect(b.x-breakW/2,breakY,breakW,5);ctx.fillStyle='#ffffff';ctx.fillRect(b.x-breakW/2,breakY,breakW*breakRatio,5);if((b.breakStun||0)>0){ctx.save();ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.shadowBlur=18;ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,b.r+26+Math.sin(performance.now()*.02)*3,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffffff';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('CORE BROKEN · '+b.breakStun.toFixed(1)+'s',b.x,b.y-b.r-47);ctx.restore();}}ctx.fillStyle='#b9a8d9';ctx.font='11px Relay,monospace';ctx.textAlign='center';ctx.fillText(b.isFinalBoss?'FINAL BOSS · '+world().boss:b.elite?world().name+' ELITE WELL':world().name+' WELL',b.x,b.y-b.r-34);ctx.fillStyle=b.elite?'#ff9acb':'#c7adff';ctx.font='10px Relay,monospace';ctx.fillText(b.isFinalBoss?'FINAL ENCOUNTER · DEFEAT TO ADVANCE':'EXPANDING · '+Math.round(b.dangerRadius||172)+' DANGER',b.x,b.y-b.r-48)}
if(state==='playing'&&['defense','escort'].includes(roomType)&&defenseShip){const sh=defenseShip;ctx.save();ctx.translate(sh.x,sh.y);ctx.shadowColor='#72f6ff';ctx.shadowBlur=14;ctx.fillStyle='#162d45';ctx.strokeStyle='#8cecff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(27,0);ctx.lineTo(14,18);ctx.lineTo(-14,18);ctx.lineTo(-27,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#d9fbff';ctx.fillRect(-7,-5,14,12);ctx.restore();ctx.fillStyle='#22283d';ctx.fillRect(sh.x-32,sh.y-36,64,5);ctx.fillStyle=sh.hp/sh.maxHp>.5?'#72f6ff':'#ff709d';ctx.fillRect(sh.x-32,sh.y-36,64*Math.max(0,sh.hp/sh.maxHp),5);ctx.fillStyle='#d8f8ff';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText(roomType==='escort'?'EVACUATION SHIP':'DEFENSE SHIP',sh.x,sh.y-43);if(roomType==='escort'&&escortRoute){const next=escortRoute.points[escortRoute.index];if(next){ctx.save();ctx.strokeStyle='#83ffc5';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(sh.x,sh.y);ctx.lineTo(next.x,next.y);ctx.stroke();ctx.restore();ctx.fillStyle='#83ffc5';ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillText(`WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length}`,W/2,40);}}}if(state==='playing'&&roomType==='multiObjective'){for(const node of objectiveNodes){ctx.save();ctx.translate(node.x,node.y);ctx.strokeStyle=node.captured?'#83ffc5':node.color;ctx.fillStyle=node.captured?'#83ffc533':node.color+'22';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,node.r+5,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(0,0,node.r, -Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,node.progress/9));ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle=node.captured?'#83ffc5':'#e9f3ff';ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(node.captured?'✓':node.label,0,0);ctx.restore();}}if(state==='playing'&&roomType==='lockdown'&&keyMaze){ctx.save();ctx.fillStyle='rgba(7,12,30,.96)';ctx.strokeStyle='#6578a8';ctx.lineWidth=1.5;ctx.shadowColor='#7d91cb';ctx.shadowBlur=7;for(const wall of keyMaze.walls){ctx.fillRect(wall.x,wall.y,wall.w,wall.h);ctx.strokeRect(wall.x+.75,wall.y+.75,wall.w-1.5,wall.h-1.5);ctx.strokeStyle='rgba(172,194,255,.22)';ctx.beginPath();ctx.moveTo(wall.x+4,wall.y+4);ctx.lineTo(wall.x+wall.w-4,wall.y+wall.h-4);ctx.moveTo(wall.x+wall.w-4,wall.y+4);ctx.lineTo(wall.x+4,wall.y+wall.h-4);ctx.stroke();ctx.strokeStyle='#6578a8';}ctx.restore();ctx.fillStyle='#ffe38a';ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillText('KEY MAZE · FIND ALL 3 ACCESS KEYS',W/2,24);for(const key of keyNodes){if(key.collected)continue;const pulse=.5+.5*Math.sin(performance.now()*.006+key.index);ctx.save();ctx.translate(key.x,key.y);ctx.rotate(performance.now()*.001*(key.index%2?1:-1));ctx.shadowColor='#ffe38a';ctx.shadowBlur=9+pulse*7;ctx.fillStyle='#ffe38a';ctx.strokeStyle='#fff2bd';ctx.beginPath();ctx.moveTo(0,-key.r);ctx.lineTo(key.r*.65,0);ctx.lineTo(0,key.r);ctx.lineTo(-key.r*.65,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}}if(state==='playing'&&roomType==='challenge'&&challengeModifier){ctx.fillStyle='#ff9b79';ctx.textAlign='center';ctx.font='bold 11px monospace';ctx.fillText(`HIGH-RISK CONTRACT · ${challengeModifier.name} · +${challengeModifier.bonusShards} SHARDS`,W/2,H-40);}if(state==='playing'&&roomType==='cargo'&&cargoRoute){const drawDock=(pt,label,color)=>{const pulse=.5+.5*Math.sin(performance.now()*.006+(label.startsWith('B')?Math.PI:0));ctx.save();ctx.translate(pt.x,pt.y);ctx.globalAlpha=.68+.32*pulse;ctx.shadowColor=color;ctx.shadowBlur=8+14*pulse;ctx.scale(1+.09*pulse,1+.09*pulse);ctx.strokeStyle=color;ctx.fillStyle=color+'22';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-18,-10);ctx.lineTo(18,-10);ctx.lineTo(13,12);ctx.lineTo(-13,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.fillRect(-7,-6,14,12);ctx.restore();ctx.save();ctx.globalAlpha=.72+.28*pulse;ctx.shadowColor=color;ctx.shadowBlur=6+10*pulse;ctx.fillStyle=color;ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText(label,pt.x,pt.y-23);ctx.restore()};drawDock(cargoRoute.from,`${cargoRoute.fromLabel} · ${cargoRoute.picked?'LOADED':'PICKUP'}`,cargoRoute.picked?'#83ffc5':'#ffe38a');drawDock(cargoRoute.to,`${cargoRoute.toLabel} · DELIVERY`,cargoRoute.picked?'#72f6ff':'#71819e');ctx.fillStyle='#d9f9ff';ctx.font='bold 10px monospace';ctx.textAlign='center';if(cargoRoute.picked){ctx.save();ctx.strokeStyle='#83ffc5';ctx.setLineDash([5,6]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(cargoRoute.to.x,cargoRoute.to.y);ctx.stroke();ctx.restore()}}

function drawEnemyCreatureBody(e,target,spriteMode=false){
 const ctx=target;
 const color=e.slow>0?'#8cecff':(e.color||'#93a8ff'),role=e.role||'chaser',worldIndex=Math.max(0,currentWorld),now=performance.now()*.001;
 const dark=['#5c1c2b','#174565','#174b36','#28123f'][worldIndex]||'#17152b';
 const light=['#ffd08a','#d4fbff','#d5ff9d','#ffd2ff'][worldIndex]||'#dce7ff';
 const px=Math.max(2,Math.round(e.r/4)),r=e.r;
 ctx.save();ctx.translate(spriteMode?target.canvas.width/2:Math.round(e.x),spriteMode?target.canvas.height/2:Math.round(e.y));ctx.rotate((role==='runner'||role==='hunter'?Math.sin(now*4+(e.x||0))*.08:0));
 ctx.shadowColor=color;ctx.shadowBlur=e.isMiniBoss?12:5;ctx.fillStyle=color;ctx.strokeStyle=light;ctx.lineWidth=Math.max(1,px*.55);ctx.lineJoin='miter';
 const poly=pts=>{ctx.beginPath();ctx.moveTo(pts[0][0]*r,pts[0][1]*r);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]*r,pts[i][1]*r);ctx.closePath();ctx.fill();ctx.stroke();};
 const spike=(x1,y1,x2,y2,x3,y3)=>poly([[x1,y1],[x2,y2],[x3,y3]]);
 if(e.isMiniBoss){
   const pulse=.5+.5*Math.sin(now*3.2),wing=1+pulse*.12;
   ctx.shadowBlur=22;ctx.shadowColor=color;
   if(worldIndex===0){ // Cinder Juggernaut: unmistakable fire-dragon silhouette
     poly([[-.42,-.48],[-1.25,-1.15],[-1.05,-.35],[-1.42,.18],[-.72,.04],[-.45,.58],[0,.82],[.45,.58],[.72,.04],[1.42,.18],[1.05,-.35],[1.25,-1.15],[.42,-.48],[.18,-.9],[-.18,-.9]]);
     poly([[-.34,-.5],[-.48,-1.28],[-.12,-.95],[0,-1.48],[.22,-.98],[.52,-1.2],[.36,-.48],[.55,-.05],[.22,.35],[-.22,.35],[-.55,-.05]]);
     ctx.fillStyle='#ffdf87';ctx.beginPath();ctx.moveTo(-r*.12,-r*.48);ctx.lineTo(0,-r*.08);ctx.lineTo(r*.12,-r*.48);ctx.closePath();ctx.fill();
     ctx.fillStyle='#fff3bc';ctx.fillRect(-r*.34,-r*.22,r*.16,r*.11);ctx.fillRect(r*.18,-r*.22,r*.16,r*.11);
     ctx.strokeStyle='#ffdb72';ctx.lineWidth=px*1.3;ctx.beginPath();ctx.moveTo(-r*.25,r*.45);ctx.lineTo(-r*.7,r*.95);ctx.lineTo(-r*.22,r*.72);ctx.moveTo(r*.25,r*.45);ctx.lineTo(r*.7,r*.95);ctx.lineTo(r*.22,r*.72);ctx.stroke();
   }else if(worldIndex===1){ // Cryo Warden: armoured ice leviathan with crystal crown
     poly([[-.28,-.45],[-.7,-1.28],[-.16,-.88],[0,-1.52],[.2,-.88],[.7,-1.28],[.3,-.42],[.95,-.1],[.65,.7],[.22,.95],[0,.6],[-.22,.95],[-.65,.7],[-.95,-.1]]);
     for(let k=-1;k<=1;k++){ctx.fillStyle=k===0?'#f2ffff':'#a5f4ff';poly([[k*.34,-.45],[k*.62,-.98],[k*.48,-.22]]);}
     ctx.strokeStyle='#efffff';ctx.lineWidth=px;ctx.beginPath();ctx.moveTo(-r*.75,0);ctx.lineTo(-r*1.35,-r*.25);ctx.lineTo(-r*.95,r*.48);ctx.moveTo(r*.75,0);ctx.lineTo(r*1.35,-r*.25);ctx.lineTo(r*.95,r*.48);ctx.stroke();
     ctx.fillStyle='#eaffff';ctx.fillRect(-r*.3,-r*.12,r*.18,r*.13);ctx.fillRect(r*.12,-r*.12,r*.18,r*.13);
   }else if(worldIndex===2){ // Verdant Executioner: antlered thorn titan
     poly([[-.48,-.4],[-1.05,-1.2],[-.88,-.52],[-1.35,-.72],[-.92,-.12],[-1.1,.55],[-.5,.35],[-.2,.88],[0,.55],[.2,.88],[.5,.35],[1.1,.55],[.92,-.12],[1.35,-.72],[.88,-.52],[1.05,-1.2],[.48,-.4]]);
     ctx.strokeStyle='#baff9f';ctx.lineWidth=px*1.5;ctx.beginPath();ctx.moveTo(-r*.3,-r*.5);ctx.lineTo(-r*.7,-r*1.2);ctx.lineTo(-r*.72,-r*.85);ctx.moveTo(r*.3,-r*.5);ctx.lineTo(r*.7,-r*1.2);ctx.lineTo(r*.72,-r*.85);ctx.moveTo(-r*.5,r*.18);ctx.quadraticCurveTo(-r*1.35,r*.35,-r*1.12,r*.92);ctx.moveTo(r*.5,r*.18);ctx.quadraticCurveTo(r*1.35,r*.35,r*1.12,r*.92);ctx.stroke();
     ctx.fillStyle='#d5ff9d';ctx.beginPath();ctx.ellipse(0,0,r*.24,r*.38,0,0,Math.PI*2);ctx.fill();
     ctx.fillStyle='#efffd0';ctx.fillRect(-r*.3,-r*.2,r*.16,r*.1);ctx.fillRect(r*.14,-r*.2,r*.16,r*.1);
   }else{ // Rift Colossus: fractured eldritch crown and floating void shards
     for(let k=0;k<4;k++){const a=k*Math.PI/2+now*.18;ctx.save();ctx.rotate(a);poly([[-.32,-.42],[-.82,-1.25],[-.48,-1.08],[-.12,-1.48],[.1,-.72],[.5,-.35],[.42,.38],[0,.62],[-.42,.38]]);ctx.restore();}
     ctx.strokeStyle='#ff9bdd';ctx.lineWidth=px;for(let k=0;k<4;k++){const a=k*Math.PI/2-now*.3;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);ctx.lineTo(Math.cos(a)*r*1.42,Math.sin(a)*r*1.42);ctx.lineTo(Math.cos(a+.3)*r*1.15,Math.sin(a+.3)*r*1.15);ctx.stroke();}
     ctx.fillStyle='#fff0ff';ctx.beginPath();ctx.moveTo(0,-r*.42);ctx.lineTo(r*.2,0);ctx.lineTo(0,r*.4);ctx.lineTo(-r*.2,0);ctx.closePath();ctx.fill();
   }
   // Animated appendages make minibosses read as living, dangerous creatures rather than a core with a label.
   ctx.save();ctx.shadowBlur=14;ctx.shadowColor=color;ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';
   const tendrils=worldIndex===0?4:worldIndex===1?3:worldIndex===2?5:6;
   for(let t=0;t<tendrils;t++){
     const side=t%2===0?-1:1,slot=Math.floor(t/2),baseX=side*r*(.42+slot*.12),baseY=r*(.05+slot*.22);
     const sway=Math.sin(now*3.5+t*1.7)*r*.28,reach=r*(.62+(slot%3)*.18);
     ctx.lineWidth=Math.max(1.5,px*(worldIndex===3?1.05:.8));
     ctx.beginPath();ctx.moveTo(baseX,baseY);
     ctx.bezierCurveTo(baseX+side*reach*.4,baseY+sway,baseX+side*reach*.65,baseY-sway-reach*.25,baseX+side*(reach+sway*.35),baseY+side*Math.cos(now*2+t)*r*.45);
     ctx.stroke();
     const tipX=baseX+side*(reach+sway*.35),tipY=baseY+side*Math.cos(now*2+t)*r*.45;
     ctx.fillStyle=worldIndex===0?'#ffe18b':worldIndex===1?'#eaffff':worldIndex===2?'#caff9d':'#ffb5f1';
     ctx.beginPath();ctx.moveTo(tipX,tipY);ctx.lineTo(tipX-side*px*1.8,tipY-px*2);ctx.lineTo(tipX-side*px*.5,tipY+px*2.2);ctx.closePath();ctx.fill();
   }
   // World-specific face/core glow, plus a pulsing outer threat ring.
   ctx.globalAlpha=.72+.2*Math.sin(now*4);ctx.lineWidth=px;
   ctx.strokeStyle=worldIndex===0?'#ff9b58':worldIndex===1?'#a5f4ff':worldIndex===2?'#aaff7b':'#f28cff';
   ctx.beginPath();ctx.arc(0,0,r*(1.18+.05*Math.sin(now*3)),0,Math.PI*2);ctx.stroke();ctx.restore();
   // Shared boss markings, glowing eyes and a clear elite silhouette.
   ctx.shadowBlur=0;ctx.strokeStyle=light;ctx.lineWidth=px*1.2;ctx.beginPath();ctx.arc(0,0,r*.56,0,Math.PI*2);ctx.stroke();
 }else if(role==='tank'){
   poly([[-.72,-.48],[-.42,-.92],[.42,-.92],[.72,-.48],[.86,.35],[.4,.85],[-.4,.85],[-.86,.35]]);
   ctx.fillStyle=dark;ctx.fillRect(-r*.48,-r*.25,r*.96,r*.5);ctx.fillStyle=light;
   ctx.fillRect(-r*.32,-r*.12,r*.18,r*.12);ctx.fillRect(r*.14,-r*.12,r*.18,r*.12);
   ctx.strokeStyle=dark;ctx.lineWidth=px;ctx.strokeRect(-r*.62,-r*.58,r*1.24,r*1.16);
   for(let k=-1;k<=1;k++)spike(k*.38,-.72,k*.38,-1.18,k*.18,-.76);
 }else if(role==='shooter'){
   poly([[-.15,-1],[.72,-.48],[.72,.48],[-.15,1],[-.7,.45],[-.7,-.45]]);
   ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,0,r*.48,0,Math.PI*2);ctx.fill();ctx.strokeStyle=light;ctx.stroke();
   ctx.fillStyle=light;ctx.fillRect(-r*.12,-r*.18,r*.58,r*.36);ctx.fillStyle=dark;ctx.fillRect(r*.1,-r*.08,r*.42,r*.16);
   for(let k=0;k<3;k++){ctx.globalAlpha=.75;ctx.fillStyle=light;ctx.fillRect(-r*.8,(k-1)*r*.34,px*1.5,px*1.5);}ctx.globalAlpha=1;
 }else if(role==='artillery'){
   poly([[0,-1], [.48,-.45],[.9,-.2],[.62,.18],[.65,.72],[0,.48],[-.65,.72],[-.62,.18],[-.9,-.2],[-.48,-.45]]);
   ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,-r*.1,r*.38,0,Math.PI*2);ctx.fill();ctx.strokeStyle=light;ctx.stroke();
   ctx.strokeStyle=light;ctx.lineWidth=px*1.3;ctx.beginPath();ctx.moveTo(0,-r*.18);ctx.lineTo(r*.8,-r*.82);ctx.stroke();
   ctx.fillStyle=light;ctx.fillRect(r*.58,-r*.96,r*.38,px*1.5);
 }else if(role==='runner'||role==='hunter'){
   poly([[-.15,-1],[.42,-.32],[.92,-.12],[.35,.18],[.7,.82],[0,.55],[-.7,.95],[-.42,.2],[-.88,-.2],[-.35,-.32]]);
   ctx.fillStyle=dark;ctx.fillRect(-r*.22,-r*.22,r*.68,r*.25);ctx.fillStyle=light;ctx.fillRect(r*.12,-r*.18,r*.24,r*.12);
   spike(-.3,.35,-.85,.8,-.32,.58);spike(.25,.15,.85,.58,.3,.45);
 }else if(role==='rammer'){
   poly([[-.95,-.45],[-.48,-.75],[.2,-.7],[.68,-.38],[1,0],[.68,.38],[.2,.7],[-.48,.75],[-.95,.45],[-.68,0]]);
   spike(.35,-.45,1.2,-.75,.72,-.12);spike(.35,.45,1.2,.75,.72,.12);
   ctx.fillStyle=dark;ctx.fillRect(-r*.35,-r*.2,r*.68,r*.4);ctx.fillStyle=light;ctx.fillRect(-r*.2,-r*.08,r*.45,px*1.5);
 }else if(role==='warden'){
   poly([[0,-1],[.62,-.62],[.82,0],[.62,.62],[0,1],[-.62,.62],[-.82,0],[-.62,-.62]]);
   ctx.fillStyle=dark;ctx.beginPath();ctx.arc(0,0,r*.53,0,Math.PI*2);ctx.fill();ctx.strokeStyle=light;ctx.stroke();
   ctx.strokeStyle=light;ctx.lineWidth=px;ctx.beginPath();ctx.moveTo(-r*.32,0);ctx.lineTo(0,-r*.3);ctx.lineTo(r*.32,0);ctx.lineTo(0,r*.3);ctx.closePath();ctx.stroke();
   ctx.fillStyle=light;ctx.fillRect(-px,-r*.15,px*2,px*2);
 }else{
   poly([[0,-1],[.34,-.42],[.95,-.35],[.52,.12],[.68,.78],[0,.48],[-.68,.78],[-.52,.12],[-.95,-.35],[-.34,-.42]]);
   ctx.fillStyle=dark;ctx.fillRect(-r*.43,-r*.2,r*.86,r*.42);ctx.fillStyle=light;ctx.fillRect(-r*.3,-r*.08,r*.2,px*1.4);ctx.fillRect(r*.1,-r*.08,r*.2,px*1.4);
 }
 // Each world gets a different visual signature, not just a palette swap.
 ctx.shadowBlur=0;ctx.strokeStyle=light;ctx.lineWidth=px;
 if(worldIndex===0){ // scorched: magma seams and horned crown
   ctx.strokeStyle='#ffcf79';ctx.beginPath();ctx.moveTo(-r*.22,-r*.45);ctx.lineTo(-r*.02,-r*.08);ctx.lineTo(-r*.22,r*.22);ctx.moveTo(r*.2,-r*.3);ctx.lineTo(r*.02,r*.08);ctx.stroke();
   if(role!=='artillery') {spike(-.35,-.58,-.58,-1.12,-.18,-.7);spike(.35,-.58,.58,-1.12,.18,-.7);}
 }else if(worldIndex===1){ // cryo: crystalline fins
   ctx.strokeStyle='#d4fbff';ctx.fillStyle='#83eaff';spike(-.5,-.35,-1.05,-.88,-.55,-.08);spike(.5,-.35,1.05,-.88,.55,-.08);
   ctx.fillStyle='#efffff';ctx.fillRect(-px,-r*.55,px*2,px*2);
 }else if(worldIndex===2){ // verdant: thorns and a glowing seed-core
   ctx.strokeStyle='#b8ff9d';ctx.fillStyle='#9df0b1';spike(-.35,-.5,-.85,-.95,-.2,-.66);spike(.35,.5,.85,.95,.2,.66);
   ctx.fillStyle='#163e2d';ctx.beginPath();ctx.ellipse(0,0,r*.22,r*.34,-.35,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d5ff9d';ctx.stroke();
 }else{ // event horizon: fractured void halo
   ctx.strokeStyle='#ff9bdd';ctx.beginPath();ctx.arc(0,0,r+px*2,now,-now+Math.PI*1.4);ctx.stroke();ctx.strokeStyle='#d6a6ff';ctx.beginPath();ctx.moveTo(-r*.7,-r*.7);ctx.lineTo(r*.7,r*.7);ctx.moveTo(r*.7,-r*.7);ctx.lineTo(-r*.7,r*.7);ctx.stroke();
 }
 ctx.restore();
}
// Cache static standard-enemy bodies; animated overlays and special enemies stay live.

function drawEnemyCreature(e){
 const role=e.role||'chaser',worldIndex=Math.max(0,currentWorld);
 const strip=e.isMiniBoss?coreMedia.bosses?.[worldIndex]:coreMedia.drones?.get(role);
 if(strip){
  const size=Math.round(e.r*(e.isMiniBoss?2.45:2.9));
  const x=Math.round(e.x-size/2),y=Math.round(e.y-size/2);
  drawFrame(ctx,strip,frameNumber(combatVisuals.time,10,reducedMotion.matches||e.frozen>0),x,y,size);
  if(e.isMiniBoss)return;
  // Reinstate the world and slow-status colors along the drone's visor.
  ctx.fillStyle=e.slow>0?'#8cecff':e.color;
  const eye=Math.max(2,Math.round(e.r*.25));
  ctx.fillRect(Math.round(e.x)-eye*2,Math.round(e.y),eye,2);
  ctx.fillRect(Math.round(e.x)+eye,Math.round(e.y),eye,2);
  return;
 }
 if(e.isMiniBoss||role==='runner'||role==='hunter'||worldIndex===3){
  drawEnemyCreatureBody(e,ctx,false);return;
 }
 const radius=Math.max(2,Math.round(e.r||8));
 const color=e.slow>0?'#8cecff':(e.color||'#93a8ff');
 const key=[worldIndex,role,radius,color].join('|');
 let sprite=enemyBodySpriteCache.get(key);
 if(!sprite){
  const size=Math.ceil(radius*4.2),canvas=document.createElement('canvas');
  canvas.width=size;canvas.height=size;
  const spriteCtx=canvas.getContext('2d');
  if(!spriteCtx){drawEnemyCreatureBody(e,ctx,false);return;}
  drawEnemyCreatureBody(e,spriteCtx,true);
  sprite=canvas;enemyBodySpriteCache.set(key,sprite);
  if(enemyBodySpriteCache.size>160)enemyBodySpriteCache.delete(enemyBodySpriteCache.keys().next().value);
 }
 ctx.drawImage(sprite,Math.round(e.x)-sprite.width/2,Math.round(e.y)-sprite.height/2);
}

for(const e of enemies){if(e.hp>0&&(e.stunned||0)>0){ctx.save();const spin=performance.now()*.006;ctx.strokeStyle='#ffe7a0';ctx.fillStyle='#fff3bd';ctx.shadowColor='#ffe7a0';ctx.shadowBlur=8;for(let si=0;si<3;si++){const a=spin+si*Math.PI*2/3,sx=e.x+Math.cos(a)*12,sy=e.y-e.r-13+Math.sin(a)*4;ctx.save();ctx.translate(sx,sy);ctx.rotate(a+performance.now()*.003);ctx.beginPath();ctx.moveTo(0,-4.5);ctx.lineTo(1.4,-1.4);ctx.lineTo(4.5,0);ctx.lineTo(1.4,1.4);ctx.lineTo(0,4.5);ctx.lineTo(-1.4,1.4);ctx.lineTo(-4.5,0);ctx.lineTo(-1.4,-1.4);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();}if(e.isElite&&e.hp>0){ctx.save();const pulse=.5+.5*Math.sin(performance.now()*.009+(e.x+e.y)*.01);ctx.strokeStyle='#ffb45f';ctx.shadowColor='#ff6b45';ctx.shadowBlur=9+pulse*8;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(e.x,e.y,e.r+5+pulse*2,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.role==='warden'&&e.hp>0){ctx.save();ctx.strokeStyle='#b8a0ff';ctx.globalAlpha=.45;ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(e.x,e.y,112,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.shieldHp>0){ctx.save();ctx.strokeStyle='#b8a0ff';ctx.shadowColor='#b8a0ff';ctx.shadowBlur=8;ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.role==='artillery'&&e.telegraph>0){ctx.save();ctx.globalAlpha=.25+.45*(1-e.telegraph/.9);ctx.strokeStyle=e.color||'#ffcf8a';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.aimX??player.x,e.aimY??player.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(e.aimX??player.x,e.aimY??player.y,12+Math.sin(performance.now()*.02)*3,0,Math.PI*2);ctx.stroke();ctx.restore();}if(e.role==='rammer'&&(e.chargeWindup>0||e.chargeTime>0)){ctx.save();ctx.globalAlpha=e.chargeWindup>0?.48:.7;ctx.strokeStyle='#ff6f8d';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.chargeX,e.chargeY);ctx.stroke();ctx.globalAlpha=.95;ctx.strokeStyle='#ffd4df';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.chargeX,e.chargeY);ctx.stroke();ctx.restore();}}for(const feather of featherTraps){ctx.save();const launching=feather.fromUltimate&&(feather.launchElapsed||0)<(feather.launchDuration||.38);if(feather.crystalZone&&!feather.homing&&!launching){const now=performance.now()*.001;for(const wave of (feather.waveRings||[])){ctx.save();ctx.globalAlpha=Math.max(0,wave.life/wave.maxLife)*.48;ctx.strokeStyle='#ffd8f0';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=5;ctx.lineWidth=1;ctx.beginPath();ctx.arc(feather.x,feather.y,wave.radius,0,Math.PI*2);ctx.stroke();ctx.restore();}const phase=now*4.2+feather.zoneAge*5+((feather.x+feather.y)%7),blink=.5+.5*Math.sin(phase),pulse=.5+.5*Math.sin(now*2.8+feather.zoneAge*4),radius=feather.zoneRadius*(.94+.045*pulse),fade=.48+.42*blink;ctx.save();ctx.globalAlpha=.045+.045*pulse;const haze=ctx.createRadialGradient(feather.x,feather.y,feather.zoneRadius*.12,feather.x,feather.y,feather.zoneRadius);haze.addColorStop(0,'#ffb9e9');haze.addColorStop(.72,'#ff9ed8');haze.addColorStop(1,'rgba(255,158,216,0)');ctx.fillStyle=haze;ctx.beginPath();ctx.arc(feather.x,feather.y,feather.zoneRadius,0,Math.PI*2);ctx.fill();ctx.globalAlpha=fade*.55;ctx.strokeStyle='#ffd8f0';ctx.shadowColor='#ffb9e9';ctx.shadowBlur=4+blink*5;ctx.lineWidth=.7+blink*.45;ctx.setLineDash([2.5,5]);ctx.lineDashOffset=-now*10;ctx.beginPath();ctx.arc(feather.x,feather.y,radius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=fade*.42;ctx.lineWidth=.65;ctx.shadowBlur=3;ctx.beginPath();ctx.arc(feather.x,feather.y,radius*(.78+.025*pulse),0,Math.PI*2);ctx.stroke();for(let k=0;k<3;k++){const a=-now*(.75+k*.12)+k*Math.PI*2/3+feather.zoneAge,orbit=radius*(.7+.035*Math.sin(now*3+k));const px=feather.x+Math.cos(a)*orbit,py=feather.y+Math.sin(a)*orbit;ctx.globalAlpha=(.22+.65*(.5+.5*Math.sin(phase+k*2.1)))*fade;ctx.fillStyle=k===1?'#fffaff':'#ffd8f0';ctx.shadowBlur=4;ctx.beginPath();ctx.arc(px,py,1+blink*.45,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=.5+.35*blink;ctx.fillStyle='#fff4fc';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(feather.x,feather.y,1.2+blink*.5,0,Math.PI*2);ctx.fill();ctx.restore();}const target=feather.targetCore&&blackHole&&!blackHole.inactive&&blackHole.hp>0?blackHole:enemies.find(e=>e.id===feather.targetId&&e.hp>0);if(launching){ctx.translate(feather.x,feather.y);const dx=feather.destinationX-feather.originX,dy=feather.destinationY-feather.originY;ctx.rotate(Math.atan2(dy,dx)+Math.PI/2);const t=Math.min(1,(feather.launchElapsed||0)/(feather.launchDuration||.38));ctx.globalAlpha=.85;ctx.strokeStyle='#ff9ed8';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=15;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(0,10+22*(1-t));ctx.stroke();ctx.globalAlpha=.65;for(let k=0;k<3;k++){const back=7+k*5;ctx.fillStyle=k===0?'#fff4fc':'#ff9ed8';ctx.beginPath();ctx.arc(-Math.sin(t*18+k)*2,-back,1.2-k*.2,0,Math.PI*2);ctx.fill();}}else if(feather.homing&&target){ctx.translate(feather.x,feather.y);ctx.rotate(Math.atan2(target.y-feather.y,target.x-feather.x)+Math.PI/2);}else{ctx.translate(feather.x,feather.y);ctx.rotate(-.6+feather.age*.18);}const shardPulse=.5+.5*Math.sin(performance.now()*.012+feather.age*2);ctx.globalAlpha=launching?1:feather.homing?.94:.58+.16*shardPulse;ctx.shadowColor='#ffb9ed';ctx.shadowBlur=launching?18:feather.homing?12:6;ctx.fillStyle='#ffbde9';ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(3.2,-3.5);ctx.lineTo(1.25,9);ctx.lineTo(0,12);ctx.lineTo(-1.5,8);ctx.lineTo(-3.1,-3.5);ctx.closePath();ctx.fill();ctx.fillStyle='#fff4fc';ctx.globalAlpha*=.88;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(.9,-2);ctx.lineTo(0,7);ctx.lineTo(-.8,-2);ctx.closePath();ctx.fill();ctx.strokeStyle='#fffaff';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(0,11);ctx.moveTo(0,-3);ctx.lineTo(2.5,-4);ctx.moveTo(0,2);ctx.lineTo(-1.8,1);ctx.stroke();ctx.restore();}for(let e of enemies){drawElementalEffectIcons(e);if((e.vineBound||0)>0&&e.hp>0){ctx.save();const pulse=.5+.18*Math.sin(performance.now()*.012);ctx.strokeStyle='#70e58a';ctx.shadowColor='#70e58a';ctx.shadowBlur=10;ctx.lineWidth=2.2;ctx.globalAlpha=.88;ctx.beginPath();ctx.arc(e.x,e.y,e.r+7+pulse*2,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.42;ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+12+pulse*2,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.restore();}if((e.lumineStacks||0)>0){ctx.save();ctx.strokeStyle='#ff9ed8';ctx.lineWidth=1.5;ctx.shadowColor='#ff9ed8';ctx.shadowBlur=7;ctx.beginPath();ctx.arc(e.x,e.y,e.r+4+(e.lumineStacks||0)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff0fa';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('✧'+e.lumineStacks,e.x,e.y-e.r-14);ctx.restore()}if(e.novaVuln>0){ctx.save();ctx.strokeStyle='#fff7cf';ctx.lineWidth=2;ctx.shadowColor='#fff0a6';ctx.shadowBlur=10;ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);ctx.restore()}drawEnemyCreature(e);ctx.fillStyle='#dce7ff';ctx.font=e.isMiniBoss?'12px Relay,monospace':'10px Relay,monospace';ctx.textAlign='center';ctx.fillText(e.type.toUpperCase(),e.x,e.y-e.r-(e.isMiniBoss?15:9));ctx.fillStyle='#111629';ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,e.isMiniBoss?68:e.r*2, e.isMiniBoss?5:2);ctx.fillStyle=e.isMiniBoss?'#ffbd67':'#ff759b';ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,(e.isMiniBoss?68:e.r*2)*Math.max(0,e.hp/e.maxHp),e.isMiniBoss?5:2);if((e.shieldHp||0)>0){ctx.fillStyle=e.isMiniBoss?'#a8f6ff':'#b8a0ff';ctx.fillRect(e.x-e.r,e.y-e.r-8,e.r*2*Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1)),2);ctx.save();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,e.r+17,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.shadowBlur=7;ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,e.r+17,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1))));ctx.stroke();ctx.restore();if(e.isMiniBoss){ctx.save();const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(e.shieldPulse||0));ctx.globalAlpha=.65+shieldPulse*.3;ctx.strokeStyle='#a8f6ff';ctx.fillStyle='rgba(168,246,255,.07)';ctx.shadowColor='#72dfff';ctx.shadowBlur=16+shieldPulse*10;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(e.x,e.y,e.r+8+shieldPulse*3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(e.x,e.y,e.r+14+shieldPulse*3,-performance.now()*.001,Math.PI*1.25-performance.now()*.001);ctx.stroke();ctx.restore();}}if(e.frozen>0){ctx.strokeStyle='#e5fdff';ctx.lineWidth=3;ctx.strokeRect(e.x-e.r-5,e.y-e.r-5,e.r*2+10,e.r*2+10);ctx.fillStyle='#d8fbff';ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillText('❄ FROZEN',e.x,e.y-e.r-24)}if((e.aetherRendStacks||0)>0){ctx.save();ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.fillStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=6;ctx.fillText(`◉ REND ${e.aetherRendStacks}/10`,e.x,e.y-e.r-25);ctx.restore();}if(e.slow>0||e.frozen>0){ctx.strokeStyle='#80eaff';ctx.lineWidth=2;ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);ctx.fillStyle='#0c3145';ctx.fillRect(e.x-24,e.y-e.r-20,48,9);ctx.fillStyle='#a8f4ff';ctx.font='9px monospace';ctx.textAlign='center';ctx.fillText(e.frozen>0?'❄ FROZEN '+e.frozen.toFixed(1)+'s':`❄ CHILL ${e.frostStacks||0}/5`,e.x,e.y-e.r-13)}if(e.burn>0){let flick=Math.floor(performance.now()/85)%2;ctx.strokeStyle=flick?'#ff4d2e':'#ff9c65';ctx.lineWidth=2;ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);ctx.fillStyle='#4b1720';ctx.fillRect(e.x-20,e.y-e.r-20,40,10);ctx.fillStyle='#d72638';ctx.fillRect(e.x-19,e.y-e.r-19,38,8);ctx.fillStyle='#fff2bd';ctx.font='9px monospace';ctx.textAlign='center';ctx.fillText(`BURN ${e.burn.toFixed(1)}s`,e.x,e.y-e.r-13);ctx.fillStyle=flick?'#ff4d2e':'#ff9c65';ctx.fillRect(e.x-3,e.y-e.r-8,3,4);ctx.fillRect(e.x+2,e.y-e.r-10,3,5)}}
for(const h of environmentHazards){ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.angle);ctx.shadowColor=h.kind==='comet'?'#ff805e':'#9db9d9';ctx.shadowBlur=h.kind==='comet'?17:8;if(h.kind==='comet'){const tail=ctx.createLinearGradient(-h.r*4,0,h.r,0);tail.addColorStop(0,'rgba(255,106,75,0)');tail.addColorStop(.65,'rgba(255,133,88,.24)');tail.addColorStop(1,'rgba(255,214,158,.9)');ctx.strokeStyle=tail;ctx.lineWidth=h.r*1.05;ctx.beginPath();ctx.moveTo(-h.r*4,0);ctx.lineTo(h.r*.4,0);ctx.stroke();ctx.fillStyle='#ff8b64';ctx.beginPath();ctx.arc(0,0,h.r*.72,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe0b0';ctx.beginPath();ctx.arc(h.r*.15,-h.r*.12,h.r*.35,0,Math.PI*2);ctx.fill();}else{ctx.fillStyle='#7188a8';ctx.strokeStyle='#c5d7ef';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-h.r,-h.r*.35);ctx.lineTo(-h.r*.25,-h.r);ctx.lineTo(h.r*.85,-h.r*.55);ctx.lineTo(h.r,h.r*.25);ctx.lineTo(h.r*.15,h.r);ctx.lineTo(-h.r*.8,h.r*.55);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#dbe6f3';ctx.globalAlpha=.6;ctx.fillRect(-h.r*.2,-h.r*.4,h.r*.45,h.r*.25);}ctx.restore();}for(const arc of lightningArcs){ctx.save();ctx.globalAlpha=Math.max(0,arc.life/arc.maxLife);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#ffe875';ctx.shadowColor='#fff2a8';ctx.shadowBlur=7;ctx.lineWidth=3;ctx.beginPath();arc.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.strokeStyle='#ffffff';ctx.shadowBlur=2;ctx.lineWidth=1;ctx.beginPath();arc.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();
 const first=arc.pts[0], end=arc.pts[arc.pts.length-1];
 combatVisuals.streak(ctx,'flash',first.x,first.y,end.x,end.y,arc.life/arc.maxLife);
}
for(const o of xpDrops){
 ctx.save();
 ctx.globalAlpha=Math.min(1,o.life);
 const size=o.r*3+(reducedMotion.matches?0:Math.sin(o.pulse)*1.2);
 if(!drawIcon(ctx,'cube',o.x,o.y,size)){
  ctx.translate(o.x,o.y);ctx.rotate(o.pulse*.25);
  ctx.fillStyle='#ff79b8';ctx.fillRect(-o.r,-o.r,o.r*2,o.r*2);
  ctx.fillStyle='#fff0fa';ctx.fillRect(-1,-1,2,2);
 }
 ctx.restore();
}
for(const beam of lasers){const fade=Math.max(0,beam.life/beam.maxLife),x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length,sideBeam=!!beam.isSideCannon;ctx.save();ctx.lineCap='round';if(beam.coreId==='nova'){
// Nova beam: ring-matched orange halo, dark channel, and a traveling energy pulse.
const progress=1-fade,beamLength=Math.max(1,beam.length);
ctx.globalAlpha=(.13+.08*fade);ctx.strokeStyle='#fff0a6';ctx.lineWidth=sideBeam?8:22;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=.76+.18*fade;ctx.strokeStyle='#ffad52';ctx.lineWidth=sideBeam?4:11;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=1;ctx.strokeStyle='#160b05';ctx.lineWidth=sideBeam?2.2:5.5;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=.9;ctx.strokeStyle='#ffd29a';ctx.lineWidth=sideBeam?.65:1.1;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();
// A short, smoothly moving highlight travels down the beam instead of leaving a static hard stripe.
if(!sideBeam&&beamLength>30){
 const dashLength=Math.min(beamLength*.16,Math.max(18,beamLength*.09));
 ctx.globalAlpha=.9*fade+.12;ctx.strokeStyle='#ffe0b0';ctx.lineWidth=2.1;
 ctx.setLineDash([dashLength,beamLength+dashLength]);ctx.lineDashOffset=-progress*(beamLength+dashLength);
 ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);
}
ctx.globalAlpha=.9;ctx.fillStyle='#ffb45e';ctx.beginPath();ctx.arc(beam.x,beam.y,sideBeam?2:3,0,Math.PI*2);ctx.fill();
}else{const beamColor=sideBeam?'#d2a0ff':'#9a42ff';ctx.globalAlpha=(sideBeam?.12:.2)+(sideBeam?.14:.22)*fade;ctx.strokeStyle=beamColor;ctx.shadowColor=beamColor;ctx.shadowBlur=sideBeam?12:24;ctx.lineWidth=sideBeam?9:18;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=(sideBeam?.5:.65)+(sideBeam?.25:.3)*fade;ctx.strokeStyle=beamColor;ctx.shadowBlur=sideBeam?8:15;ctx.lineWidth=sideBeam?4:8;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.globalAlpha=1;ctx.strokeStyle=sideBeam?'#ead2ff':'#c78aff';ctx.shadowBlur=sideBeam?4:8;ctx.lineWidth=sideBeam?1.8:4;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle='#fff2ff';ctx.shadowBlur=sideBeam?3:7;ctx.lineWidth=sideBeam?.7:1.4;ctx.beginPath();ctx.moveTo(beam.x,beam.y);ctx.lineTo(x2,y2);ctx.stroke();ctx.fillStyle='#fff';ctx.shadowBlur=sideBeam?7:14;ctx.beginPath();ctx.arc(beam.x,beam.y,sideBeam?2:3.5,0,Math.PI*2);ctx.fill();}ctx.restore()}for(const trail of dashTrails){const fade=Math.max(0,trail.life/trail.max),length=142,perpX=-trail.dy,perpY=trail.dx,phase=(performance.now()*.006)+(trail.phase||0),wave=Math.sin(phase)*9,tx=trail.x-trail.dx*length,ty=trail.y-trail.dy*length;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const grad=ctx.createLinearGradient(tx,ty,trail.x,trail.y);grad.addColorStop(0,trail.color+'00');grad.addColorStop(.42,trail.color+'22');grad.addColorStop(1,trail.color+'99');ctx.globalAlpha=fade*.52;ctx.strokeStyle=grad;ctx.shadowColor=trail.color;ctx.shadowBlur=9;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(tx,ty);ctx.bezierCurveTo(tx+trail.dx*length*.38+perpX*wave,ty+trail.dy*length*.38+perpY*wave,trail.x-trail.dx*length*.3-perpX*wave*.65,trail.y-trail.dy*length*.3-perpY*wave*.65,trail.x,trail.y);ctx.stroke();ctx.globalAlpha=fade*.35;ctx.shadowBlur=4;ctx.strokeStyle=trail.color;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(tx+perpX*2,ty+perpY*2);ctx.bezierCurveTo(tx+trail.dx*length*.38+perpX*(wave+2),ty+trail.dy*length*.38+perpY*(wave+2),trail.x-trail.dx*length*.3-perpX*(wave*.65-2),trail.y-trail.dy*length*.3-perpY*(wave*.65-2),trail.x,trail.y);ctx.stroke();ctx.globalAlpha=fade*.18;ctx.strokeStyle='#ffffff';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(tx,ty);ctx.bezierCurveTo(tx+trail.dx*length*.38+perpX*wave,ty+trail.dy*length*.38+perpY*wave,trail.x-trail.dx*length*.3-perpX*wave*.65,trail.y-trail.dy*length*.3-perpY*wave*.65,trail.x,trail.y);ctx.stroke();ctx.restore();
 if(!reducedMotion.matches)combatVisuals.drawShot(ctx,core?.id,trail.x,trail.y,trail.dx,trail.dy,58,fade*.8);
}for(let b of bullets){
 if(combatVisuals.projectile(ctx,b,player?.elementalCubeSizeBonus))continue;
 ctx.save();if(b.type!=='ray'&&b.type!=='lumine'&&!b.natureDroneShot){const ang=Math.atan2(b.vy,b.vx),len=b.vengeanceBlade?18:b.type==='prism'?13:11;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.globalAlpha=.28;ctx.strokeStyle=b.color||'#8cecff';ctx.lineWidth=b.vengeanceBlade?4:2.4;ctx.lineCap='round';ctx.shadowColor=b.color||'#8cecff';ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(-2,0);ctx.stroke();ctx.globalAlpha=.58;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-len*.75,0);ctx.lineTo(-1,0);ctx.stroke();ctx.restore();}if(b.type==='ray'){const ang=Math.atan2(b.vy,b.vx),len=34;ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.globalAlpha=.3;ctx.strokeStyle='#a95cff';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(4,0);ctx.stroke();ctx.globalAlpha=.95;ctx.strokeStyle='#ffb84d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-len,0);ctx.lineTo(4,0);ctx.stroke();ctx.strokeStyle='#fff1ff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-len+2,0);ctx.lineTo(3,0);ctx.stroke();ctx.fillStyle='#f5dfff';ctx.fillRect(-2,-2,5,4)}else if(b.type==='lumine'){const t=performance.now(),ang=Math.atan2(b.vy,b.vx),blink=.62+.38*(.5+.5*Math.sin(t*.024+(b.x+b.y)*.025)),lifeFade=Math.max(.45,Math.min(1,(b.life||1)/1.6));ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.globalAlpha=blink*lifeFade;/* Auralis: blinking four-point star with glittering stardust */ctx.save();ctx.globalAlpha=lifeFade*.38;ctx.strokeStyle='#ff9ed8';ctx.lineWidth=2.4;ctx.lineCap='round';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=13;ctx.beginPath();ctx.moveTo(-19,0);ctx.quadraticCurveTo(-11,-2,-5,0);ctx.stroke();ctx.restore();for(let s=0;s<4;s++){const phase=t*.0035+s*2.399+(b.x-b.y)*.018,orbit=7+(s%2)*2,sx=Math.cos(phase)*orbit-2,sy=Math.sin(phase)*orbit*.72;ctx.save();ctx.globalAlpha=lifeFade*(.18+.22*(.5+.5*Math.sin(t*.018+s*1.7)));ctx.fillStyle=s%2?'#fff4fc':'#ffb8e4';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=3;ctx.beginPath();ctx.arc(sx,sy,s%3===0?1:.65,0,Math.PI*2);ctx.fill();ctx.restore()}const pulse=.88+.12*Math.sin(t*.022+(b.x+b.y)*.04),r=9.2*pulse;ctx.save();ctx.scale(1,pulse);ctx.shadowColor='#ff9ed8';ctx.shadowBlur=18+blink*13;ctx.fillStyle='#ff9ed8';ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.22,-r*.22);ctx.lineTo(r,0);ctx.lineTo(r*.22,r*.22);ctx.lineTo(0,r);ctx.lineTo(-r*.22,r*.22);ctx.lineTo(-r,0);ctx.lineTo(-r*.22,-r*.22);ctx.closePath();ctx.fill();ctx.fillStyle='#fff1fa';ctx.shadowColor='#ffffff';ctx.shadowBlur=11;ctx.beginPath();ctx.moveTo(0,-r*.68);ctx.lineTo(r*.15,0);ctx.lineTo(0,r*.68);ctx.lineTo(-r*.15,0);ctx.closePath();ctx.fill();ctx.restore();ctx.restore();continue;}else if(b.natureDroneShot){const ang=Math.atan2(b.vy,b.vx);ctx.translate(b.x,b.y);ctx.rotate(ang);ctx.shadowColor='#39ff79';ctx.shadowBlur=18;ctx.strokeStyle='#baffca';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-15,0);ctx.quadraticCurveTo(-8,-4,0,0);ctx.quadraticCurveTo(4,3,8,0);ctx.stroke();ctx.strokeStyle='#39ff79';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-7,-1);ctx.quadraticCurveTo(-5,-7,0,-4);ctx.moveTo(0,2);ctx.quadraticCurveTo(4,7,7,3);ctx.stroke();ctx.fillStyle='#39ff79';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(2,-4);ctx.lineTo(-3,0);ctx.lineTo(2,4);ctx.closePath();ctx.fill();ctx.fillStyle='#edfff0';ctx.beginPath();ctx.arc(3,0,1.8,0,Math.PI*2);ctx.fill();ctx.restore();continue;}else if(b.type==='aether'){const t=performance.now()*.001,ang=Math.atan2(b.vy,b.vx),pulse=.85+.15*Math.sin(t*16+b.x*.04),r=b.isSideCannon?4.1:6.2;ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(ang);ctx.globalAlpha=b.aetherOverclocked ? .98 : .9;ctx.shadowColor=b.aetherOverclocked?'#ffffff':'#fff0a6';ctx.shadowBlur=b.aetherOverclocked?22:15;ctx.strokeStyle=b.aetherOverclocked?'rgba(255,255,255,.9)':'rgba(255,240,166,.78)';ctx.lineWidth=b.isSideCannon ? .8 : 1.15;ctx.beginPath();ctx.ellipse(0,0,r*1.7,r*.48,t*2.8,.15,Math.PI*1.85);ctx.stroke();ctx.fillStyle='#07070b';ctx.beginPath();ctx.arc(0,0,r*.63,0,Math.PI*2);ctx.fill();ctx.fillStyle=b.aetherOverclocked?'#ffffff':'#fff0a6';ctx.beginPath();ctx.moveTo(r*1.15,0);ctx.lineTo(0,-r*.72);ctx.lineTo(-r*.62,0);ctx.lineTo(0,r*.72);ctx.closePath();ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(r*.55,0);ctx.lineTo(0,-r*.42);ctx.lineTo(-r*.32,0);ctx.lineTo(0,r*.42);ctx.closePath();ctx.fill();ctx.globalAlpha=.8;ctx.fillStyle='#fff7cf';ctx.beginPath();ctx.arc(-r*.85,Math.sin(t*10+b.y*.03)*r*.28,r*.16*pulse,0,Math.PI*2);ctx.fill();}else if(core?.id==='ember'&&b.type!=='ray'){const t=performance.now(),blink=.58+.42*(.5+.5*Math.sin(t*.026+(b.x+b.y)*.035)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.15):4;ctx.translate(Math.round(b.x),Math.round(b.y));ctx.globalAlpha=blink*fade;const g=ctx.createRadialGradient(-r*.25,-r*.25,1,0,0,r*2.5);g.addColorStop(0,'#fff8ce');g.addColorStop(.25,'#ffe36b');g.addColorStop(.62,'#ff7a2f');g.addColorStop(1,'#ff3b18');ctx.shadowColor='#ff692d';ctx.shadowBlur=13+blink*10;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*(1+.08*Math.sin(t*.03)),0,Math.PI*2);ctx.fill();ctx.globalAlpha*=.85;ctx.strokeStyle='#fff1b0';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r*1.35,0,Math.PI*2);ctx.stroke();}else if(core?.id==='frost'&&b.type!=='ray'){const t=performance.now(),blink=.55+.45*(.5+.5*Math.sin(t*.024+(b.x-b.y)*.03)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.35):4;ctx.translate(Math.round(b.x),Math.round(b.y));ctx.globalAlpha=blink*fade;ctx.shadowColor='#80eaff';ctx.shadowBlur=14+blink*11;ctx.strokeStyle='#6fe5ff';ctx.lineWidth=1.6;ctx.lineCap='round';for(let a=0;a<6;a++){const ang=a*Math.PI/3;ctx.beginPath();ctx.moveTo(Math.cos(ang)*r*.18,Math.sin(ang)*r*.18);ctx.lineTo(Math.cos(ang)*r*1.35,Math.sin(ang)*r*1.35);ctx.stroke();const tipX=Math.cos(ang)*r*1.35,tipY=Math.sin(ang)*r*1.35;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(tipX,tipY);ctx.lineTo(tipX-Math.cos(ang-.58*side)*r*.48,tipY-Math.sin(ang-.58*side)*r*.48);ctx.stroke();}}ctx.fillStyle='#eaffff';ctx.beginPath();ctx.arc(0,0,r*.32,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=.7;ctx.beginPath();ctx.arc(0,0,r*1.48,0,Math.PI*2);ctx.stroke();}else if(b.type==='crimson'){const t=performance.now(),blink=.62+.38*(.5+.5*Math.sin(t*.022+(b.x+b.y)*.03)),fade=Math.max(.55,Math.min(1,(b.life||1)/.22));ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));ctx.globalAlpha=blink*fade;const scale=b.vengeanceBonusProjectile?.45:b.vengeanceBlade?(b.fromSideCannon?1.05:1.55):1;ctx.scale(scale,scale);ctx.shadowColor='#ff304f';ctx.shadowBlur=b.vengeanceBonusProjectile?7:17+blink*13;ctx.fillStyle='#ff304f';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(2.2,-2.2);ctx.lineTo(8,0);ctx.lineTo(2.2,2.2);ctx.lineTo(0,8);ctx.lineTo(-2.2,2.2);ctx.lineTo(-8,0);ctx.lineTo(-2.2,-2.2);ctx.closePath();ctx.fill();ctx.shadowBlur=5;ctx.fillStyle='#ff9bba';ctx.beginPath();ctx.moveTo(0,-4.5);ctx.lineTo(1.2,-1.2);ctx.lineTo(4.5,0);ctx.lineTo(1.2,1.2);ctx.lineTo(0,4.5);ctx.lineTo(-1.2,1.2);ctx.lineTo(-4.5,0);ctx.lineTo(-1.2,-1.2);ctx.closePath();ctx.fill();ctx.strokeStyle='#ffd8e2';ctx.lineWidth=.7;ctx.stroke();}else if(b.type==='ice'){ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));const s=b.frostEmpowered?1.9:1.35;const pulse=.88+.12*Math.sin(performance.now()*.012+(b.x+b.y)*.025);ctx.globalAlpha=.94;ctx.shadowColor='#9beeff';ctx.shadowBlur=b.frostEmpowered?22:13;ctx.fillStyle=b.frostEmpowered?'rgba(220,251,255,.96)':'rgba(150,232,250,.92)';ctx.strokeStyle='#f7ffff';ctx.lineWidth=1.05;ctx.beginPath();ctx.moveTo(0,-11*s*pulse);ctx.lineTo(4.2*s,-3.1*s);ctx.lineTo(3.2*s,5.5*s);ctx.lineTo(0,10*s);ctx.lineTo(-3.2*s,5.5*s);ctx.lineTo(-4.2*s,-3.1*s);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.moveTo(0,-9*s);ctx.lineTo(2.1*s,-2.7*s);ctx.lineTo(.55*s,5.9*s);ctx.lineTo(0,8*s);ctx.lineTo(-.7*s,1*s);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,255,255,.82)';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,-8*s);ctx.lineTo(0,8*s);ctx.moveTo(-3.1*s,-2.5*s);ctx.lineTo(0,1*s);ctx.lineTo(3.1*s,-2.5*s);ctx.stroke();}else if(b.type==='prism'){ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));const sz=(b.fromSideCannon?4.3:5.6)*(1+Math.min(.25,(player?.elementalCubeSizeBonus||0)));ctx.shadowColor=b.color||'#ff71cd';ctx.shadowBlur=18;ctx.fillStyle=b.color||'#ff71cd';ctx.beginPath();ctx.moveTo(-sz*.88,-sz*.35);ctx.lineTo(0,-sz);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(0,sz*.3);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.globalAlpha=.95;ctx.beginPath();ctx.moveTo(0,-sz);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(0,sz*.3);ctx.lineTo(-sz*.88,-sz*.35);ctx.closePath();ctx.fill();ctx.globalAlpha=1;ctx.fillStyle=b.color||'#ff71cd';ctx.beginPath();ctx.moveTo(-sz*.88,-sz*.35);ctx.lineTo(0,sz*.3);ctx.lineTo(0,sz);ctx.lineTo(-sz*.88,sz*.25);ctx.closePath();ctx.fill();ctx.fillStyle='rgba(255,255,255,.88)';ctx.beginPath();ctx.moveTo(0,sz*.3);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(sz*.88,sz*.25);ctx.lineTo(0,sz);ctx.closePath();ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-sz*.88,-sz*.35);ctx.lineTo(0,-sz);ctx.lineTo(sz*.88,-sz*.35);ctx.lineTo(sz*.88,sz*.25);ctx.lineTo(0,sz);ctx.lineTo(-sz*.88,sz*.25);ctx.closePath();ctx.stroke();}else{ctx.translate(Math.round(b.x),Math.round(b.y));ctx.rotate(Math.atan2(b.vy,b.vx));ctx.shadowColor='#ff4d25';ctx.shadowBlur=10;ctx.fillStyle='#ff4b25';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(1,-3);ctx.lineTo(-4,-2);ctx.lineTo(-2,0);ctx.lineTo(-4,2);ctx.lineTo(1,3);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd15c';ctx.fillRect(-1,-2,4,4);ctx.fillStyle='#fff5d5';ctx.fillRect(1,-1,2,2)}ctx.restore()}
combatVisuals.drawHits(ctx);
if(enemyShots.length){
 ctx.save();
 ctx.imageSmoothingEnabled=false;
 for(const b of enemyShots){
  ctx.fillStyle=b.color;
  ctx.beginPath();
  ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
  ctx.fill();
  const extent=b.r*1.45;
  if(hostileRim)ctx.drawImage(hostileRim,b.x-extent,b.y-extent,extent*2,extent*2);
 }
 ctx.restore();
}
drawParticleBatches(ctx,particles);for(const fx of skillFx){if(fx.type==='natureHeal'||fx.type==='aetherShockwave'){
 const u=1-fx.life/fx.max;
 ctx.save();
 ctx.strokeStyle=fx.color;
 ctx.globalAlpha=(1-u)*(reducedMotion.matches ? .35 : .85);
 ctx.lineWidth=2;
 ctx.beginPath();
 ctx.arc(fx.x,fx.y,fx.radius*(reducedMotion.matches?1:.4+u*.75),0,Math.PI*2);
 ctx.stroke();
 ctx.restore();
}else if(fx.type==='eventideHealPulse'){const p=1-fx.life/fx.max,r=(fx.radius||28)+p*34;ctx.save();ctx.globalAlpha=Math.max(0,1-p)*.8;ctx.strokeStyle='#fff7cf';ctx.shadowColor='#fff0a6';ctx.shadowBlur=18;ctx.lineWidth=2.5*(1-p)+.7;ctx.beginPath();ctx.arc(fx.x,fx.y,r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=Math.max(0,1-p)*.28;ctx.fillStyle='#baffd7';ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,player?.r||8)+p*12,0,Math.PI*2);ctx.fill();ctx.restore();}else if(fx.type==='autoProjectileFade'){ctx.save();const p=1-fx.life/fx.max;ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle||0);ctx.globalAlpha=Math.max(0,1-p);ctx.strokeStyle=fx.color||'#8cecff';ctx.shadowColor=fx.color||'#8cecff';ctx.shadowBlur=10;ctx.lineWidth=1.8*(1-p);ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(2,0);ctx.lineTo(-7,4);ctx.moveTo(-3,-6);ctx.lineTo(5,0);ctx.lineTo(-3,6);ctx.stroke();ctx.restore();}else if(fx.type==='autoAttackImpact'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),fade=1-p,r=(fx.radius||14)*(.35+p*.9);ctx.globalAlpha=fade*.9;ctx.strokeStyle=fx.color||'#8cecff';ctx.shadowColor=fx.color||'#8cecff';ctx.shadowBlur=12;ctx.lineWidth=2.2*fade;ctx.beginPath();ctx.arc(fx.x,fx.y,r,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=fade*.75;for(let n=0;n<6;n++){const a=n*Math.PI/3+p*.5;ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*r*.45,fx.y+Math.sin(a)*r*.45);ctx.lineTo(fx.x+Math.cos(a)*(r+5),fx.y+Math.sin(a)*(r+5));ctx.stroke();}ctx.restore();}else if(fx.type==='crimsonProjectileFade'){ctx.save();const p=1-fx.life/fx.max;ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle||0);ctx.globalAlpha=Math.max(0,1-p);ctx.strokeStyle='#ff304f';ctx.shadowColor='#ff304f';ctx.shadowBlur=9;ctx.lineWidth=1.6*(1-p);ctx.beginPath();ctx.moveTo(-5,-5);ctx.lineTo(5,5);ctx.moveTo(-5,5);ctx.lineTo(5,-5);ctx.stroke();ctx.restore();}else if(fx.type==='vengeanceCrescentImpact'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max);const fade=1-p;const r=(fx.radius||30)*(.35+p*.9);ctx.globalAlpha=fade*.85;ctx.strokeStyle='#ff526b';ctx.shadowColor='#ff304f';ctx.shadowBlur=18;ctx.lineWidth=2.5*(1-p)+.5;ctx.beginPath();ctx.arc(fx.x,fx.y,r,-.8+p*.5,2.35+p*.5);ctx.stroke();ctx.globalAlpha=fade*.7;ctx.strokeStyle='#ffd6df';ctx.shadowBlur=8;ctx.lineWidth=1;ctx.beginPath();ctx.arc(fx.x,fx.y,r*.68,2.4+p*.4,4.6+p*.4);ctx.stroke();ctx.restore();}else if(fx.type==='vengeanceRampage'&&core?.id==='vengeance'&&(player.vengeanceUltTimer||0)>0){fx.x=player.x;fx.y=player.y;}if(fx.type==='bloodletting'||fx.type==='vengeanceRampage'){ctx.save();const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max);ctx.globalAlpha=(fx.type==='vengeanceRampage'?.55:.9)*(1-progress*.55);ctx.strokeStyle=fx.color||'#ff304f';ctx.shadowColor=fx.color||'#ff304f';ctx.shadowBlur=18;ctx.lineWidth=fx.type==='vengeanceRampage'?3:4;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||50)*(fx.type==='vengeanceRampage'?.82+progress*.28:.25+progress),0,Math.PI*2);ctx.stroke();if(fx.type==='vengeanceRampage'){ctx.setLineDash([5,7]);ctx.lineDashOffset=-performance.now()*.035;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||50)*1.2,0,Math.PI*2);ctx.stroke();}ctx.restore();}else if(fx.type==='prismConvergence'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),t=performance.now()*.001;ctx.translate(fx.x,fx.y);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=(1-p)*.7;ctx.strokeStyle=fx.color;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(0,0,(fx.radius||48)*(.25+p),t*.7+fx.elementIndex*.8,t*.7+Math.PI*1.1+fx.elementIndex*.8);ctx.stroke();ctx.globalAlpha=(1-p)*.35;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,(fx.radius||48)*(.42+p*.72),0,Math.PI*2);ctx.stroke();const a=t*.8+fx.elementIndex*Math.PI/2,r=(fx.radius||48)*(.35+p*.65);ctx.translate(Math.cos(a)*r,Math.sin(a)*r);ctx.rotate(a);ctx.fillStyle=fx.color;ctx.globalAlpha=(1-p)*.75;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(3,0);ctx.lineTo(0,4);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.restore();}else if(fx.type==='prismDetonation'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max);ctx.globalAlpha=1-p;ctx.strokeStyle='#ff71cd';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||82)*p,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#69eaff';ctx.lineWidth=1;for(const target of (fx.targets||[]).slice(0,6)){ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(target.x,target.y);ctx.stroke();ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.moveTo(target.x,target.y-3);ctx.lineTo(target.x+3,target.y);ctx.lineTo(target.x,target.y+3);ctx.lineTo(target.x-3,target.y);ctx.closePath();ctx.fill();}ctx.restore();}else if(fx.type==='prismCataclysm'){ctx.save();const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),t=performance.now()*.001,r=(fx.radius||220)*(.12+p*.88);ctx.translate(fx.x,fx.y);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.sin(p*Math.PI)*.78;const colors=['#ff754f','#69eaff','#ffe66d','#70ed8b'];for(let i=0;i<4;i++){const a=t*.35+i*Math.PI/2;ctx.save();ctx.rotate(a);ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,r*.76,r*.2,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha*=.8;ctx.fillStyle=colors[i];ctx.beginPath();ctx.moveTo(r*.76,0);ctx.lineTo(r*.69,-5);ctx.lineTo(r*.69,5);ctx.closePath();ctx.fill();ctx.restore();}ctx.globalAlpha=Math.sin(p*Math.PI)*.5;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r*.22,0,Math.PI*2);ctx.stroke();ctx.restore();}else if(fx.type==='pulseReactor'){ctx.save();const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max);ctx.globalAlpha=.85*(1-progress);ctx.strokeStyle=fx.color||'#72f6ff';ctx.shadowColor=fx.color||'#72f6ff';ctx.shadowBlur=18;ctx.lineWidth=3;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.45*(1-progress);ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(1,(fx.radius||90)*progress*.76),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.07*(1-progress);ctx.fillStyle=fx.color||'#72f6ff';ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);ctx.fill();ctx.restore();}else if(fx.type==='flashStun'){ctx.save();const fade=Math.max(0,fx.life/fx.max);ctx.globalAlpha=fade;ctx.strokeStyle='#fff6a8';ctx.shadowColor='#ffe875';ctx.shadowBlur=12;ctx.lineWidth=2;for(let i=0;i<3;i++){const a=performance.now()*.004+i*Math.PI*2/3;ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*4,fx.y+Math.sin(a)*4);ctx.lineTo(fx.x+Math.cos(a+.45)*fx.radius,fx.y+Math.sin(a+.45)*fx.radius);ctx.stroke();}ctx.restore();}else if(fx.type==='flashLinkPulse'){ctx.save();ctx.globalAlpha=.9;ctx.strokeStyle='#ffe875';ctx.shadowColor='#ffe875';ctx.shadowBlur=12;ctx.lineWidth=1.5;
for(const e of enemies){if(e.hp>0&&e.flashLinkedUntil>0){ctx.beginPath();ctx.arc(e.x,e.y,e.r+6+Math.sin(performance.now()*.01)*2,0,Math.PI*2);ctx.stroke();}}ctx.restore();}else if(fx.type==='crystalAscendancy'||fx.type==='frostEmergencyWard'){ctx.save();const fade=Math.max(0,fx.life/Math.max(.001,fx.max)),t=performance.now()*.001;ctx.globalAlpha=.65*fade;ctx.strokeStyle=fx.type==='crystalAscendancy'?'#a8f4ff':'#e8fdff';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.lineWidth=fx.type==='crystalAscendancy'?2:2.5;const pulse=1+Math.sin(t*4)*.06;ctx.beginPath();ctx.arc(player.x,player.y,(fx.radius||40)*pulse,0,Math.PI*2);ctx.stroke();for(let k=0;k<8;k++){const a=t*(fx.type==='crystalAscendancy'?.8:-.45)+k*Math.PI/4,r=(fx.radius||40)*1.35;const x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#e8fdff';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(3,0);ctx.lineTo(0,7);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();}else if(fx.type==='frostIcicleOrbit'){ctx.save();ctx.globalAlpha=.95;for(let k=0;k<6;k++){const a=(fx.angle||0)+k*Math.PI/3,x=player.x+Math.cos(a)*82,y=player.y+Math.sin(a)*62;ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/2);ctx.shadowColor='#9af0ff';ctx.shadowBlur=22;ctx.fillStyle='#c9f8ff';ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(6,2);ctx.lineTo(0,13);ctx.lineTo(-6,2);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();}else if(fx.type==='frostIcicle'){ctx.save();ctx.translate(fx.x,fx.y);ctx.rotate(fx.angle||0);ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.shadowColor='#9af0ff';ctx.shadowBlur=18;ctx.fillStyle='#c9f8ff';ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(6,2);ctx.lineTo(0,12);ctx.lineTo(-6,2);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}else if(fx.type==='glacialDetonation'||fx.type==='frostEmpoweredBurst'){ctx.save();const p=1-fx.life/fx.max;ctx.globalAlpha=Math.max(0,1-p);ctx.strokeStyle='#c9f8ff';ctx.shadowColor='#79eaff';ctx.shadowBlur=18;ctx.lineWidth=2;ctx.beginPath();ctx.arc(fx.x,fx.y,(fx.radius||36)*p,0,Math.PI*2);ctx.stroke();for(let k=0;k<6;k++){const a=k*Math.PI/3+p*.5,r=(fx.radius||36)*p;ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*r*.35,fx.y+Math.sin(a)*r*.35);ctx.lineTo(fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r);ctx.stroke();}ctx.restore();}else if(fx.type==='snowstorm'){ctx.save();const fade=Math.min(1,fx.life/Math.max(.001,fx.max));const radius=fx.radius||Math.max(W,H)*.62;const wash=ctx.createRadialGradient(fx.x,fx.y,Math.min(W,H)*.08,fx.x,fx.y,radius);wash.addColorStop(0,'rgba(104,220,255,.17)');wash.addColorStop(.55,'rgba(105,211,255,.12)');wash.addColorStop(1,'rgba(120,225,255,.025)');ctx.globalAlpha=.9*fade;ctx.fillStyle=wash;ctx.fillRect(0,0,W,H);ctx.globalAlpha=.62*fade;ctx.fillStyle='#a8efff';ctx.shadowColor='#74dcff';ctx.shadowBlur=11;const t=performance.now()*.001;for(let i=0;i<180;i++){const seed=i*2.3999632297;const band=i%6;const baseR=Math.sqrt(((i*47)%181)/180);const angle=seed+t*(.55+(i%7)*.13)*(i%2===0?1:-1);const rx=(W*.12+baseR*W*.62)*(band%2===0?1:.78);const ry=(H*.10+baseR*H*.62)*(band%3===0?.72:1);const driftX=Math.sin(t*.9+i*1.71)*18;const driftY=Math.cos(t*.7+i*1.13)*14;const x=fx.x+Math.cos(angle)*rx+driftX;const y=fx.y+Math.sin(angle)*ry+driftY;const len=4+(i%6)*2.2;ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI*.5+Math.sin(t+i)*.35);ctx.globalAlpha=(.25+(i%5)*.12)*fade;ctx.fillRect(-.7,-len*.5,1.4,len);ctx.restore();}/* Removed orbit-like swirl lines; scattered snow particles remain. */ctx.restore();}else if(fx.type==='prismDetonation'){ctx.save();const progress=1-Math.max(0,fx.life/fx.max),fade=Math.max(0,fx.life/fx.max);ctx.globalCompositeOperation='source-over';ctx.strokeStyle='#69eaff';ctx.lineWidth=1;for(const dest of (fx.targets||[]).slice(0,6)){ctx.globalAlpha=.42*fade;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(dest.x,dest.y);ctx.stroke();}const crystalColors=['#ff9b45','#69eaff','#ffe66d','#75f0a5'];for(let i=0;i<3;i++){const a=progress*1.8+i*Math.PI*2/3,r=fx.radius*(.2+.48*progress),cx=fx.x+Math.cos(a)*r,cy=fx.y+Math.sin(a)*r,size=4+Math.sin(progress*Math.PI)*2;ctx.save();ctx.translate(cx,cy);ctx.rotate(a+Math.PI/4);ctx.globalAlpha=.9*fade;ctx.fillStyle=crystalColors[i];ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(size*.72,-size*.25);ctx.lineTo(size*.48,size*1.25);ctx.lineTo(0,size*1.65);ctx.lineTo(-size*.48,size*1.25);ctx.lineTo(-size*.72,-size*.25);ctx.closePath();ctx.fill();ctx.globalAlpha=.9*fade;ctx.strokeStyle='#f7ffff';ctx.lineWidth=.8;ctx.stroke();ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(0,size*1.65);ctx.lineTo(size*.72,-size*.25);ctx.stroke();ctx.restore();}ctx.restore();}else if(fx.type==='prismDetonationHit'){ctx.save();const progress=1-Math.max(0,fx.life/fx.max);ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.strokeStyle='#69eaff';ctx.shadowBlur=0;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(fx.x-5,fx.y);ctx.lineTo(fx.x+5,fx.y);ctx.moveTo(fx.x,fx.y-5);ctx.lineTo(fx.x,fx.y+5);ctx.stroke();for(let i=0;i<3;i++){const a=i*Math.PI*2/3+progress*2,r=5+progress*5;ctx.save();ctx.translate(fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r);ctx.rotate(a);ctx.fillStyle=['#ff9b45','#69eaff','#75f0a5'][i];ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.beginPath();ctx.moveTo(0,-3.5);ctx.lineTo(2,0);ctx.lineTo(0,3.5);ctx.lineTo(-2,0);ctx.closePath();ctx.fill();ctx.restore();}ctx.restore();}else if(fx.type==='lightLance'){ctx.save();ctx.globalAlpha=Math.max(0,fx.life/fx.max);ctx.strokeStyle=fx.color||'#ffd8f0';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=16;ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();ctx.restore();}}for(const fx of ultFx){const k=Math.max(0,Math.min(1,1-(fx.life/Math.max(.001,fx.max)))),fade=Math.max(0,Math.min(1,fx.life/Math.max(.001,fx.max)));const radius=Math.max(0,Number.isFinite(fx.maxR)?fx.maxR*k:(Number.isFinite(fx.r)?fx.r*k:0));ctx.save();ctx.globalAlpha=fade;ctx.strokeStyle=fx.color||'#ff9ed8';ctx.shadowColor=fx.color||'#ff9ed8';ctx.shadowBlur=fx.type==='shockwave'?18:0;ctx.lineWidth=fx.type==='shockwave'?Math.max(1,5*(1-k)):4;ctx.beginPath();ctx.arc(fx.x,fx.y,radius,0,Math.PI*2);ctx.stroke();ctx.lineWidth=fx.type==='shockwave'?1.5:1;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(0,radius*.72),0,Math.PI*2);ctx.stroke();ctx.restore()}if(ultCastFlash>0){ctx.save();ctx.globalAlpha=ultCastFlash*.18;ctx.fillStyle=core?.color||'#fff';ctx.fillRect(0,0,W,H);ctx.restore()}for(const d of damageTexts){ctx.save();ctx.globalAlpha=Math.min(1,d.life/d.max);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=d.crit?'18px Relay,monospace':'13px Relay,monospace';ctx.lineWidth=d.crit?3:2;ctx.strokeStyle='#070914';ctx.strokeText(d.text,d.x,d.y);ctx.fillStyle=d.color;ctx.shadowColor=d.color;ctx.shadowBlur=d.crit?8:0;ctx.fillText(d.text,d.x,d.y);ctx.restore()}ctx.globalAlpha=1;
const playerSprite=coreMedia.art?.get(core?.id)?.body;
if(!playerSprite&&player&&core?.id==='elemental'&&state==='playing'){const t=performance.now()*.001;ctx.save();ctx.translate(player.x,player.y);ctx.globalAlpha=.8;const prismColors=['#ff754f','#69eaff','#ffe66d','#70ed8b'];for(let i=0;i<4;i++){const a=t*.65+i*Math.PI/2,r=player.r+7;ctx.save();ctx.rotate(a);ctx.translate(r,0);ctx.rotate(Math.PI/4);ctx.fillStyle=prismColors[i];ctx.fillRect(-2,-2,4,4);ctx.restore();}ctx.strokeStyle='#ffb9ed';ctx.globalAlpha=.45;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+4,0,Math.PI*2);ctx.stroke();ctx.restore();}if(player&&core){const equippedSignatureId=saveData.equippedVoidWeapons?.[core.id],signatureWeapon=equippedSignatureId?voidWeapons.find(w=>w&&w.id===equippedSignatureId&&w.signatureCoreId===core.id):null;if(signatureWeapon){const t=performance.now()*.001,pulse=.5+.5*Math.sin(t*2),accent=signatureWeapon.color||core.color||'#72f6ff';ctx.save();ctx.translate(player.x,player.y);ctx.globalCompositeOperation='source-over';ctx.strokeStyle=accent;ctx.fillStyle=accent;if(signatureWeapon.id==='prism-paradox'){const prismRing=['#ff9b45','#69eaff','#ffe66d','#75f0a5'];ctx.lineWidth=1.5;for(let i=0;i<4;i++){ctx.beginPath();ctx.strokeStyle=prismRing[i];ctx.globalAlpha=.78+pulse*.12;ctx.arc(0,0,player.r+10+pulse,i*Math.PI/2+t*.18,(i+1)*Math.PI/2+t*.18);ctx.stroke();}ctx.globalAlpha=.28;ctx.strokeStyle='#f7ffff';ctx.lineWidth=.7;ctx.beginPath();ctx.arc(0,0,player.r+12+pulse,0,Math.PI*2);ctx.stroke();}else{ctx.globalAlpha=.22+pulse*.1;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+10+pulse,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.12+pulse*.07;ctx.beginPath();ctx.arc(0,0,player.r+12+pulse,0,Math.PI*2);ctx.stroke();}ctx.globalAlpha=.58;for(let i=0;i<3;i++){const a=t*(signatureWeapon.id==='eventide-array'?1.1:.45)+i*Math.PI*2/3,rr=player.r+14+(i%2)*4,x=Math.cos(a)*rr,y=Math.sin(a)*rr;ctx.save();ctx.translate(x,y);ctx.rotate(a);if(signatureWeapon.id==='cinder-oath'||signatureWeapon.id==='blood-dividend'){ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(2,0);ctx.lineTo(0,4);ctx.lineTo(-2,0);ctx.closePath();ctx.fill();}else if(signatureWeapon.id==='stillpoint'){ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(3,0);ctx.moveTo(0,-3);ctx.lineTo(0,3);ctx.stroke();}else if(signatureWeapon.id==='eventide-array'){ctx.fillRect(-1,-5,2,10);}else if(signatureWeapon.id==='thunderclap-protocol'){ctx.beginPath();ctx.moveTo(-3,-4);ctx.lineTo(1,-1);ctx.lineTo(-2,1);ctx.lineTo(3,4);ctx.stroke();}else if(signatureWeapon.id==='verdant-covenant'){ctx.beginPath();ctx.ellipse(0,0,2,4,a*.25,0,Math.PI*2);ctx.fill();}else if(signatureWeapon.id==='prism-paradox'){const crystal=['#ff9b45','#69eaff','#75f0a5'][i];ctx.fillStyle=crystal;ctx.shadowColor=crystal;ctx.shadowBlur=4;ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(3,0);ctx.lineTo(1.7,4);ctx.lineTo(0,5);ctx.lineTo(-1.7,4);ctx.lineTo(-3,0);ctx.closePath();ctx.fill();ctx.shadowBlur=0;}else{ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(2,0);ctx.lineTo(0,4);ctx.lineTo(-2,0);ctx.closePath();ctx.fill();}ctx.restore();}ctx.restore();}if(core.id==='remielle'&&(player.skillShield||0)>0&&(player.skillShieldHp||0)>0){const t=performance.now()*.012,pulse=.5+.5*Math.sin(t);ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.42+pulse*.48;const aura=ctx.createRadialGradient(player.x,player.y,player.r*.25,player.x,player.y,player.r+34+pulse*8);aura.addColorStop(0,'rgba(255,255,255,.7)');aura.addColorStop(.42,'rgba(255,255,255,.34)');aura.addColorStop(.78,'rgba(255,255,255,.12)');aura.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=aura;ctx.beginPath();ctx.arc(player.x,player.y,player.r+39,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.7+pulse*.3;ctx.strokeStyle='#ffffff';ctx.shadowColor='#ffffff';ctx.shadowBlur=22+pulse*20;ctx.lineWidth=2.2+pulse*1.3;ctx.beginPath();ctx.arc(player.x,player.y,player.r+8+pulse*4,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.55+pulse*.4;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(player.x,player.y,player.r+17+(1-pulse)*5,0,Math.PI*2);ctx.stroke();ctx.restore();}if(state==='playing')drawPrimaryTargetIndicator(getPrimaryAttackTarget());orbSize=(core?.id==='ember'?10:core?.id==='frost'||core?.id==='nova'?6:core?.id==='remielle'?10:7)+(player.evoTier||0)*.65;if((player.lightField||0)>0){ctx.save();const rank=player.lightField,rad=82+rank*20,t=performance.now()*.0015;ctx.globalAlpha=.12+Math.sin(t*2)*.025;ctx.fillStyle='#fff0a8';ctx.beginPath();ctx.arc(player.x,player.y,rad,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.5;ctx.strokeStyle='#fff4c2';ctx.lineWidth=1.2;ctx.setLineDash([3,7]);ctx.lineDashOffset=-t*12;ctx.beginPath();ctx.arc(player.x,player.y,rad,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);for(let i=0;i<8+rank*3;i++){const a=t*(.35+(i%3)*.1)+i*Math.PI*2/(8+rank*3),rr=rad*(.72+.2*Math.sin(t+i));ctx.globalAlpha=.35+.35*Math.sin(t*2+i);ctx.fillStyle='#fff9df';ctx.beginPath();ctx.arc(player.x+Math.cos(a)*rr,player.y+Math.sin(a)*rr,1+(i%2)*.4,0,Math.PI*2);ctx.fill()}ctx.restore();}if(core.id==='ember'&&(player.skillActive||0)>0){ctx.save();const t=performance.now()*.001,pulse=.5+.5*Math.sin(t*5),radius=78+(player.skillLevel||0)*12;ctx.globalCompositeOperation='lighter';const haze=ctx.createRadialGradient(player.x,player.y,radius-13,player.x,player.y,radius+15);haze.addColorStop(0,'rgba(255,103,35,0)');haze.addColorStop(.48,'rgba(255,91,28,.13)');haze.addColorStop(.72,'rgba(255,172,58,.19)');haze.addColorStop(1,'rgba(255,91,28,0)');ctx.fillStyle=haze;ctx.beginPath();ctx.arc(player.x,player.y,radius+15,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.62+pulse*.22;ctx.strokeStyle='#ff672f';ctx.lineWidth=5;ctx.shadowColor='#ff7b32';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(player.x,player.y,radius,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.92;ctx.strokeStyle='#ffc45b';ctx.lineWidth=1.8;ctx.shadowBlur=0;ctx.beginPath();ctx.arc(player.x,player.y,radius-2,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=.76;ctx.strokeStyle='#fff0ad';ctx.lineWidth=.8;ctx.setLineDash([2,8]);ctx.lineDashOffset=-t*34;ctx.beginPath();ctx.arc(player.x,player.y,radius-7,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);for(let i=0;i<40;i++){const a=i*Math.PI*2/40+t*(i%2?-.22:.16),f=.5+.5*Math.sin(t*6+i*1.7),inner=radius-4+Math.sin(t*3+i)*2,outer=radius+5+f*(8+(i%4)*2);ctx.globalAlpha=.28+.6*f;ctx.strokeStyle=i%4===0?'#fff5c2':i%2===0?'#ffad43':'#ff5428';ctx.lineWidth=1+(i%3)*.35;ctx.beginPath();ctx.moveTo(player.x+Math.cos(a)*inner,player.y+Math.sin(a)*inner);ctx.quadraticCurveTo(player.x+Math.cos(a+.055)*(outer+4),player.y+Math.sin(a+.055)*(outer+4),player.x+Math.cos(a+.018)*outer,player.y+Math.sin(a+.018)*outer);ctx.stroke();}ctx.restore();}if(core.id==='frost'&&(player.skillShield||0)>0){ctx.save();const fieldRadius=92+(player.skillLevel||0)*10+(player.frostSkillRelic||0)*8;const fieldPulse=.5+.5*Math.sin(performance.now()*.004);const fieldGrad=ctx.createRadialGradient(player.x,player.y,player.r+5,player.x,player.y,fieldRadius);fieldGrad.addColorStop(0,'rgba(100,220,255,0.025)');fieldGrad.addColorStop(.62,'rgba(100,220,255,0.09)');fieldGrad.addColorStop(1,'rgba(100,220,255,0.19)');ctx.fillStyle=fieldGrad;ctx.beginPath();ctx.arc(player.x,player.y,fieldRadius,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.68+fieldPulse*.2;ctx.strokeStyle='#8cecff';ctx.lineWidth=2.2;ctx.shadowColor='#8cecff';ctx.shadowBlur=14;ctx.setLineDash([7,5]);ctx.lineDashOffset=-performance.now()*.018;ctx.beginPath();ctx.arc(player.x,player.y,fieldRadius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.22+fieldPulse*.12;ctx.lineWidth=1;ctx.beginPath();ctx.arc(player.x,player.y,fieldRadius*.82,0,Math.PI*2);ctx.stroke();ctx.restore();ctx.save();ctx.strokeStyle='#8cecff';ctx.lineWidth=3;ctx.globalAlpha=.65+.25*Math.sin(performance.now()*.015);ctx.shadowColor='#8cecff';ctx.shadowBlur=17;ctx.beginPath();ctx.arc(player.x,player.y,player.r+23+(player.skillLevel||0)*3,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#e1ffff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(player.x,player.y,player.r+12,0,Math.PI*2);ctx.stroke();ctx.restore();}if(core.id==='remielle'&&(player.skillActive||0)>0){ctx.save();const t=performance.now()*.004,ring=player.r+17;ctx.globalAlpha=.55+.25*Math.sin(t*1.4);ctx.strokeStyle='#ffbde9';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=12;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(player.x,player.y,ring+Math.sin(t)*2,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=t*.45+i*Math.PI/4,rr=ring+4+Math.sin(t*1.7+i)*2,x=player.x+Math.cos(a)*rr,y=player.y+Math.sin(a)*rr,size=2.3+(i%2)*.6;ctx.save();ctx.translate(x,y);ctx.rotate(a+Math.PI/4);ctx.globalAlpha=.55+.4*(.5+.5*Math.sin(t*2+i));ctx.fillStyle='#fff5fc';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=9;ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(size*.55,0);ctx.lineTo(0,size*1.8);ctx.lineTo(-size*.55,0);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-size*1.1,0);ctx.lineTo(size*1.1,0);ctx.moveTo(0,-size*1.1);ctx.lineTo(0,size*1.1);ctx.strokeStyle='#ffbde9';ctx.lineWidth=.7;ctx.stroke();ctx.restore();}ctx.restore();}}for(const m of skillMissiles){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(Math.atan2(m.vy,m.vx));ctx.fillStyle=m.color||'#ffb84d';ctx.shadowColor=m.color||'#ffb84d';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-3);ctx.lineTo(-2,0);ctx.lineTo(-5,3);ctx.closePath();ctx.fill();ctx.restore();}if(player){let target=nearestTarget(['nature','flash','remielle','nova','elemental'].includes(core?.id)?CORE_TARGET_RANGE:Infinity);let aim=target?Math.atan2(target.y-player.y,target.x-player.x):Math.atan2(movement.headingY,movement.headingX),pulse=.5+.5*Math.sin(performance.now()*.009);ctx.save();ctx.translate(player.x,player.y);if(core?.id==='vengeance'){const t=performance.now()*.004,heat=1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp)));ctx.save();ctx.globalAlpha=.24+heat*.24;ctx.fillStyle='#ff304f';ctx.shadowColor='#ff304f';ctx.shadowBlur=14+heat*20;ctx.beginPath();ctx.arc(0,0,player.r+8+heat*4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ff304f';ctx.lineWidth=1.5+heat;ctx.beginPath();ctx.arc(0,0,player.r+6+Math.sin(t)*2,t,t+Math.PI*1.65);ctx.stroke();if((player.bloodlettingTimer||0)>0){ctx.setLineDash([3,4]);ctx.lineDashOffset=-performance.now()*.025;ctx.strokeStyle='#ffc2cc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,player.r+15,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,player.bloodlettingTimer/8)));ctx.stroke();ctx.setLineDash([]);}if((player.vengeanceUltTimer||0)>0){ctx.strokeStyle='#ffb3c0';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,player.r+19,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,player.vengeanceUltTimer/6)));ctx.stroke();}ctx.restore();}if(state==='portalTransition'&&portalTransition){const flight=Math.max(0,Math.min(1,portalTransition.elapsed/portalTransition.travelDuration)),ease=flight*flight*(3-2*flight),scale=1-.86*ease;ctx.scale(scale,scale);}const hpRatio=Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp))),shieldNow=Math.max(0,player.skillShieldHp||0)+(core?.id==='vengeance'?Math.max(0,player.vengeanceShieldHp||0)+Math.max(0,player.vengeanceHealingShield||0):0),shieldRatio=Math.max(0,Math.min(1,shieldNow/Math.max(1,core?.id==='vengeance'?player.maxHp*1.5:(player.skillShieldMax||player.maxHp))));if(core?.id==='elemental'&&(player.elementalEmpowerTimer||0)>0){const t=performance.now()*.0028,pulse=.5+.5*Math.sin(t*2),radius=player.r+17+pulse*3;ctx.save();const aura=ctx.createRadialGradient(0,0,2,0,0,player.r+31);aura.addColorStop(0,'rgba(255,113,205,.22)');aura.addColorStop(.55,'rgba(117,132,255,.10)');aura.addColorStop(1,'rgba(117,132,255,0)');ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,player.r+31,0,Math.PI*2);ctx.fill();ELEMENTAL_CORE_ELEMENTS.forEach((prism,i)=>{const start=t+i*Math.PI*2/ELEMENTAL_CORE_ELEMENTS.length;ctx.beginPath();ctx.arc(0,0,radius,start,start+Math.PI*.28);ctx.strokeStyle=prism.color;ctx.lineWidth=2.2;ctx.shadowColor=prism.color;ctx.shadowBlur=9+pulse*5;ctx.globalAlpha=.72+pulse*.25;ctx.stroke();});ctx.globalAlpha=.4+pulse*.3;ctx.strokeStyle='#ffffff';ctx.shadowColor='#ff71cd';ctx.shadowBlur=16;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+10+pulse*2,0,Math.PI*2);ctx.stroke();ctx.restore();}if(core?.id==='vengeance'&&(player.vengeanceShieldHp||0)>0){ctx.save();const p=.5+.5*Math.sin(performance.now()*.012);ctx.globalAlpha=.58+p*.22;ctx.strokeStyle='#ff304f';ctx.fillStyle='rgba(255,48,79,.09)';ctx.shadowColor='#ff304f';ctx.shadowBlur=20;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,player.r+14+p*2,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle='#ffc2cc';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,player.r+9,0,Math.PI*2);ctx.stroke();ctx.restore();}if(shieldNow>0&&core?.id!=='remielle'){ctx.save();ctx.globalAlpha=.3+.12*Math.sin(performance.now()*.009);ctx.strokeStyle='#8cecff';ctx.fillStyle='rgba(140,236,255,.08)';ctx.shadowColor='#72dfff';ctx.shadowBlur=20;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,player.r+12,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
if(!playerSprite){
 ctx.strokeStyle=core?.id==='nova'?'#ff9a59':(core?.color||'#72f6ff');ctx.lineWidth=core?.id==='nova'?1.5:1;ctx.globalAlpha*=.45+pulse*.35;ctx.beginPath();ctx.arc(0,0,player.r+4+pulse*2,0,Math.PI*2);ctx.stroke();
}
ctx.globalAlpha=player.inv>0&&Math.floor(performance.now()/75)%2===0?.4:1;
if(!playerSprite&&core?.id==='nova'){
// Aether's binary singularity: pale-gold photon rings with near-white highlights.
const t=performance.now()*.001,orbit=t*.72,pulse=.5+.5*Math.sin(t*2);
const sep=player.r*.58,br=player.r*.57,rx=player.r+29,ry=player.r+7;
ctx.save();ctx.globalCompositeOperation='source-over';
// Rear accretion arcs: a crisp bright line plus a wider translucent halo.
ctx.globalAlpha=.22+.10*pulse;ctx.strokeStyle='#fff0a6';ctx.lineWidth=7;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,Math.PI,Math.PI*2);ctx.stroke();
ctx.globalAlpha=.96;ctx.strokeStyle='#fff7cf';ctx.lineWidth=2.4;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,Math.PI,Math.PI*2);ctx.stroke();
ctx.globalAlpha=.95;ctx.strokeStyle='#ffffff';ctx.lineWidth=1;
ctx.beginPath();ctx.ellipse(0,0,rx-5,ry-2,-.08,Math.PI,Math.PI*2);ctx.stroke();
for(let i=0;i<2;i++){
 const x=(i===0?1:-1)*Math.cos(orbit)*sep,y=(i===0?1:-1)*Math.sin(orbit)*sep*.42;
 // Black event horizons with layered pale-gold photon rings.
 ctx.globalAlpha=.18+.08*pulse;ctx.strokeStyle='#fff0a6';ctx.lineWidth=5;
 ctx.beginPath();ctx.arc(x,y,br+1.2,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=1;ctx.fillStyle='#000000';ctx.beginPath();ctx.arc(x,y,br,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=i===0?'#ffffff':'#fff0a6';ctx.lineWidth=1.35+pulse*.25;
 ctx.beginPath();ctx.arc(x,y,br+1,0,Math.PI*2);ctx.stroke();
}
ctx.globalAlpha=.24+.10*pulse;ctx.strokeStyle='#fff7cf';ctx.lineWidth=7;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,0,Math.PI);ctx.stroke();
ctx.globalAlpha=.98;ctx.strokeStyle='#fff7cf';ctx.lineWidth=2.5;
ctx.beginPath();ctx.ellipse(0,0,rx,ry,-.08,0,Math.PI);ctx.stroke();
ctx.globalAlpha=.98;ctx.strokeStyle='#fff7cf';ctx.lineWidth=1;
ctx.beginPath();ctx.ellipse(0,0,rx-5,ry-2,-.08,0,Math.PI);ctx.stroke();
// Four tiny moving points; no per-frame glow or gradient allocations.
for(let i=0;i<4;i++){
 const a=orbit*1.7+i*Math.PI/2,x=Math.cos(a)*(player.r+17),y=Math.sin(a)*(player.r+5);
 ctx.globalAlpha=.5+.35*Math.sin(t*3+i);ctx.fillStyle=i%2?'#fff0a6':'#ffffff';ctx.fillRect(x-1,y-1,2,2);
}
ctx.restore();
}
if(!playerSprite&&core?.id==='frost'){ctx.strokeStyle='#8cecff';ctx.globalAlpha=.8;for(let i=0;i<4;i++){let a=performance.now()*.001+i*Math.PI/2;ctx.beginPath();ctx.moveTo(Math.cos(a)*11,Math.sin(a)*11);ctx.lineTo(Math.cos(a)*15,Math.sin(a)*15);ctx.stroke()}ctx.globalAlpha=1;}if(core?.id==='ember'&&(player.evoTier||0)>0){const t=performance.now()*.004;ctx.save();ctx.globalAlpha=.55+.2*Math.sin(t);ctx.strokeStyle='#ff9b45';ctx.fillStyle='#ff6b35';ctx.shadowColor='#ff6b35';ctx.shadowBlur=12+player.evoTier*3;for(let i=0;i<4+player.evoTier*2;i++){const a=t+i*Math.PI*2/(4+player.evoTier*2),inner=orbSize+3,outer=inner+5+player.evoTier*2;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.quadraticCurveTo(Math.cos(a+.16)*outer*1.2,Math.sin(a+.16)*outer*1.2,Math.cos(a)*outer,Math.sin(a)*outer);ctx.quadraticCurveTo(Math.cos(a-.12)*outer*.8,Math.sin(a-.12)*outer*.8,Math.cos(a)*inner,Math.sin(a)*inner);ctx.fill();}ctx.restore();}if(core?.id==='frost'&&(player.evoTier||0)>0){ctx.save();ctx.strokeStyle='#aaf3ff';ctx.fillStyle='rgba(150,235,255,.28)';ctx.shadowColor='#8cecff';ctx.shadowBlur=8+player.evoTier*3;for(let i=0;i<4+player.evoTier*2;i++){const a=performance.now()*.0005+i*Math.PI*2/(4+player.evoTier*2),rr=player.r+5+player.evoTier*2;ctx.save();ctx.translate(Math.cos(a)*rr,Math.sin(a)*rr);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-3-player.evoTier);ctx.lineTo(3+player.evoTier,0);ctx.lineTo(0,3+player.evoTier);ctx.lineTo(-3-player.evoTier,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}ctx.restore();}if(core?.id==='nova'&&(player.sideCannons||0)>0){
 const emitterCount=Math.max(1,Math.min(2,player.sideCannons||0)),t=performance.now()*.001;
 // Side Cannon emitters are tiny event horizons embedded in Aether's rim.
 // Each perk rank adds one emitter, placed at the edge where its beam exits.
 const emitterAngles=Array.from({length:emitterCount},(_,i)=>t*1.4+i*Math.PI*2/emitterCount);
 for(let i=0;i<emitterCount;i++){
  const a=emitterAngles[i],rr=player.r+2.5,x=Math.cos(a)*rr,y=Math.sin(a)*rr,pulse=.5+.5*Math.sin(t*8+i*2.1);
  ctx.save();ctx.translate(x,y);
  const glow=ctx.createRadialGradient(0,0,1,0,0,7+pulse*1.5);
  glow.addColorStop(0,'rgba(255,255,255,.95)');glow.addColorStop(.28,'rgba(255,231,160,.72)');glow.addColorStop(.62,'rgba(255,190,92,.2)');glow.addColorStop(1,'rgba(255,190,92,0)');
  ctx.globalCompositeOperation='lighter';ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,7+pulse*1.5,0,Math.PI*2);ctx.fill();
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#02030a';ctx.strokeStyle='#ffe7a0';ctx.lineWidth=.8;ctx.shadowColor='#fff0ad';ctx.shadowBlur=5+pulse*4;
  ctx.beginPath();ctx.arc(0,0,2.6,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,246,205,.95)';ctx.lineWidth=.65;ctx.beginPath();ctx.ellipse(0,0,4.2,1.5,t*.8+i,0,Math.PI*2);ctx.stroke();
  ctx.restore();
 }
}
if(core?.id==='nova'&&(player.evoTier||0)>0){ctx.save();ctx.strokeStyle='#ff9a59';ctx.shadowColor='#ff9a59';ctx.shadowBlur=0;ctx.lineWidth=1+player.evoTier*.25;for(let i=0;i<player.evoTier;i++){ctx.globalAlpha=.6-i*.08;ctx.beginPath();ctx.ellipse(0,0,player.r+7+i*5,player.r+3+i*4,performance.now()*.0007*(i%2?1:-1),0,Math.PI*2);ctx.stroke();}ctx.restore();}if(core?.id==='nature'&&(player.evoTier||0)>0){const tier=Math.min(4,player.evoTier),t=performance.now()*.001;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const ringR=player.r+7+tier*2.5;ctx.globalAlpha=.58+tier*.07;ctx.strokeStyle='#70e58a';ctx.shadowColor='#4cff82';ctx.shadowBlur=8+tier*4;ctx.lineWidth=1+tier*.35;ctx.setLineDash(tier>=2?[3,4]:[2,5]);ctx.lineDashOffset=-t*12;ctx.beginPath();ctx.arc(0,0,ringR,t*.45,t*.45+Math.PI*1.72);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=.85;for(let i=0;i<2+tier*2;i++){const a=-t*(.45+tier*.08)+i*Math.PI*2/(2+tier*2),inner=player.r+2,outer=player.r+8+tier*3;ctx.save();ctx.rotate(a);ctx.translate((inner+outer)*.5,0);ctx.rotate(Math.PI/2);ctx.fillStyle=i%2?'#b8ff9d':'#55d979';ctx.shadowColor='#70e58a';ctx.shadowBlur=7+tier*2;ctx.beginPath();ctx.moveTo(0,-(4+tier));ctx.quadraticCurveTo(5+tier,-1,0,5+tier);ctx.quadraticCurveTo(-5-tier,-1,0,-(4+tier));ctx.fill();ctx.strokeStyle='#d9ffd0';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(0,-(3+tier));ctx.lineTo(0,3+tier);ctx.stroke();ctx.restore();}if(tier>=2){ctx.globalAlpha=.65;ctx.strokeStyle='#c5ffad';ctx.lineWidth=1.1;for(let i=0;i<4;i++){const a=t*.35+i*Math.PI/2;ctx.beginPath();ctx.moveTo(Math.cos(a)*(player.r+2),Math.sin(a)*(player.r+2));ctx.quadraticCurveTo(Math.cos(a+.35)*(player.r+13+tier*2),Math.sin(a+.35)*(player.r+13+tier*2),Math.cos(a+.55)*(player.r+17+tier*2),Math.sin(a+.55)*(player.r+17+tier*2));ctx.stroke();}}if(tier>=3){for(let i=0;i<tier+2;i++){const a=-t*.8+i*Math.PI*2/(tier+2),rr=player.r+17+Math.sin(t*2+i)*3;ctx.globalAlpha=.55+.35*Math.sin(t*2+i);ctx.fillStyle='#e2ffd1';ctx.shadowBlur=10;ctx.beginPath();ctx.arc(Math.cos(a)*rr,Math.sin(a)*rr,1.2+(tier-2)*.35,0,Math.PI*2);ctx.fill();}}if(tier>=4){ctx.globalAlpha=.8;ctx.strokeStyle='#e0ffc7';ctx.lineWidth=1.2;ctx.shadowBlur=15;for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.18,inner=player.r+8,outer=player.r+20+(i%2)*4;ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a+.12)*outer,Math.sin(a+.12)*outer);ctx.stroke();}}ctx.restore();}
if(!playerSprite&&core?.id==='flash'){const t=performance.now()*.006;ctx.save();ctx.rotate(t*.18);ctx.strokeStyle='#ffe875';ctx.shadowColor='#ffe875';ctx.shadowBlur=13;ctx.lineWidth=1.8;for(let i=0;i<3;i++){const a=i*Math.PI*2/3;ctx.beginPath();ctx.moveTo(Math.cos(a)*5,Math.sin(a)*5);ctx.lineTo(Math.cos(a+.18)*15,Math.sin(a+.18)*15);ctx.lineTo(Math.cos(a-.12)*21,Math.sin(a-.12)*21);ctx.stroke();ctx.beginPath();ctx.arc(Math.cos(a)*17,Math.sin(a)*17,2.1,0,Math.PI*2);ctx.fillStyle='#fffbd0';ctx.fill();}ctx.restore();ctx.fillStyle='#fff';ctx.shadowColor='#ffe875';ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(6,-2);ctx.lineTo(2,1);ctx.lineTo(7,8);ctx.lineTo(-2,3);ctx.lineTo(1,0);ctx.lineTo(-5,-4);ctx.closePath();ctx.fill();}// Ensure Frost and Nature have a solid, colored core beneath their detail effects.
if(!playerSprite&&(core?.id==='frost'||core?.id==='nature')){
 const frost=core.id==='frost';
 const fill=ctx.createRadialGradient(-orbSize*.28,-orbSize*.32,orbSize*.08,0,0,orbSize*1.08);
 if(frost){fill.addColorStop(0,'#ffffff');fill.addColorStop(.28,'#e5fdff');fill.addColorStop(.58,'#8deaff');fill.addColorStop(.82,'#42b9e2');fill.addColorStop(1,'#145b91');}
 else{fill.addColorStop(0,'#e7ffd9');fill.addColorStop(.38,'#8bed9a');fill.addColorStop(.78,'#35b866');fill.addColorStop(1,'#176c48');}
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.shadowBlur=0;
 ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,0,orbSize,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle=frost?'#d7fbff':'#baffad';ctx.lineWidth=1.15;ctx.stroke();ctx.restore();
}
// Keep the portrait upright as aim changes. Preserve the surrounding
// evolution, shield and ability effects and the original collision radius.
const useSprite=playerSprite && !(core.id==='nova'&&skillFx.some(fx=>fx.type==='aetherBlackSun'&&fx.life>0));
if(useSprite)combatVisuals.drawBody(ctx,playerSprite,core,orbSize+8,dash>0);
ctx.rotate(aim);
if(!useSprite&&core?.id==='elemental'){const grad=ctx.createLinearGradient(-orbSize,-orbSize,orbSize,orbSize);ELEMENTAL_CORE_ELEMENTS.forEach((prism,i)=>grad.addColorStop(i/(ELEMENTAL_CORE_ELEMENTS.length-1),prism.color));ctx.fillStyle=grad;ctx.shadowColor='#ff71cd';ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(0,-orbSize-2);ctx.lineTo(orbSize*.92,orbSize*.72);ctx.lineTo(-orbSize*.92,orbSize*.72);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.globalAlpha=.8;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,1.4,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}else if(!useSprite&&core?.id==='flash'){ctx.fillStyle='#fff8bb';ctx.shadowColor='#ffe875';ctx.shadowBlur=16;ctx.beginPath();ctx.moveTo(0,-orbSize-3);ctx.lineTo(orbSize*.7,-orbSize*.1);ctx.lineTo(orbSize*.1,orbSize*.25);ctx.lineTo(orbSize,orbSize+3);ctx.lineTo(-orbSize*.35,orbSize*.3);ctx.lineTo(-orbSize*.05,0);ctx.lineTo(-orbSize,-orbSize*.5);ctx.closePath();ctx.fill();}else if(core?.id==='remielle'){const t=performance.now()*.001;const evo=Math.max(0,player.evoTier||0),starCount=Math.min(12,2+evo*2),starSize=2.2+Math.min(4,evo*.45),shard=orbSize*(1+Math.min(1.1,evo*.09));if(!useSprite){ctx.save();ctx.rotate(t*.32);ctx.shadowColor='#ff9ed8';ctx.shadowBlur=18;ctx.fillStyle='#fff0fb';ctx.strokeStyle='#ff9ed8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-shard*1.25);ctx.lineTo(shard*.42,-shard*.24);ctx.lineTo(shard,0);ctx.lineTo(shard*.28,shard*.25);ctx.lineTo(0,shard*1.05);ctx.lineTo(-shard*.3,shard*.28);ctx.lineTo(-shard,0);ctx.lineTo(-shard*.35,-shard*.25);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}for(let si=0;si<starCount;si++){const a=t*(1.05+si%3*.22)+si*Math.PI*2/starCount;const orbit=orbSize*(1.75+((si%2)*.5)+evo*.08);const sx=Math.cos(a)*orbit,sy=Math.sin(a)*orbit*.78;const pulse=.75+.25*Math.sin(t*5+si);ctx.save();ctx.translate(sx,sy);ctx.rotate(-a+t*.4);ctx.globalAlpha=.65+.35*pulse;ctx.fillStyle=si%3===0?'#fff':'#ffd8f0';ctx.shadowColor='#ff9ed8';ctx.shadowBlur=7+evo;ctx.beginPath();ctx.moveTo(0,-starSize*1.7*pulse);ctx.lineTo(starSize*.42,0);ctx.lineTo(0,starSize*1.7*pulse);ctx.lineTo(-starSize*.42,0);ctx.lineTo(0,-starSize*1.7*pulse);ctx.fill();ctx.beginPath();ctx.moveTo(-starSize*1.25*pulse,0);ctx.lineTo(0,-starSize*.38);ctx.lineTo(starSize*1.25*pulse,0);ctx.lineTo(0,starSize*.38);ctx.closePath();ctx.fill();ctx.restore();}}else if(!useSprite&&core?.id==='nova'){
const t=performance.now()*.001;
if(skillFx.some(fx=>fx.type==='aetherBlackSun'&&fx.life>0)){
 ctx.save();const pulse=.5+.5*Math.sin(t*3),r=orbSize+3+player.r*.3;
 ctx.globalAlpha=.28+.12*pulse;ctx.strokeStyle='#fff0a6';ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,0,r*3.9,r*1.2,t*.25,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=.9;ctx.strokeStyle='#fff7cf';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(0,0,r*3.9,r*1.2,t*.25,0,Math.PI*2);ctx.stroke();
 ctx.globalAlpha=.6;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(0,0,r*2.7,r*.78,-t*.35,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle='#000';ctx.beginPath();ctx.arc(0,0,r*1.35,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff7cf';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,r*1.38,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<8;i++){const a=-t*1.4+i*Math.PI/4,rr=r*(2.05+(i%2)*.28);ctx.globalAlpha=.55+.3*Math.sin(t*4+i);ctx.fillStyle=i%2?'#fff0a6':'#ffffff';ctx.fillRect(Math.cos(a)*rr-1,Math.sin(a)*rr*.38-1,2,2);}
 ctx.restore();
}else{
 const sep=orbSize*.48,br=orbSize*.52;ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=.2;ctx.strokeStyle='#fff0a6';ctx.lineWidth=4;
 for(let i=0;i<2;i++){const a=t*.72+i*Math.PI,x=Math.cos(a)*sep,y=Math.sin(a)*sep*.4;ctx.beginPath();ctx.arc(x,y,br+1.2,0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=1;for(let i=0;i<2;i++){const a=t*.72+i*Math.PI,x=Math.cos(a)*sep,y=Math.sin(a)*sep*.4;ctx.fillStyle='#000';ctx.beginPath();ctx.arc(x,y,br,0,Math.PI*2);ctx.fill();ctx.strokeStyle=i===0?'#ffffff':'#fff0a6';ctx.lineWidth=1.25;ctx.beginPath();ctx.arc(x,y,br+.65,0,Math.PI*2);ctx.stroke();}ctx.restore();
}
}else if(core?.id==='ember'){
ctx.save();ctx.globalCompositeOperation='lighter';
if(!useSprite){
const pulse=.5+.5*Math.sin(performance.now()*.004);
const glow=ctx.createRadialGradient(0,0,orbSize*.12,0,0,orbSize*2.15);
glow.addColorStop(0,'rgba(255,255,220,1)');
glow.addColorStop(.22,'rgba(255,194,91,.78)');
glow.addColorStop(.52,'rgba(255,126,43,.28)');
glow.addColorStop(1,'rgba(255,90,24,0)');
ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,orbSize*2.15,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=.75+pulse*.2;ctx.strokeStyle='#ff9c65';ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,0,orbSize*(1.22+pulse*.04),0,Math.PI*2);ctx.stroke();
ctx.globalAlpha=1;ctx.fillStyle='#ff9c65';ctx.beginPath();ctx.arc(0,0,orbSize,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#ffe2a0';ctx.beginPath();ctx.arc(-orbSize*.12,-orbSize*.12,orbSize*.72,0,Math.PI*2);ctx.fill();
ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.arc(-orbSize*.16,-orbSize*.16,orbSize*.4,0,Math.PI*2);ctx.fill();
}
// Lightweight cinders: fewer particles, no per-particle canvas shadow blur.
const emberTime=combatVisuals.time;
for(let i=0;i<(reducedMotion.matches?0:useSprite?3:7);i++){
 const drift=(emberTime*(.18+(i%3)*.045)+i*.173)%1;
 const angle=i*2.399963+emberTime*(i%2?.18:-.13);
 const radius=orbSize*(1.3+drift*1.05);
 const px=Math.cos(angle)*radius;
 const py=Math.sin(angle)*radius*.82-drift*orbSize*.4;
 const size=(i%3===0?1.55:1)*(1-drift*.3);
 ctx.globalAlpha=.62*(1-drift)*(.8+.2*Math.sin(emberTime*6+i));
 ctx.fillStyle=i%3===0?'#fff0ad':i%3===1?'#ffb34b':'#ff7433';
 ctx.beginPath();ctx.arc(px,py,size,0,Math.PI*2);ctx.fill();
}
ctx.globalAlpha=1;
ctx.restore();}
if(player.evoTier>0){ctx.strokeStyle=core?.color||'#fff';ctx.lineWidth=1.5;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(0,0,orbSize+4+(player.evoTier%2),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.font='7px monospace';ctx.textAlign='center';ctx.fillText('+'+player.evoTier,0,-orbSize-7);}const aimStarColor=core?.id==='ember'?'#ffcf78':core?.id==='frost'?'#aaf3ff':core?.id==='nova'?'#ffb477':core?.id==='nature'?'#a7ffb4':core?.id==='elemental'?'#ffffff':core?.id==='vengeance'?'#ff9aaa':core?.id==='flash'?'#fff2a8':'#ffbde9';const tip=orbSize+(useSprite?9:5),p=.8+.2*Math.sin(performance.now()*.012);ctx.save();ctx.translate(tip,0);ctx.rotate(performance.now()*.003);ctx.globalAlpha=.85+.15*p;ctx.fillStyle='#fff';ctx.strokeStyle=aimStarColor;ctx.lineWidth=.8;ctx.shadowColor=aimStarColor;ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(0,-3.8*p);ctx.lineTo(1.25,0);ctx.lineTo(0,3.8*p);ctx.lineTo(-1.25,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-2.5,0);ctx.lineTo(2.5,0);ctx.moveTo(0,-2.5);ctx.lineTo(0,2.5);ctx.stroke();ctx.restore();ctx.shadowBlur=0;ctx.restore();
if(!playerSprite){ctx.strokeStyle=(core?.color||'#5ce9ff')+'77';ctx.beginPath();ctx.arc(player.x,player.y,player.r+5,0,Math.PI*2);ctx.stroke();}
// Compact health/shield bars float above the player; no numbers and no circular health indicator.
const barW=34,barH=4,barX=Math.round(player.x-barW/2),barY=Math.round(player.y-player.r-15);
ctx.save();ctx.shadowBlur=0;ctx.fillStyle='rgba(5,8,18,.9)';ctx.fillRect(barX-1,barY-1,barW+2,barH+5);ctx.fillStyle='#283044';ctx.fillRect(barX,barY,barW,barH);ctx.fillStyle=hpRatio<.3?'#ff405f':'#ff709d';ctx.fillRect(barX,barY,barW*hpRatio,barH);ctx.fillStyle='#283044';ctx.fillRect(barX,barY+barH+1,barW,2);if(shieldNow>0){ctx.fillStyle='#ffffff';ctx.fillRect(barX,barY+barH+1,barW*shieldRatio,2);if(core?.id==='vengeance'){ctx.save();ctx.font='bold 7px monospace';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillStyle='#ffd4dc';ctx.shadowColor='#ff304f';ctx.shadowBlur=4;ctx.fillText('+'+Math.ceil(shieldNow),player.x,barY-2);ctx.restore();}}ctx.restore();drawDashChargeDiamonds();}
if(state==='collapse'&&blackHole){ctx.save();ctx.textAlign='center';if(blackHole.isObjectiveClear){const t=Math.max(0,Math.min(1,Number.isFinite(collapseAge)?collapseAge/1.15:0)),ease=1-Math.pow(1-t,3),pulse=Math.max(24,24+ease*Math.max(1,Number.isFinite(W)?W:1,Number.isFinite(H)?H:1)*.62);let accent='#72f6ff',headline='OBJECTIVE COMPLETE',subline='ROUTE STABILIZED';if(clearFxType==='defense'){accent='#83ffc5';headline='DEFENSE SUCCESSFUL';subline='VESSEL SECURED'}else if(clearFxType==='cargo'){accent='#ffe38a';headline='CARGO DELIVERED';subline='TRANSFER COMPLETE'}else if(clearFxType==='survival'){accent='#72f6ff';headline='SURVIVAL CONFIRMED';subline='THREAT WINDOW CLOSED'}else if(clearFxType==='horde'||clearFxType==='ambush'){accent='#ff9ed8';headline='HOSTILES ELIMINATED';subline='COMBAT ZONE SECURE'}ctx.globalAlpha=.10+(1-t)*.16;ctx.fillStyle=accent;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;ctx.strokeStyle=accent;ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.globalAlpha=Math.max(.08,.72-t*.62-i*.14);ctx.beginPath();ctx.arc(W/2,H/2,Math.max(1,pulse-i*34),0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1;ctx.lineWidth=3;ctx.beginPath();ctx.arc(W/2,H/2,Math.max(8,54-t*18),-Math.PI*.8,-Math.PI*.8+Math.PI*2*t);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(W/2-15,H/2);ctx.lineTo(W/2-4,H/2+12);ctx.lineTo(W/2+20,H/2-17);ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 16px monospace';ctx.fillText(headline,W/2,36);ctx.fillStyle=accent;ctx.font='bold 10px monospace';ctx.fillText(subline,W/2,H-20)}else{const t=Math.max(0,Math.min(1,collapseAge/2.45)),ease=1-Math.pow(1-t,3),coreR=Math.max(1,blackHole.r||1),cx=blackHole.x,cy=blackHole.y;ctx.globalAlpha=.025+(1-t)*.13;ctx.fillStyle='#b28cff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;const flash=Math.max(0,1-t*4.5);if(flash>0){const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(8,coreR+ease*100));glow.addColorStop(0,`rgba(255,255,255,${flash*.9})`);glow.addColorStop(.16,`rgba(210,190,255,${flash*.55})`);glow.addColorStop(1,'rgba(150,100,255,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,Math.max(8,coreR+ease*100),0,Math.PI*2);ctx.fill()}ctx.save();ctx.translate(cx,cy);ctx.rotate(collapseAge*1.7);ctx.globalAlpha=Math.max(0,1-t*.9);const debrisCount=18;for(let i=0;i<debrisCount;i++){const a=i*Math.PI*2/debrisCount,travel=coreR+ease*(45+(i%5)*17),x=Math.cos(a)*travel,y=Math.sin(a)*travel*.72;ctx.save();ctx.translate(x,y);ctx.rotate(a+collapseAge*(i%2?2:-2));ctx.fillStyle=['#ffffff','#d9c2ff','#9b82ff','#72f6ff'][i%4];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(-2,-5-(i%4));ctx.lineTo(3,0);ctx.lineTo(-1,6+(i%3));ctx.closePath();ctx.fill();ctx.restore()}ctx.restore();ctx.globalAlpha=Math.max(0,1-t*1.6);ctx.strokeStyle='#f4eaff';ctx.shadowColor='#c9a7ff';ctx.shadowBlur=22;ctx.lineWidth=2.5*(1-t)+.5;ctx.beginPath();ctx.arc(cx,cy,Math.max(1,coreR+ease*115),0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='bold 16px monospace';ctx.fillText('SINGULARITY COLLAPSING',W/2,36)}ctx.restore()}if(state==='start'){ctx.fillStyle='#fff';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(state==='start'?'VOID PROTOCOL · CAMPAIGN READY':'CHOOSE A CORE TO BEGIN',W/2,H-24)}else if(state==='collapse'){ctx.fillStyle=blackHole?.isObjectiveClear?'#72f6ff':'#d8c5ff';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText(blackHole?.isObjectiveClear?(clearFxType==='defense'?'DEFENSE COMPLETE · ROUTE STABILIZING':clearFxType==='cargo'?'CARGO DELIVERED · ROUTE STABILIZING':clearFxType==='survival'?'SURVIVAL COMPLETE · ROUTE STABILIZING':(clearFxType==='horde'||clearFxType==='ambush')?'HOSTILES ELIMINATED · ROUTE STABILIZING':'OBJECTIVE COMPLETE · ROUTE STABILIZING'):'SINGULARITY DESTROYED · STABILIZING WORMHOLES…',W/2,H-20)}else if(state==='portal'){/* Portal guidance is already shown in the notification box. */}
if(state==='levelup'){ctx.fillStyle='#ffb5df';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText('LEVEL UP · SELECT A PERK',W/2,H-20)}if(state==='upgrade'){ctx.fillStyle='#ffe38a';ctx.font='12px monospace';ctx.textAlign='center';ctx.fillText('ANOMALY COLLAPSED · SELECT EVOLUTION',W/2,H-20)}
if(state==='portal'&&portals.length&&player){
 const label=shards+' VOID SHARDS',y=player.y+player.r+25;
 ctx.save();
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px monospace';
 const width=ctx.measureText(label).width+40;
 ctx.fillStyle='rgba(7,9,20,.92)';ctx.strokeStyle='rgba(255,227,138,.9)';ctx.lineWidth=1;
 ctx.fillRect(player.x-width/2,y-11,width,22);
 ctx.strokeRect(player.x-width/2,y-11,width,22);
 ctx.fillStyle='#ffe38a';
 const x=player.x-width/2+15;
 if(!drawIcon(ctx,'shards',x,y,16))ctx.fillText('⬡',x,y);
 ctx.fillText(label,player.x+9,y);
 ctx.restore();
}
// Nature vine attack visuals and binding coils.
for(const fx of skillFx){if(fx.type==='aetherTwinBeam'){
 combatVisuals.streak(ctx,'nova',fx.x1,fx.y1,fx.x2,fx.y2,fx.life/fx.max);
 ctx.save();const alpha=Math.max(0,fx.life/fx.max);ctx.globalAlpha=alpha;ctx.strokeStyle=fx.color||'#ffe7a0';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=7;ctx.lineCap='round';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(fx.x1,fx.y1);ctx.lineTo(fx.x2,fx.y2);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#090b12';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(fx.x1,fx.y1);ctx.lineTo(fx.x2,fx.y2);ctx.stroke();ctx.restore();}else if(['aetherStasis','aetherWell','aetherUltWell','aetherBlackSun','aetherCollapse'].includes(fx.type)){drawAetherSingularity(fx);}else if(fx.type==='levelUpHalo'){ctx.save();const p=1-Math.max(0,fx.life/fx.max);ctx.globalAlpha=Math.sin(Math.PI*p)*.9;ctx.strokeStyle='#ffd76a';ctx.shadowColor='#ffc857';ctx.shadowBlur=18;ctx.lineWidth=2.5*(1-p*.55);ctx.beginPath();ctx.arc(fx.x,fx.y,fx.r+p*48,0,Math.PI*2);ctx.stroke();ctx.restore();}else if(fx.type==='bossSummonPulse'||fx.type==='bossShieldPulse'){ctx.save();const f=Math.max(0,fx.life/fx.max),progress=1-f;ctx.globalAlpha=f*.9;ctx.strokeStyle=fx.color||'#a8f6ff';ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.lineWidth=fx.type==='bossShieldPulse'?3:2;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,fx.radius*(.35+progress*.8)),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=f*.35;ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(fx.x,fx.y,Math.max(2,fx.radius*progress*.8),0,Math.PI*2);ctx.fill();ctx.restore();}else if(fx.type==='natureRay'){
 combatVisuals.streak(ctx,'nature',fx.x,fx.y,fx.tx,fx.ty,fx.life/fx.max);
 ctx.save();const fade=Math.max(0,fx.life/fx.max);const dx=fx.tx-fx.x,dy=fx.ty-fx.y,angle=Math.atan2(dy,dx);ctx.globalAlpha=fade;ctx.lineCap='round';ctx.shadowColor='#39ff79';ctx.shadowBlur=10;ctx.strokeStyle='rgba(32,112,48,.48)';ctx.lineWidth=fx.width*2;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();ctx.shadowBlur=5;ctx.strokeStyle='#39ff79';ctx.lineWidth=fx.width*.7;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#d2ffda';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(fx.tx,fx.ty);ctx.stroke();for(let n=1;n<=13;n++){const t=n/14,x=fx.x+dx*t,y=fx.y+dy*t,side=n%2?1:-1;ctx.save();ctx.translate(x,y);ctx.rotate(angle+side*.85);ctx.fillStyle=n%2?'#77f58b':'#c9ffd1';ctx.beginPath();ctx.ellipse(side*(fx.width*.55),0,2,7,side*.35,0,Math.PI*2);ctx.fill();ctx.restore()}ctx.restore();}else if(fx.type==='natureMuzzle'){ctx.save();const f=Math.max(0,fx.life/fx.max);ctx.globalAlpha=f;ctx.translate(fx.x,fx.y);ctx.shadowColor='#39ff79';ctx.shadowBlur=18;ctx.strokeStyle='#baffca';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,fx.radius*(1.25-f*.25),0,Math.PI*2);ctx.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2+performance.now()*.008;ctx.fillStyle=i%2?'#39ff79':'#c8ffd5';ctx.beginPath();ctx.ellipse(Math.cos(a)*fx.radius*.7,Math.sin(a)*fx.radius*.7,2.5,5,a,0,Math.PI*2);ctx.fill();}ctx.restore();}else if(fx.type==='natureVine'){
 combatVisuals.streak(ctx,'nature',fx.x,fx.y,fx.tx,fx.ty,fx.life/fx.max);
 ctx.save();ctx.globalAlpha=Math.min(1,fx.life/fx.max);ctx.strokeStyle='#70e58a';ctx.shadowColor='#70e58a';ctx.shadowBlur=5;ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(fx.x,fx.y);const mx=(fx.x+fx.tx)/2,my=(fx.y+fx.ty)/2;ctx.quadraticCurveTo(mx+Math.sin(performance.now()*.03)*9,my+Math.cos(performance.now()*.025)*9,fx.tx,fx.ty);ctx.stroke();ctx.strokeStyle='#c7ffd0';ctx.lineWidth=.85;ctx.stroke();ctx.restore();}else if(fx.type==='vineImpact'){ctx.save();ctx.globalAlpha=Math.min(1,fx.life/fx.max);ctx.strokeStyle='#c7ffd0';ctx.shadowColor='#70e58a';ctx.shadowBlur=14;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(fx.x,fx.y,fx.radius*(1-fx.life/fx.max*.35),0,Math.PI*2);ctx.stroke();ctx.restore();}else if(fx.type==='vineLeaf'){ctx.save();ctx.globalAlpha=Math.min(1,fx.life/fx.max);ctx.translate(fx.x,fx.y);ctx.rotate(performance.now()*.006);ctx.fillStyle='#70e58a';ctx.shadowColor='#70e58a';ctx.shadowBlur=7;ctx.beginPath();ctx.ellipse(0,0,3,7,.6,0,Math.PI*2);ctx.fill();ctx.restore();}}
// Side Cannons are represented visually as small companion stars matching the selected core.
if(player&&core&&(player.sideCannons||0)>0&&['playing','paused','portal','collapse','levelup','upgrade','shop'].includes(state)){
 ctx.save();
 const count=Math.min(4,Math.max(2,(player.sideCannons||0)*2));
 const color=core.color||({ember:'#ff9c65',frost:'#8cecff',nova:'#fff0a6',remielle:'#ff9ed8',nature:'#70e58a',flash:'#ffe875',elemental:'#ff71cd',vengeance:'#ff304f'}[core.id]||'#72f6ff');
 const time=performance.now()*.001;
 for(let i=0;i<count;i++){
  const a=time*1.25+i*Math.PI*2/count;
  const orbit=player.r+11+Math.sin(time*2+i)*1.5;
  const x=player.x+Math.cos(a)*orbit,y=player.y+Math.sin(a)*orbit;
  const size=2.8+Math.sin(time*4+i*1.7)*.45;
  ctx.save();ctx.translate(x,y);ctx.rotate(time*1.8+i);
  ctx.globalAlpha=.78+Math.sin(time*3+i)*.18;ctx.shadowColor=color;ctx.shadowBlur=10;ctx.fillStyle=color;
  ctx.beginPath();ctx.moveTo(0,-size*1.8);ctx.lineTo(size*.55,-size*.35);ctx.lineTo(size*1.55,0);ctx.lineTo(size*.45,size*.35);ctx.lineTo(0,size*1.8);ctx.lineTo(-size*.45,size*.35);ctx.lineTo(-size*1.55,0);ctx.lineTo(-size*.55,-size*.35);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffffff';ctx.globalAlpha*=.8;ctx.beginPath();ctx.arc(0,0,.8,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 ctx.restore();
}
// Elemental Q mini-cores persist between rooms and orbit the player while firing at nearby threats.
if(elementalSummons.length&&player&&state==='playing'){for(const d of elementalSummons){ctx.save();ctx.strokeStyle=d.color+'55';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(d.x,d.y);ctx.stroke();ctx.translate(d.x,d.y);ctx.shadowColor=d.color;ctx.shadowBlur=d.buffTimer>0?24:13;ctx.fillStyle=d.color;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(8,0);ctx.lineTo(0,9);ctx.lineTo(-8,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.rotate(performance.now()*.002);ctx.fillStyle='#ffffff';ctx.fillRect(-2,-2,4,4);if(d.buffTimer>0){ctx.globalAlpha=.85;ctx.strokeStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,13+Math.sin(performance.now()*.01)*2,0,Math.PI*2);ctx.stroke();}ctx.restore();}}
// Nature Core companion sprites and tether glows are drawn above combat entities for clear readability.
if(core?.id==='nature'&&player&&state==='playing'){for(const d of natureDrones){ctx.save();ctx.strokeStyle=d.type==='support'?'rgba(112,229,138,.22)':'rgba(181,255,192,.16)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(d.x,d.y);ctx.stroke();ctx.restore();ctx.save();ctx.translate(d.x,d.y);if((d.empowerTimer||0)>0){ctx.save();const auraPulse=.5+.5*Math.sin(performance.now()*.009+d.angle);ctx.globalAlpha=.18+.10*auraPulse;ctx.fillStyle='#9dffb0';ctx.shadowColor='#8aff9f';ctx.shadowBlur=24;ctx.beginPath();ctx.arc(0,0,22+2*auraPulse,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.8;ctx.strokeStyle='#e2ffe7';ctx.shadowBlur=20;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,18+3*auraPulse,0,Math.PI*2);ctx.stroke();ctx.restore();}if((player.natureUltBuffTimer||0)>0){ctx.save();ctx.globalAlpha=.5+.25*Math.sin(performance.now()/100+d.angle);ctx.shadowBlur=24;ctx.shadowColor='#70ff91';ctx.strokeStyle='#9dffb0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,15+2*Math.sin(performance.now()/130+d.angle),0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(70,255,120,.14)';ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.rotate((d.angle||0)*.4);ctx.shadowBlur=(player.natureUltBuffTimer||0)>0?27:16;ctx.shadowColor=d.type==='support'?'#70e58a':'#b5ffc0';ctx.fillStyle=d.type==='support'?'#2e9d58':'#70e58a';ctx.strokeStyle='#d7ffe0';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(9,0);ctx.lineTo(0,10);ctx.lineTo(-9,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#effff0';ctx.beginPath();ctx.arc(0,0,2.5,0,Math.PI*2);ctx.fill();ctx.restore();ctx.save();ctx.translate(d.x,d.y);ctx.fillStyle='#10261b';ctx.fillRect(-11,-18,22,4);ctx.fillStyle='#83ff9e';ctx.fillRect(-10,-17,20*Math.max(0,d.hp/d.maxHp),2);ctx.strokeStyle='#d7ffe0';ctx.lineWidth=.7;ctx.strokeRect(-11,-18,22,4);ctx.restore();}}
// Portal flight, warp streaks, and full-scene transition fades.
if(portalTransition){
 const tr=portalTransition,travel=Math.max(0,Math.min(1,tr.elapsed/tr.travelDuration)),ease=travel*travel*(3-2*travel),fade=Math.max(0,Math.min(1,(tr.elapsed-1.02)/(tr.duration-1.02))),pulse=.5+.5*Math.sin(performance.now()*.018);
 ctx.save();
 // Warp streaks converge on the selected destination as the core accelerates.
 ctx.globalAlpha=(1-fade)*(.12+ease*.58);ctx.strokeStyle=tr.color;ctx.shadowColor=tr.color;ctx.shadowBlur=10+ease*15;ctx.lineWidth=1;
 for(let i=0;i<30;i++){
  const a=i*Math.PI*2/30+(tr.seed||0)+performance.now()*.00012;
  const inner=8+ease*24,outer=35+ease*Math.max(W,H)*.62;
  ctx.beginPath();ctx.moveTo(tr.x+Math.cos(a)*inner,tr.y+Math.sin(a)*inner);ctx.lineTo(tr.x+Math.cos(a)*outer,tr.y+Math.sin(a)*outer);ctx.stroke();
 }
 // Bright event horizon and expanding destination rings.
 ctx.globalAlpha=(1-fade)*(.65+ease*.3);ctx.strokeStyle=tr.color;ctx.shadowBlur=18+ease*20;ctx.lineWidth=2+ease*2;
 for(let i=0;i<3;i++){const radius=12+ease*(34+i*16)+pulse*4;ctx.globalAlpha=(1-fade)*(.7-i*.16);ctx.beginPath();ctx.ellipse(tr.x,tr.y,radius,radius*(.68+i*.08),performance.now()*.0002*(i%2?1:-1),0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=(1-fade)*.9;ctx.fillStyle='#020207';ctx.beginPath();ctx.arc(tr.x,tr.y,5+ease*20,0,Math.PI*2);ctx.fill();
 // The last part of the flight becomes a deliberate blackout before the next room loads.
 ctx.globalAlpha=fade;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);ctx.restore();
}
if(roomTransition){
 const fade=roomTransition.phase==='out'?Math.min(1,roomTransition.elapsed/roomTransition.fadeOut):1-Math.min(1,roomTransition.elapsed/roomTransition.fadeIn);
 if(fade>0){ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);ctx.restore();}
}
 drawCompanionCombat(ctx);
 // Portal interaction takes place inside the void: hide the arena and render drifting stars.
 if(window.portalInteractionActive===true||(state==='portalTransition'&&portalTransition&&portalTransition.elapsed>=portalTransition.travelDuration)||(state==='portal'&&!$('overlay')?.classList.contains('hidden'))){
  ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);
  const tm=performance.now()*.001;
  for(let i=0;i<110;i++){
   const seed=i*127.1+311.7;
   const x=((Math.sin(seed)*43758.5453)%1+1)%1*W;
   const y=((Math.sin(seed*1.71)*24634.6345)%1+1)%1*H;
   const twinkle=.25+.65*(.5+.5*Math.sin(tm*(1.1+(i%5)*.24)+i));
   const drift=(tm*(3+(i%7)*1.5))%(H+12);
   ctx.globalAlpha=twinkle;ctx.fillStyle=i%9===0?'#9beaff':'#e4e9ff';
   ctx.beginPath();ctx.arc(x,(y+drift)%H, i%13===0?1.5:.65,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }

}
