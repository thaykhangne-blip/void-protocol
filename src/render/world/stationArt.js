// The dock footprints are shared by navigation, touch input and artwork.
import {orbit,portalBloom,caption,routeHit} from './routeArt.js?v=5';

const tau=Math.PI*2;
const symbols={
 repair:'repair',damage:'star',rate:'rapid',hull:'shield',resonance:'sun',
 sidecannons:'side-cannons',missilesalvo:'missiles',ultimate:'crown',pierce:'rapid',
 siphon:'heart',ricochet:'ricochet',chain:'lightning',critpayload:'target',
 salvage:'shards',capacitor:'lightning',magnetar:'magnet',pulse:'sun',lightfield:'sun',
 cooldown:'clock',glass:'crimson',cycle:'rapid',plating:'shield',overcharged:'star'
};
const icons={'♥':'heart','ϟ':'lightning','✦':'star','◷':'clock','◎':'target','✚':'repair',
 '»':'rapid','↗':'ricochet','⬡':'shield','✹':'sun','▦':'shield','➤':'speed','↠':'missiles'};

export function layoutStation(s,w,h){
 const {bay,pilot}=s;
 pilot.x=bay.u*w;pilot.y=bay.v*h;
 const span=Math.min(w*.9,h*1.66),r=Math.min(39,w*.048,h*.046);
 s.span=span;s.radius=r;
 s.pageCount=Math.max(1,Math.ceil(s.items.length/6));
 bay.page=Math.min(bay.page,s.pageCount-1);
 s.docks=s.items.slice(6*bay.page,6*bay.page+6);
 Object.assign(s.exit,{x:w/2,y:h*.136,r:r*1.08});
 const count=s.docks.length;
 // Keep the hub clear for the carousel even on a short final page.
 const center=s.canReroll||s.pageCount>1;
 const slots=center&&count%2?count+1:count;
 for(const [i,d] of s.docks.entries()){
  const side=i%2===0?-1:1;
  let x=0,y=0;
  if(slots===2)x=side*.29;
  if(slots===3){
   x=(i-1)*.31;y=i===1?-.05:.05;
  }
  if(slots>=4){
   const row=Math.floor(i/2);
   x=side*(row===1 ? .36 : .29);
   y=(row-(slots===4 ? .5 : 1))*(slots===4 ? .28 : .222);
  }
  Object.assign(d,{x:w/2+span*x,y:h*(.435+y),r:slots===1?r*1.42:r});
 }
 if(center){
  s.docks.push({cycle:true,x:w/2,y:h*.435,r:r*1.14,
   icon:'exchange',title:s.canReroll?'REROLL STOCK':'ROTATE STOCK',
   desc:s.canReroll?'Roll new offers for free. Purchased items stay sold.':'Switch to the next set of terminals.'});
 }
}

export function nearDock(s){
 let nearest=null,best=Infinity;
 for(const d of s.docks){
  const distance=Math.hypot(d.x-s.pilot.x,d.y-s.pilot.y);
  if(distance<best&&distance<=d.r*2.06+5){nearest=d;best=distance;}
 }
 return nearest;
}

export function stationDockAt(s,point){
 if(routeHit(s.exit,point.x,point.y))return s.exit;
 return s.docks.find(d=>Math.hypot(point.x-d.x,point.y-d.y)<d.r*1.48+6)||null;
}

function ring(g,x,y,r,color,line=1,start=0,end=tau){
 g.strokeStyle=color;g.lineWidth=line;g.beginPath();g.arc(x,y,r,start,end);g.stroke();
}
function rect(g,x,y,w,h,color){
 g.fillStyle=color;g.fillRect(x,y,w,h);
}
function plate(g,w,h,cut,fill,edge){
 const x=w/2,y=h/2;
 g.beginPath();g.moveTo(-x+cut,-y);g.lineTo(x-cut,-y);g.lineTo(x,-y+cut);
 g.lineTo(x,y-cut);g.lineTo(x-cut,y);g.lineTo(-x+cut,y);g.lineTo(-x,y-cut);g.lineTo(-x,-y+cut);
 g.closePath();g.fillStyle=fill;g.fill();
 if(edge){g.strokeStyle=edge;g.lineWidth=1.5;g.stroke();}
}
function light(g,x,y,r,color){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,color+'a0');grad.addColorStop(.35,color+'48');grad.addColorStop(1,color+'00');
 rect(g,x-r,y-r,2*r,2*r,grad);
}

// Segmented pressure hull with recessed cargo rails and a clear launch lane.
function drawHull(g,s,w,h,t){
 const {span,radius:r,gate}=s,ink=gate.color;
 const cx=w/2,cy=h*.444;
 g.save();g.translate(cx,cy);
 const hh=h*.71,k=Math.min(span*.18,hh*.26);
 g.translate(0,r*.35);plate(g,span,hh,k,'#020712','#253c55');g.translate(0,-r*.35);
 plate(g,span,hh,k,'#162739','#4c6378');
 plate(g,span-r*.39,hh-r*.38,k,'#081220',ink+'65');
 plate(g,span-r*.84,hh-r*.84,k,'#101f31','#2d4356');
 const floor=g.createRadialGradient(0,0,0,0,0,span*.48);
 floor.addColorStop(0,'#142d45');floor.addColorStop(1,'#060d1a');
 plate(g,span-r*1.38,hh-r*1.38,k*.87,floor,'#305068');
 g.save();g.clip();
 const pitch=r*1.22;
 for(let i=-Math.ceil(span/pitch);i<span/pitch;i++){
  rect(g,i*pitch,-hh,1,hh*2,'#506b812a');
  rect(g,-span,i*pitch,span*2,1,'#506b812a');
 }
 // Recessed service bays sit beneath the floor, clear of terminal labels.
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   g.save();g.translate(side*span*.18,end*hh*.384);
   const size=Math.min(span*.17,r*6.4);
   plate(g,size,1.56*r,r*.29,'#142538','#233c51');
   plate(g,size*.92,1.23*r,r*.19,'#060e1a','#263e56');
   for(let j=-4;j<=4;j++){
    const x=j*size*.091;
    rect(g,x-size*.026,-r*.49,size*.052,r*.98,'#1b3045');
    rect(g,x-size*.026,-r*.49,size*.012,r*.98,'#314458');
   }
   rect(g,-size*.34,r*.62,size*.68,1.5,ink+'80');
   g.restore();
   g.save();g.translate(side*span*.4,end*hh*.225);g.rotate(side*end*Math.PI/4);
   for(let i=-2;i<=2;i++){
    rect(g,i*r*.33,-r*.4,r*.18,r*.8,ink+'35');
   }
   g.restore();
  }
 }
 for(const d of s.docks){
  if(d.cycle)continue;
  const x=d.x-cx,y=d.y-cy;
  g.beginPath();g.moveTo(0,0);g.lineTo(x*.57,y);g.lineTo(x,y);
  for(const [width,color] of [[11,'#060c18'],[6,'#293c51'],[1.5,ink+'ad']]){
   g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  g.save();g.setLineDash([3,27]);g.lineDashOffset=-t*28;
  g.lineWidth=2.5;g.strokeStyle=ink;g.stroke();g.restore();
 }
 for(const sign of [-1,1]){
  rect(g,sign*r*1.52,-hh*.54,2,hh*1.1,ink+'33');
  for(let i=-6;i<=6;i++)rect(g,sign*r*1.66,i*hh*.075,r*.15,2,'#a9cbe465');
 }
 for(const radius of [1.96,2.1,2.8,3.52])ring(g,0,0,r*radius,ink+'39');
 for(let i=0;i<48;i++){
  g.rotate(tau/48);
  rect(g,2.75*r,-1,i%4?4:11,2,ink+(i%4?'55':'ae'));
 }
 g.restore();
 // Chevron beacons, navigation lights and exposed edge conduits.
 for(let i=0;i<3;i++){
  const y=hh*.32+i*r*.34;
  g.save();g.globalAlpha=.32+.25*Math.cos(t*3+i);
  g.strokeStyle=ink;g.lineWidth=2.3;g.beginPath();
  g.moveTo(-r*.35,y);g.lineTo(0,y-r*.2);g.lineTo(r*.35,y);g.stroke();g.restore();
 }
 for(const sign of [-1,1]){
  for(let j=-1;j<=1;j++){
   g.save();g.translate(sign*(span*.493-Math.abs(j)*k*.39),j*hh*.33);
   if(j)g.rotate(sign*j*Math.PI/4);
   plate(g,r*.81,r*1.79,r*.16,'#101c31','#52627b');
   for(let n=-2;n<=2;n++)rect(g,-r*.27,n*r*.28,r*.54,r*.13,'#020a14');
   rect(g,-r*.38,-r*.45,3,r*.9,ink);light(g,-r*.38,0,r*.62,ink);g.restore();
  }
  for(let i=-3;i<=3;i++){
   if(!i)continue;
   const x=i*(span-2*k)/7;
   rect(g,x-r*.48,sign*(hh*.5-r*.25),r*.96,3,'#60839b');
   rect(g,x-r*.32,sign*(hh*.5-r*.25),r*.64,2,ink);
  }
 }
 g.restore();
}

// Each destination has a working centerpiece visible between the terminals.
function machinery(g,s,w,h,time,drawIcon){
 const {gate,radius:r}=s,ink=gate.color;
 g.save();g.translate(w/2,h*.435);
 if(gate.service==='event'){
  light(g,0,0,r*3,ink);
  g.fillStyle='#050612';g.beginPath();g.arc(0,0,r*1.21,0,tau);g.fill();
  for(let i=0;i<8;i++){
   g.rotate(tau/8);
   g.strokeStyle=i%2?ink:'#be96ff';g.lineWidth=r*.06;
   g.beginPath();g.ellipse(0,0,r*(1.42+.12*Math.cos(time*2+i)),r*.52,time*.41,0,Math.PI);g.stroke();
  }
 }else if(gate.service==='heal'){
  for(const side of [-1,1]){
   const x=side*s.span*.231,y=r*Math.sin(time*1.8)*.5;
   g.save();g.translate(x,y);
   plate(g,r*1.7,r*2.12,r*.31,'#112439','#58b7a3');
   drawIcon(g,'repair',0,0,r*1.18);
   rect(g,-r*.43,r*.97,r*.86,4,ink);g.restore();
   g.beginPath();g.moveTo(x-side*r*.85,y);g.lineTo(side*r*1.25,-y);
   g.lineWidth=2;g.strokeStyle=ink+'99';g.stroke();
  }
 }else if(gate.service==='forge'){
  light(g,0,0,3*r,'#ff8741');
  for(let i=0;i<12;i++){
   const a=i*tau/12+time*.22;
   ring(g,0,0,1.94*r,i%2?'#ffa04c':'#ac4938',r*.21,a,a+.36);
   const age=(i*.37+time*.53)%1;
   rect(g,r*1.5*Math.sin(i*6.87),-r*(age*3.3),3,3,'#ffcb73');
  }
  // The crucible has jaws on both sides and a molten center.
  if(s.pageCount===1&&s.items.length===2){
   for(const sign of [-1,1]){
    g.save();g.translate(sign*r*1.25,0);
    plate(g,r*.75,r*1.76,r*.22,'#192233','#a05b43');
    for(let j=-2;j<=2;j++)rect(g,-r*.24,j*r*.26,r*.48,r*.11,'#ff9d59');
    g.restore();
   }
   ring(g,0,0,r*.6,'#ff824a',r*.6);
   light(g,0,0,r*1.32,'#ffce66');
  }
 }else if(gate.service==='shop'){
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const x=side*s.span*(.135+i*.044),y=h*.282;
   g.save();g.translate(x,y);
   const size=Math.min(r*1.02,s.span*.035);
   plate(g,size,size,3,'#263449','#526986');
   rect(g,-size*.33,-size*.28,size*.66,size*.55,'#121b2c');
   rect(g,-size*.31,-size*.11,size*.62,size*.22,i%2?'#527498':ink);
   for(const strip of [-1,1])rect(g,strip*size*.2,-size*.45,size*.08,size*.9,'#405678');
   g.restore();
  }
 }else{
  if(gate.service==='exchange'&&s.pageCount===1&&s.items.length===2)drawIcon(g,'exchange',0,0,r*1.65);
  for(let i=0;i<3;i++){
   const a=time*.45+i*tau/3;
   ring(g,0,0,r*1.84,ink,3,a,a+1.4);
   light(g,Math.cos(a)*r*1.84,Math.sin(a)*r*1.84,r*.54,ink);
  }
 }
 g.restore();
}

function terminal(g,d,s,focused,blocked,scale,t,drawIcon){
 const {r,x,y}=d;
 const color=d.color||s.gate.color;
 const ink=blocked?'#8493a8':color;
 g.save();g.translate(x,y);
 if(focused)light(g,0,0,r*2.4,ink);
 // Top-down split housing with a floating hologram between the two arms.
 g.save();g.translate(0,r*.18);plate(g,2.22*r,r*1.79,r*.32,'#050811','#22344a');g.restore();
 plate(g,r*2.14,r*1.73,r*.33,'#243951',ink+'bf');
 plate(g,r*1.8,r*1.45,r*.29,'#091122','#47647e');
 for(const side of [-1,1]){
  rect(g,side*.96*r-r*.1,-r*.56,r*.2,r*1.12,'#080b12');
  rect(g,side*.96*r-r*.05,-r*.43,r*.1,r*.86,ink);
 }
 for(let i=-2;i<3;i++)rect(g,r*i*.22-r*.075,r*.77,r*.15,2,ink);
 if(focused){
  ring(g,0,0,r*1.46,ink,2.5,-.4,Math.PI+.4);
  ring(g,0,0,r*1.46,ink,2.5,Math.PI+.6,tau-.6);
 }
 light(g,0,-r*.18,r,ink);
 const shift=Math.sin(t*2.5+x)*r*.092;
 if(blocked)g.globalAlpha=.58;
 const icon=d.icon||symbols[d.id]||icons[d.glyph]||'star';
 if(!drawIcon(g,icon,0,-r*.18+shift,r*1.37))drawIcon(g,'star',0,-r*.18+shift,r*1.37);
 g.restore();
 const label=d.title.toUpperCase().replace(/^MARKET: /,'');
 const cycleLabel=s.canReroll?'FREE':'BAY '+(s.bay.page+1)+' / '+s.pageCount;
 const price=(blocked.startsWith('NEED ')?'':blocked)||(d.cycle?cycleLabel:d.price?d.price+' SHARDS':d.verb);
 const max=Math.min(s.span*.286,280);
 const ly=y+r*1.26+scale*8;
 caption(g,label,x,ly,16*scale,focused?ink:'#eef7ff',max);
 caption(g,price,x,ly+18*scale,15*scale,ink,max);
}

function splitLine(g,str,max){
 const words=str.split(/\s+/);
 if(g.measureText(str).width<=max)return [str];
 let i=1;
 while(i<words.length&&g.measureText(words.slice(0,i+1).join(' ')).width<=max)i++;
 return [words.slice(0,i).join(' '),words.slice(i).join(' ')];
}

function guidance(g,s,w,h,scale,info,near,status){
 const {gate,feedback}=s;
 const active=near||s.hover;
 const key=info.touch?'TAP':'E';
 let title=info.claimed?'SERVICE COMPLETE':info.touch?'TAP A TERMINAL TO FLY THERE':'FLY NEAR A TERMINAL';
 let text=info.claimed?'Fly through the exit to continue.':
  (info.touch?'Tap it again when close to interact.':'Press E to interact. Fly through the exit to continue.');
 if(s.pageCount>1&&!info.claimed)text=info.touch?'Tap again when close. Use the center to rotate stock.':'E  Interact     Q / R  Rotate stock     Fly through the exit to leave';
 if(s.canReroll)text=info.touch?'Tap again when close. Use the center to reroll for free.':'E  Interact     Q / R  Reroll for free     Fly through the exit to leave';
 if(!s.items.length&&!info.claimed){title='NO OFFERS AVAILABLE';text='Fly through the exit to continue.';}
 if(active?.exit){title='EXIT    /    '+gate.destination;text=gate.desc;}
 else if(active&&!info.claimed){
  const rank=Number.isFinite(active.rank)&&Number.isFinite(active.maxRank)?'   ·   RANK '+active.rank+' / '+active.maxRank:'';
  const action=active===s.confirm?'CONFIRM TRADE':active.cycle?(s.canReroll?'REROLL':'ROTATE'):active.verb;
  const cost=active.price?'  '+active.price+' SHARDS':'';
  const label=active.cycle&&s.canReroll&&near?'VOID MARKET':active.title;
  title=(status(active)||(near?key+'  '+action+cost:'APPROACH'))+'    /    '+label+rank;
  text=active.desc||gate.benefit;
 }
 if(feedback)title=feedback.text;
 const gutter=info.touch?Math.min(w*.32,h*.31):0;
 const max=Math.min(w*.94-gutter,1160);
 const center=(w+gutter)/2,y=h*.876;
 caption(g,title,center,y,19*scale,gate.color,max);
 g.font=Math.round(16*scale)+'px Signal';
 const lines=splitLine(g,text,max);
 for(const [i,line] of lines.entries())caption(g,line,center,y+scale*(23+17*i),16*scale,'#cddff4',max);
}

export function drawStation(g,w,h,s,info,drawIcon,status){
 const {time:t,course,warp}=info,ink=s.gate.color;
 const scale=Math.max(.73,Math.min(1.25,w/940,h/640));
 const near=nearDock(s);
 g.save();g.textAlign='center';g.textBaseline='middle';g.shadowBlur=0;
 rect(g,0,0,w,h,'#02071887');
 drawHull(g,s,w,h,t);
 machinery(g,s,w,h,t,drawIcon);
 if(course){
  const pt=course.gate||course;
  g.save();g.setLineDash([3,8]);g.lineDashOffset=-t*32;g.lineWidth=2;
  g.strokeStyle='#a8ebffbf';g.beginPath();g.moveTo(s.pilot.x,s.pilot.y);g.lineTo(pt.x,pt.y);g.stroke();g.restore();
 }
 for(const d of s.docks)terminal(g,d,s,d===near||d===s.hover,status(d),scale,t,drawIcon);
 const e=s.exit;
 g.save();const alpha=portalBloom(g,e,info.reduced);
 orbit(g,e.x,e.y,e.r*(1+.5*warp),e.color,t,true,e.icon,drawIcon);g.restore();
 g.save();g.globalAlpha=alpha;
 caption(g,'EXIT  /  '+s.gate.destination,e.x,e.y+e.r*1.47+8*scale,15*scale,e.color,s.span*.285);g.restore();
 g.textAlign='left';
 caption(g,s.gate.label,w*.045,h*.041,21*scale,ink,w*.36,'Relay');
 caption(g,info.shards+' SHARDS',w*.045,h*.081,17*scale,'#ffd788',w*.32);
 g.textAlign='right';
 caption(g,info.hp+' / '+info.maxHp+' HP',w*.85,h*.041,17*scale,'#95ffca',w*.205);
 caption(g,info.energy+' EN',w*.85,h*.081,16*scale,'#9dd8ff',w*.205);
 g.textAlign='center';
 guidance(g,s,w,h,scale,info,near,status);
 g.restore();
}
