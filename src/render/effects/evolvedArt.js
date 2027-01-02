// Inlays are drawn in shot-local coordinates, after the regular or signature sprite.
const finishes={
 ember:['#ff6122','#ffdb65',[-16,-4,-6,-1,-10,-5,7,0,-13,4,-6,1]],
 frost:['#46bfff','#caffff',[-12,0,-4,-4,11,0,-4,4]],
 elemental:['#936bff','#ffbcff',[-6,-4,0,-7,6,-3,6,3,0,6,-6,3]],
 vengeance:['#920434','#ff6682',[-13,0,3,-3,12,0,3,3]],
 remielle:['#ffd76b','#fffad6',[-13,0,-3,-1,1,-6,0,-1,11,0,0,1,1,6,-3,1]],
 nature:['#26ad72','#c9ff87',[-8,0,-2,-4,7,0,-2,4]],
 flash:['#ffb62d','#fff8ab'],
 nova:['#bc80ff','#ffe594'],
 corvus:['#774bda','#d8b8ff']
};
const tierOf=p=>Math.min(4,Math.floor((p?.ascension||0)/5));

export function finishShot(g,id,b,p){
 const tier=tierOf(p),art=finishes[id];
 if(!tier||!art?.[2]||b.elementalSummon)return;
 const [shade,light,shape]=art;
 g.save();
 g.translate(b.x,b.y);
 g.rotate(Math.atan2(b.vy,b.vx));
 const size=(b.fromSideCannon?.74:1)*(.76+tier*.07);
 g.scale(size,size);
 g.globalAlpha*=.38+.1*tier;
 g.fillStyle=id==='elemental'?b.color||light:light;
 g.beginPath();
 g.moveTo(shape[0],shape[1]);
 for(let i=2;i<shape.length;i+=2)g.lineTo(shape[i],shape[i+1]);
 g.closePath();g.fill();
 if(tier>=2){
  g.fillStyle=shade;
  g.beginPath();g.moveTo(shape[0],shape[1]);g.lineTo(id==='elemental'?6:7,0);
  g.lineTo(id==='vengeance'?3:-4,3);g.fill();
 }
 if(tier>=3){
  g.strokeStyle='#fffdea';g.lineWidth=1.65;
  g.beginPath();g.moveTo(-6,0);g.lineTo(0,0);g.lineTo(id==='elemental'?0:7,id==='elemental'?-6:0);g.stroke();
 }
 if(tier===4){
  g.fillStyle='#fff';g.fillRect(0,-1.5,3,3);
 }
 g.restore();
}

export function finishBolt(g,arc,p){
 const tier=tierOf(p);
 if(!tier||arc.pts.length<2)return;
 g.save();
 g.globalAlpha*=Math.min(1,arc.life/arc.maxLife)*(.26+.1*tier);
 g.strokeStyle=arc.kind==='charged'||arc.kind?.startsWith('thunder')?'#baffff':'#fff69e';
 g.lineWidth=1+tier*.36;
 g.beginPath();
 for(let i=1;i<arc.pts.length;i++){
  const a=arc.pts[i-1],b=arc.pts[i],side=i%2?1:-1;
  g.moveTo(a.x,a.y);
  g.lineTo((a.x+b.x)/2+side*tier,(a.y+b.y)/2-side*tier);
  g.lineTo(b.x,b.y);
 }
 g.stroke();g.restore();
}

export function finishVine(g,f,p,fade){
 const tier=tierOf(p);
 if(!tier)return;
 const dx=f.tx-f.x,dy=f.ty-f.y,len=Math.hypot(dx,dy);
 g.save();g.translate(f.x,f.y);g.rotate(Math.atan2(dy,dx));
 g.globalAlpha*=fade*(.38+.08*tier);
 g.strokeStyle='#c9ff87';g.lineWidth=1.7;g.beginPath();g.moveTo(0,0);
 const n=2+tier;
 for(let i=0;i<n;i++){
  const x=len*(i+1)/n,side=i%2?1:-1;
  g.quadraticCurveTo(x-len/(2*n),side*(4+tier),x,0);
  if(tier>=2&&i<n-1){g.lineTo(x-5,side*5);g.lineTo(x,0);}
 }
 g.stroke();g.restore();
}

// Source-atop preserves the silhouette and alpha of the isolated ability pass.
// No new pixels outside the cast, including on transparent gaps in the wings.
export function finishCast(g,id,p,v){
 const tier=tierOf(p),art=finishes[id];
 if(!tier||!art)return;
 const q=v.ultimateCast?(v.time-v.ultimateCast.start)/1.24:1;
 const e=v.skillCast?(v.time-v.skillCast.start)/.74:1;
 const lingering=q>=1&&e>=1;
 const field=p.sovereign>0||p.frostStormTimer>0||p.natureUltBuffTimer>0||p.vengeanceUltTimer>0||p.flashFieldTimer>0;
 if(lingering&&!field&&!(p.skillActive>0||p.elementalEmpowerTimer>0))return;
 const large=lingering?field:q<1&&q<=e,age=lingering?.66:large?q:e;
 if(age>=1||age<0)return;
 const radius=large?(v.ultimateCast?.range||340):180;
 const phase=v.reduced?0:age;
 const strength=(.1+tier*.05)*(lingering?.48:Math.max(field||p.skillActive>0||p.elementalEmpowerTimer>0?.48:0,1-age*age));
 g.save();g.translate(p.x,p.y);
 g.globalCompositeOperation='source-atop';
 const ink=g.createRadialGradient(0,0,0,0,0,radius);
 ink.addColorStop(0,id==='nova'?'transparent':art[0]);
 if(id==='nova')ink.addColorStop(.2,'transparent');
 ink.addColorStop(.22+.45*phase,art[1]);
 ink.addColorStop(.36+.45*phase,art[0]);ink.addColorStop(1,art[1]);
 g.globalAlpha=id==='elemental'?strength*.55:strength;g.fillStyle=ink;
 g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.fill();
 if(tier>=2){
  const count=id==='frost'?6:id==='elemental'?4:large?12:8;
  g.rotate((large?1:-1)*phase*.35);
  g.globalAlpha=strength+.08*(1-age);
  g.lineWidth=tier===4?4:2.5;
  g.beginPath();
  for(let i=0;i<count;i++){
   g.rotate(2*Math.PI/count);
   g.strokeStyle=id==='elemental'?['#ff9d69','#82eeff','#baff89','#ffaef9'][i]:tier>=3?'#fffce9':art[1];
   if(id==='elemental')g.beginPath();
   const r=radius;
   g.moveTo(0,0);
   switch(id){
    case 'ember':g.bezierCurveTo(r*.5,-r*.34,r*.64,r*.26,r,0);break;
    case 'frost':
     g.lineTo(r,0);
     for(let j=1;j<=3;j++){
      const x=r*j/4;g.moveTo(x,-r*.09);g.lineTo(x+r*.09,0);g.lineTo(x,r*.09);
     }break;
    case 'flash':g.lineTo(r*.55,-12);g.lineTo(r*.44,11);g.lineTo(r,0);break;
    case 'nature':g.quadraticCurveTo(r*.5,-r*.32,r,0);g.quadraticCurveTo(r*.55,r*.17,0,0);break;
    case 'elemental':g.lineTo(r,0);g.lineTo(0,r);break;
    case 'vengeance':g.lineTo(r,-r*.14);g.lineTo(r*.3,0);break;
    case 'remielle':g.quadraticCurveTo(r*.72,0,r,-r*.27);break;
    case 'corvus':g.bezierCurveTo(r*.18,r*.21,r*.74,-r*.14,r,-r*.4);break;
    case 'nova':if((i+1)/count<.28)continue;g.moveTo(r*(i+1)/count,0);g.arc(0,0,r*(i+1)/count,0,Math.PI*1.6);break;
   }
   if(id==='elemental')g.stroke();
  }
  if(id!=='elemental')g.stroke();
 }
 g.restore();
}
