// Pixel theatre for the campaign. One 480 × 156 surface per open call.
// The existing portrait clock also drives the shot, including archive replays.
import {campaignTitan} from '../modes/titans.js?v=4';
import {buildFleetArt,paleHull,paintFieldUnit} from './entities/enemyArt.js?v=6';
import {drawHollowSun} from './world/hollowSunArt.js?v=3';

const {sin,cos,round,PI}=Math,ink='#06081b',gold='#ffd178',paper='#fff5d3',teal='#82fff0';
const clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>clamp(n)**2*(3-2*clamp(n));
const replayHulls=new WeakMap();
function box(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h));}
function poly(g,c,...v){
 g.beginPath();g.moveTo(round(v[0]),round(v[1]));
 for(let i=2;i<v.length;i+=2)g.lineTo(round(v[i]),round(v[i+1]));
 g.closePath();g.fillStyle=c;g.fill();
}
function oval(g,c,x,y,w,h=w){
 g.beginPath();g.ellipse(round(x),round(y),w,h,0,0,2*PI);g.fillStyle=c;g.fill();
}
function ring(g,c,x,y,r,width=1){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.strokeStyle=c;g.lineWidth=width;g.stroke();
}
function glow(g,c,x,y,r){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,c);grad.addColorStop(1,'transparent');box(g,grad,x-r,y-r,r*2,r*2);
}
function glint(g,x,y,c,s){
 box(g,c,x-s,y,2*s+1,1);box(g,c,x,y-s,1,2*s+1);box(g,paper,x-1,y-1,3,3);
}
function sky(g,c,t){
 box(g,ink,0,0,480,156);
 glow(g,c+'50',307,59,253);
 for(let i=0;i<94;i++){
  const z=i%4,x=480-(i*159.73+t*(z+1)*3)%484,y=(i*i*13.79+20)%156;
  box(g,z<2?'#7d8fc288':c,x,y,z===3?2:1,1);
  if(i%23===0)glint(g,x,y,paper,2+sin(t*2+i));
 }
}
function struts(g,c,t){
 for(const s of [-1,1]){
  g.save();g.translate(s<0?480:0,0);g.scale(s,1);
  poly(g,ink,0,0,100,0,56,34,39,108,89,156,0,156);
  poly(g,'#29304c',0,0,79,0,42,30,26,112,4,90);
  poly(g,'#12152f',0,0,69,0,23,29,9,87);
  poly(g,c,43,27,65,10,66,13,44,31,33,75);
  for(let i=0;i<7;i++)box(g,i===Math.floor(t*6)%7?paper:c+'88',11,38+i*8,9,3);
  for(let i=0;i<5;i++)box(g,'#333b59',18+i*10,122+i*6,7,20);
  g.restore();
 }
}
function vessel(g,portrait,x,y,size,c){
 if(portrait)g.drawImage(portrait,round(x-size/2),round(y-size/2),round(size),round(size));
 else{
  poly(g,c,x,y-size*.41,x+size*.19,y,x,y+size*.41,x-size*.19,y);
  poly(g,paper,x,y-size*.41,x,y+size*.24,x-size*.12,y);
 }
}
function boarding(g,c,t,portrait){
 sky(g,c,t);
 const open=ease((t-1.35)/1.25),x=267,y=81-open*12+sin(t*2)*2;
 for(let i=0;i<4;i++){
  const r=30+i*12+open*17;
  ring(g,i%2?c+'87':'#796584',x,y,r);
  for(let j=0;j<12;j++){
   const a=PI*j/6+(i%2?1:-1)*t*.17;
   box(g,i===2?gold:c,x+r*cos(a)-1,y+r*sin(a)-1,3,3);
  }
 }
 glow(g,c+'95',x,y,84);
 for(let s of [-1,1]){
  g.save();g.translate(x+s*(38+open*66),y);g.scale(s,1);
  poly(g,ink,0,-76,36,-57,17,0,36,56,0,78,9,0);
  poly(g,'#756187',4,-68,25,-56,14,0,26,50,5,66,11,0);
  poly(g,gold,4,-68,18,-46,12,-16,12,-47);
  poly(g,c,8,52,12,2,16,45);g.restore();
 }
 vessel(g,portrait,x,y,81+55*open,c);
 const walkway=round(262-open*125);
 box(g,'#191f3b',0,109,walkway,12);box(g,'#868cb4',0,109,walkway,2);
 for(let i=0;i<walkway-14;i+=18)box(g,gold,i,113,10,2);
 if(t<1.7){
  const px=149+104*clamp(t/1.72);
  g.save();g.translate(round(px),round(109-11*ease(t-1)));g.scale(1,1-.44*ease(t-1));
  for(const side of [-1,1])box(g,'#a8aff1',side*2-1,-7,3,6+side*sin(t*18)*2);
  box(g,ink,-7,-16,5,10);box(g,'#d97546',-4,-15,8,10);box(g,gold,-4,-15,8,3);
  oval(g,paper,0,-20,6);box(g,'#12365d',-1,-22,7,5);box(g,teal,2,-22,3,1);
  g.restore();
 }
 struts(g,c,t);
}
function bossStrip(canvas,scene,art){
 const w=scene.worldIndex,n=scene.encounter||scene.room;
 const boss=scene.contact||campaignTitan(w,n);
 if(!boss?.titan)return art.media?.bosses?.[boss?.art??(n===20?4+w:w)];
 // Replays can run outside flight. Build only the requested titan and
 // release the strip with the dialog. Live calls use the battle atlas.
 if(!art.fleet&&!replayHulls.has(canvas))replayHulls.set(canvas,buildFleetArt([]));
 const strip=(art.fleet||replayHulls.get(canvas))[boss.pattern];
 return boss.pale?paleHull(strip):strip;
}
function encounter(g,canvas,scene,t,portrait,c,art){
 const loss=scene.shot==='defeat',entry=ease(t/1.6),split=loss?ease((t-.4)/1.8):0;
 const sun=scene.worldIndex===4&&scene.encounter===20;
 const x=round(300+68*(1-entry)),y=round(75+3*cos(t*2)),r=round(55+entry*22);
 sky(g,c,t);
 glow(g,c+'80',x,y,122);
 for(let i=0;i<3;i++)ring(g,c+'52',x,y,34+(i*33+t*18)%99);
 if(sun){
  drawHollowSun(g,art.sun?.(),x,y,41*(1-split*.85),t,1);
 }else{
  const strip=bossStrip(canvas,scene,art);
  if(strip?.height&&strip.width){
   const size=strip.height,frame=Math.floor(t*11)%Math.round(strip.width/size);
   if(!loss)g.drawImage(strip,frame*size,0,size,size,x-r,y-r,r*2,r*2);
   else{
    for(let i=0;i<16;i++){
     const drift=sin(i*8.2)*split;
     g.globalAlpha=1-split*(.7+.28*cos(i*3));
     g.drawImage(strip,frame*size,i*size/16,size,size/16,x-r+round(drift*43),
      y-r+round(i*r/8+split*(i-7)*5),2*r,Math.ceil(r/8));
    }
    g.globalAlpha=1;
   }
  }else{
   for(let i=0;i<6;i++){
    g.save();g.translate(x,y);g.rotate(i*PI/3+t*.3);
    poly(g,c,12+split*45,0,48+split*45,-8,60+split*45,9,33+split*45,4);g.restore();
   }
   oval(g,ink,x,y,24);ring(g,paper,x,y,22,2);
  }
 }
 if(loss){
  const wave=ease((t-.35)/.72);
  if(wave>0&&wave<1){g.globalAlpha=1-wave;ring(g,paper,x,y,wave*143,3);g.globalAlpha=1;}
  for(let k=0;k<38;k++){
   const a=k*2.4+t*.06,d=(19+k%11*6)*(.5+split*1.7);
   box(g,k%3?c:gold,x+cos(a)*d,y+.63*sin(a)*d,2+k%4,2);
  }
  glint(g,x,y,paper,3+9*split);
 }
 const px=98+entry*24,py=94+4*sin(t*2);
 glow(g,scene.accent+'62',px,py,42);vessel(g,portrait,px,py,55,c);
 struts(g,c,t);
}
function beacon(g,x,y,t){
 g.save();g.translate(x,y);
 for(const s of [-1,1]){
  poly(g,'#ab713c',s*11,-19,s*28,-26,s*19,7,s*11,16);
  box(g,gold,s*18-2,-18,4,13);
 }
 poly(g,ink,-14,-23,14,-23,13,19,0,31,-13,19);
 box(g,'#4b5168',-12,-16,24,21);box(g,ink,-8,-12,16,13);
 box(g,'#e85a43',-8,10,16,3);glow(g,'#ff573d93',0,-6,19);
 glint(g,0,-6,'#ff7758',4+3*sin(t*4));
 g.restore();
}
function convoy(g,t){
 // Dock Nine's safety film leaves one Cleaner behind the automated launches.
 oval(g,'#80613d',295,174,143);
 oval(g,'#342a37',294,181,145);
 oval(g,'#121328',291,195,150);
 for(let i=0;i<52;i++){
  const a=i*.017-2.05;
  box(g,i%3?gold:paper,294+142*cos(a),181+142*sin(a),2+i%4,2);
 }
 glow(g,'#ff985caa',192,72,83);
 glint(g,192,72,gold,14);
 for(let i=0;i<12;i++){
  const lane=i%3,x=122+(Math.floor(i/3)*66+t*27+lane*18)%252,y=26+lane*32+3*sin(t+i);
  box(g,'#80dafa55',x-30,y,26,2);box(g,teal,x-14,y-1,10,3);
  poly(g,'#998388',x-9,y-5,x+4,y-5,x+13,y+1,x+4,y+5,x-9,y+5);
  box(g,paper,x-8,y-5,14,3);box(g,ink,x-5,y,12,3);box(g,gold,x-3,y,6,1);
 }
 const x=196+sin(t)*9,y=99+3*cos(t*2);
 glow(g,'#86bfff74',x,y,54);
 for(const s of [-1,1]){
  poly(g,'#688ada',x-35,y,x+32,y+27*s,x+18,y+s*4);
  poly(g,paper,x-35,y,x+23,y+22*s,x+5,y+s*6);
  box(g,teal,x+17,y+8*s,34+sin(23*t)*5,2);
 }
 poly(g,ink,x-30,y,x,y-7,x+14,y,x,y+7);
 glint(g,x-5,y,teal,6);
}
function specimen(g,t){
 // An articulated larva in a sealed observation cylinder.
 for(const s of [-1,1]){
  box(g,'#567698',240+s*52-6,19,12,98);box(g,paper,240+s*51-2,19,3,97);
  for(let k=0;k<5;k++)box(g,ink,240+s*53-7,29+k*18,14,6);
 }
 box(g,'#113351',195,17,90,97);glow(g,'#3cdff787',239,62,78);
 for(let i=0;i<17;i++)ring(g,'#ccfaffb5',204+(i*27)%71,106-(i*21+t*15)%78,1+i%2);
 for(let i=15;i>=0;i--){
  const y=42+i*4+sin(t*2)*4,x=240+sin(i*.34+t*2)*(.7+i),r=13-i*.7;
  for(const s of [-1,1])poly(g,'#321848',x,y,x+s*(r+9),y-6,x+s*r*.65,y+3);
  oval(g,ink,x,y,r,r*.64);
  box(g,i%3?'#8c456c':'#fc8c8a',x-r*.36,y-2,r*.72,2);
 }
 const y=41+sin(t*2)*4;
 oval(g,ink,240,y,16,12);
 for(const side of [-1,1]){
  poly(g,ink,240+side*8,y,240+side*22,y-17,240+side*14,y+1);
  oval(g,'#ff727b',240+side*6,y-1,4,3);oval(g,paper,240+side*5,y-1,1);
 }
 box(g,'#8fe1ff2e',201,19,16,95);box(g,'#efffff9c',203,21,3,88);
 for(const h of [12,111]){
  box(g,ink,176,h,128,15);box(g,'#659bba',180,h+2,120,6);
  for(let j=0;j<8;j++)box(g,teal,186+j*14,h+9,7,2);
 }
 for(let i=0;i<2;i++)ring(g,'#ffe59ca0',242,y+3,18+((t*17+i*12)%24));
}
function relay(g,t){
 box(g,ink,135,25,100,59);box(g,'#24404a',138,28,94,53);box(g,'#09252d',141,31,88,47);
 for(let i=0;i<40;i++){
  const v=i*.3-t*4,h=(3+15*Math.max(0,cos(v))**8)*sin(v*5);
  box(g,teal,145+i*2,54-Math.abs(h),2,2+2*Math.abs(h));
 }
 box(g,'#4c526b',92,106,298,16);box(g,'#74839e',92,106,298,3);
 for(let i=0;i<7;i++)box(g,i===Math.floor(t*6)%7?gold:ink,116+i*12,112,8,4);
 poly(g,ink,268,136,254,58,266,39,320,39,333,58,319,136);
 poly(g,'#36324c',272,132,260,59,269,44,317,44,327,58,315,132);
 box(g,'#71515c',274,53,36,9);box(g,ink,276,55,32,5);
 for(let i=0;i<26;i++){
  const a=PI*i/25;
  box(g,'#b5bed4',197+18*cos(a),94-19*sin(a),4,3);
  box(g,'#86aa94',217+i*2,103+sin(i*.3+t)*2-i*1.9,4,4);
 }
 for(const x of [178,212]){box(g,ink,x,89,10,16);box(g,'#d8764c',x+2,92,6,9);}
 const y=51+sin(t*2)*2;
 glow(g,'#d2fd9c70',266,y,37);
 for(let i=0;i<6;i++)oval(g,paper,266+10*cos(i*PI/3+t*.1),y+10*sin(i*PI/3+t*.1),5);
 oval(g,gold,266,y,5);oval(g,ink,266,y,2,4);
}
function memory(g,scene,t,index){
 const kind=scene.shot,knock=index>=scene.lines.length-2;
 const hatch=kind==='door'||kind==='return',home=kind==='return';
 sky(g,kind==='convoy'?gold:'#89afe6',t*.23);
 const light=kind==='stage'?'#cf84ff':home?gold:'#8bd5eb';
 glow(g,light+'9c',237,20,210);
 if(kind==='convoy')convoy(g,t);
 // Ribbed observation port and piped wall, shared by the five memories.
 for(const s of [-1,1]){
  g.save();g.translate(s===1?0:480,0);g.scale(s,1);
  box(g,'#10172d',0,0,115,156);box(g,'#333852',102,0,9,128);
  for(let i=0;i<4;i++){
   const x=i*22;
   box(g,'#303758',x,0,16,156);box(g,'#616682',x+3,0,3,156);
   box(g,ink,x,24+i*18,20,9);box(g,'#897692',x,25+i*18,20,2);
  }
  g.restore();
 }
 box(g,'#303352',0,114,480,42);box(g,'#99a7be',0,114,480,2);
 for(let i=0;i<10;i++)box(g,ink,i*54,116,2,40);
 if(hatch){
  const gap=home?37:0;
  box(g,ink,148,0,184,116);
  if(home){
   box(g,'#d58453',161,0,158,114);
   glow(g,'#fff3b8',239,49,103);
   for(let i=0;i<12;i++)box(g,'#602f39',155+i*14,89+sin(i*8)*14,13,40);
   // The Explorer returns alone. The last knock comes from beyond the port.
   oval(g,paper,240,66,15);
   for(let i=0;i<9;i++)box(g,gold,205+i*8,96+3*sin(i*10),3,2);
   if(knock){
    const y=31+sin(t*2)*3;
    for(let i=0;i<3;i++)poly(g,ink,245+i*9,y,248+i*9,y-3,218+i*9,y+32);
   }
  }
  for(const side of [-1,1]){
   g.save();g.translate(240+side*(gap+1),0);g.scale(side,1);
   box(g,'#6d84a3',0,0,84,115);box(g,'#283a59',3,0,78,114);
   poly(g,'#435374',5,4,78,4,78,86,57,109,5,109);
   box(g,'#0c1429',5,16,64,14);box(g,home?gold:teal,10,19,52,5);
   for(let i=0;i<6;i++)poly(g,i%2?ink:'#dea947',8+i*10,95,18+i*10,95,11+i*10,104,1+i*10,104);
   for(let i=0;i<3;i++)box(g,ink,43,68+i*6,23,3);
   g.restore();
  }
  if(!home)for(let i=0;i<3;i++)poly(g,ink,264+i*9,43,267+i*9,40,252+i*8,83);
  const beat=t%4;
  if(!home||knock)for(const start of [.18,.56,1.78]){
   const u=(beat-start)/.7;
   if(u>0&&u<1){g.globalAlpha=1-u;ring(g,paper,240,home?38:63,9+u*43,2);g.globalAlpha=1;}
  }
  box(g,ink,222-gap,52,18,22);box(g,beat>1.7?gold:teal,226-gap,56,9,14);
  if(home)poly(g,'#ffd69477',203,116,277,116,324,156,152,156);
 }else if(kind==='relay'){
  relay(g,t);
 }else if(kind==='stage'){
  for(const s of [-1,1]){
   g.save();g.translate(s===1?0:480,0);g.scale(s,1);
   for(let i=0;i<8;i++){
    const x=41+i*16;
    poly(g,i%2?'#762954':'#4d204e',x,0,x+20,0,x-3,65,x+17,121,x-12,121,x-21,68);
   }
   poly(g,'#ffd89b49',156,0,172,0,292+sin(t)*13,112,186,112);g.restore();
  }
  oval(g,'#ffdc8e77',242,111,70,9);
  box(g,ink,196,102,88,12);box(g,gold,199,103,82,2);
  const y=65+4*sin(t*2);
  glow(g,'#ef65ffc4',240,y,66);
  for(let i=0;i<3;i++)ring(g,'#dfb3ff',240,y,25+i*7+2*sin(t*3+i));
  oval(g,ink,240,y,20);ring(g,paper,240,y,20,2);
  for(let i=0;i<9;i++){
   const a=t*1.2+i*PI*2/9;
   glint(g,240+43*cos(a),y+43*sin(a),gold,3);
  }
  if(index>=2)oval(g,'#ff624d',240,y,10,4);
  for(let i=0;i<27;i++){
   const x=8+i*18,y=138+7*sin(i*35+t);
   oval(g,ink,x,y,10);box(g,ink,x-12,y+9,23,25);
   box(g,'#6d5485',x-6,y-5,4,2);
  }
 }else if(kind==='specimen'){
  specimen(g,t);
 }
 box(g,ink,0,138,480,18);box(g,'#83708e',0,138,480,2);
 for(let i=0;i<5;i++)box(g,paper,28+i*8,144,4,2);
}

// Five pairs of recovered objects on the Reliquary's inspection table.
const signalArt=new WeakMap();
function exhibit(g,scene,c,t){
 const open=ease(t/.92),id=scene.worldIndex*2+(scene.clue?0:1);
 sky(g,c,t*.15);struts(g,c,t);
 for(let i=0;i<9;i++){
  box(g,c+'4c',115,30+i*12,i===4?38:10+i%3*3,1);
  box(g,c+'4c',337,30+i*12,i===4?38:10+i%3*3,1);
 }
 oval(g,c+'58',240,132,91,8);oval(g,ink,240,132,86,6);oval(g,c,240,132,43,2);
 glow(g,c+'a8',240,103,90);
 g.save();g.translate(240,104-open*32+sin(t*2)*3);g.scale(.66+.34*open,.66+.34*open);
 ring(g,c+'8a',0,0,53);
 for(let i=0;i<12;i++){
  const a=t*.3+i*PI/6;
  box(g,c,59*cos(a),59*sin(a),3,3);
 }
 g.rotate(.1*sin(t*1.6));
 if(scene.shot==='signal'){
  let asset=signalArt.get(scene);
  if(!asset){
   const tile=document.createElement('canvas');tile.width=tile.height=1;
   asset={tile,pose:-1};signalArt.set(scene,asset);
  }
  const pose=Math.floor(t*8);
  if(asset.pose!==pose){
   paintFieldUnit(asset.tile,{signal:true,color:c,id:scene.signalId},pose);
   asset.pose=pose;
  }
  g.drawImage(asset.tile,-45,-45,90,90);
 }else switch(id){
  case 0:
   ring(g,gold,0,-14,18,7);box(g,'#935137',-26,-9,52,35);box(g,gold,-24,-9,48,30);
   box(g,ink,-18,-4,36,10);box(g,'#ff4858',-15,-1,30,4);oval(g,ink,0,13,4);break;
  case 1:
   box(g,'#302037',-23,-33,47,67);box(g,paper,-19,-30,44,63);box(g,'#28647e',-22,-34,47,61);
   box(g,gold,-17,-34,2,61);poly(g,gold,3,-22,16,-4,3,14,-9,-4);poly(g,paper,3,-22,3,2,-9,-4);break;
  case 2:
   poly(g,paper,-31,-11,-5,-34,33,-8,8,17);poly(g,'#308bb8',-31,-11,8,17,8,27,-31,-1);
   poly(g,'#88ccfe',8,17,33,-8,33,2,8,27);oval(g,'#247cc5',0,-9,17,7);oval(g,paper,2,-11,5,2);break;
  case 3:
   for(let i=0;i<12;i++){g.rotate(PI/6);poly(g,gold,-5,21,1,36,5,21);}
   oval(g,'#fd9647',0,0,23);oval(g,gold,-2,-2,20);
   oval(g,ink,-8,-5,2,4);oval(g,ink,6,-5,2,4);poly(g,ink,-11,4,0,8,10,4,5,12,-6,12);break;
  case 4:
   poly(g,'#a7ef99',-17,27,-24,1,-10,-15,20,-31,24,-6,14,14);
   poly(g,'#377862',-17,27,20,-31,23,-5,14,13);
   for(let i=0;i<84;i++){const r=i*.18;box(g,paper,r*cos(i*.21)*.72,r*sin(i*.21),2,2);}break;
  case 5:
   box(g,'#69b577',-32,-19,64,40);poly(g,'#367376',-32,-19,0,10,32,-19);
   poly(g,'#d0ffa2',-32,-19,0,4,32,-19);oval(g,gold,0,3,7);break;
  case 6:
   for(let i=0;i<4;i++)ring(g,i%2?'#e84e6b':'#8b284e',4*i-7,0,20,5);
   box(g,'#e84e6b',-30,7,22,5);box(g,gold,-39,5,12,9);box(g,gold,26,-13,12,10);break;
  case 7:case 9:
   box(g,paper,-35,-26,70,54);
   if(id===7){
    box(g,'#92224c',-30,-21,60,14);
    for(let i=0;i<5;i++)box(g,'#584461',-28,i*5,40-i%2*12,2);
    ring(g,'#ba8678',17,11,11,3);
   }else{
    box(g,'#ea996b',-31,-21,62,38);oval(g,paper,6,0,9);
    for(let i=0;i<13;i++)box(g,ink,-31+i*5,3+6*sin(i),5,9-6*sin(i));
   }break;
  case 8:beacon(g,0,0,t);break;
 }
 g.restore();
 const scan=126-105*((t*.43)%1);
 box(g,c+'38',162,scan,156,5);box(g,c,158,scan,164,1);
 glint(g,174,scan,paper,3);
}
export function paintStoryShot(canvas,scene,pilot,index,elapsed,portrait,reduced,art={}){
 const g=canvas.getContext('2d');
 if(!g)return;
 const c=scene.accent,t=reduced?(scene.shot==='defeat'?1.24:2.45):elapsed;
 g.save();
 g.imageSmoothingEnabled=false;
 switch(scene.shot){
  case 'boarding':boarding(g,pilot?.color||c,t,portrait);break;
  case 'arrival':case 'defeat':encounter(g,canvas,scene,t,portrait,c,art);break;
  case 'signal':case 'record':exhibit(g,scene,c,t);break;
  default:memory(g,scene,t,index);
 }
 for(let y=1;y<156;y+=3)box(g,'#08072022',0,y,480,1);
 for(const s of [0,1]){
  const x=s?469:9,dx=s?-1:1;
  for(const y of [9,146]){
   box(g,paper,x,y,dx*13,1);box(g,paper,x,y,1,y===9?7:-7);
  }
 }
 g.restore();
}
