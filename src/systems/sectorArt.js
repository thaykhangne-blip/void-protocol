import {wrapSector} from './sector.js';

const tau=Math.PI*2;
const trails=['#ffaf56','#75eaff','#d391ff','#ff665c','#f7df79'];

// Pale Terminus meteors have a solid, irregular body at the collision
// centre. Only the incandescent wake follows velocity. Tumble independently.
let meteor;
function meteorBody(){
 const tile=document.createElement('canvas');
 tile.width=tile.height=40;
 const g=tile.getContext('2d');
 const rock=['#160f24','#332236','#62333b','#ad5040','#f89c46','#ffe88f','#ffffdf'];
 for(let y=-20;y<20;y++)for(let x=-20;x<20;x++){
  const angle=Math.atan2(y,x),r=Math.hypot(x,y);
  const edge=17+1.1*Math.cos(3*angle)+1.4*Math.sin(6*angle)+.75*Math.cos(11*angle);
  if(r>edge)continue;
  const grain=Math.sin(x*61+y*33)*.7+Math.cos(x*.52-y*.22)*.5;
  const vein=Math.abs(Math.sin(x*.25+y*.13+Math.cos(y*.57)*.48)+Math.cos(y*.34)*.63);
  let shade=Math.max(0,Math.floor(1.6+(x-y)*.073+grain));
  if(vein<.14&&r>3)shade+=2;
  if(edge-r<2)shade=4+(x>y?1:0);
  if(edge-r<1&&x>y)shade=6;
  g.fillStyle=rock[Math.min(shade,6)];
  g.fillRect(x+20,y+20,1,1);
 }
 return tile;
}
function drawMeteor(g,h,comet,t,reduced){
 g.scale(h.r/18,h.r/18);
 if(comet){
  // Several independent ribbons burn away behind the leading fragments.
  g.save();
  g.rotate(Math.atan2(h.vy,h.vx));
  for(let i=0;i<6;i++){
   const len=76-i*7+9*Math.sin(t*9+i*3),a=(i%2?1:-1)*(13-i*2);
   g.fillStyle=['#ff682535','#ff8d3755','#ff922979','#ffbf3eb0','#ffe492','#fffbe3'][i];
   g.beginPath();g.moveTo(3,13-i*2);
   for(let j=1;j<=8;j++){
    const u=j/8;
    g.lineTo(-Math.round(u*len),Math.round((13-i*2)*(1-u)+u*a+Math.sin(j-t*13+i)*2));
   }
   g.lineTo(4,-14+i*2);g.closePath();g.fill();
  }
  if(!reduced)for(let i=0;i<18;i++){
   const u=(i*.617+t*1.9)%1;
   g.globalAlpha=1-u;
   g.fillStyle=i%3?'#ffb24e':'#fffbe1';
   g.fillRect(-18-Math.round(u*82),Math.round(Math.cos(87*i)*(10+u*17)),2+i%6,1+i%2);
  }
  g.restore();
 }
 g.rotate(reduced?0:h.angle);
 meteor??=meteorBody();
 g.drawImage(meteor,-20,-20);
}

// Comet heads sit at (80,36) in their tiles. Keep that point on the
// collision centre even while the wake changes length.
export function drawHazard(ctx,atlas,h,world,time,reduced){
 const comet=h.kind==='comet',index=Math.max(0,world)%trails.length;
 const phase=reduced?0:time*16+h.life;
 const radius=h.r;
 ctx.save();
 ctx.translate(Math.round(h.x),Math.round(h.y));
 if(index===4){
  ctx.imageSmoothingEnabled=false;
  drawMeteor(ctx,h,comet,reduced?0:time,reduced);
  ctx.restore();return;
 }
 ctx.rotate(comet?Math.atan2(h.vy,h.vx):reduced?0:h.angle);
 ctx.imageSmoothingEnabled=false;
 if(comet&&!reduced){
  ctx.fillStyle=trails[index];
  for(let i=0;i<6;i++){
   const t=wrapSector(phase*.13+i*.37,1);
   ctx.globalAlpha=(1-t)*.86;
   ctx.fillRect(-radius*(1.4+t*4),Math.round(Math.sin(i*35)*radius*(.55+t)),4,2);
  }
  ctx.globalAlpha=1;
 }
 if(atlas){
  if(comet){
   const scale=radius*(1+.055*Math.sin(phase))/18;
   ctx.drawImage(atlas,index*96,72,96,72,-80*scale,-2*radius,96*scale,4*radius);
  }else{
   const size=radius*2.5;
   ctx.drawImage(atlas,index*96+12,0,72,72,-size/2,-size/2,size,size);
  }
 }else{
  ctx.fillStyle=comet?trails[index]:'#93a8c7';
  if(comet)ctx.fillRect(-radius*3,-radius*.4,radius*3,radius*.8);
  ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(-radius*.4,-radius*.45,radius*.6,radius*.4);
 }
 ctx.restore();
}

export function drawSectorSky(ctx,w,h,world,stars,x,y,time){
 ctx.save();
 for(const star of stars){
  const near=star.s>1,depth=near?.7:.18+star.p*.046;
  const sx=Math.floor(wrapSector(star.x-x*depth,w));
  const sy=Math.floor(wrapSector(star.y-y*depth,h));
  ctx.globalAlpha=star.a*(.78+.22*Math.sin(time*1.3+star.p));
  ctx.fillStyle=near?world.accent:'#c0dafa';
  ctx.fillRect(sx,sy,star.s,star.s);
  if(near&&star.a>.64){
   ctx.globalAlpha*=.46;
   ctx.fillRect(sx-2,sy,6,1);ctx.fillRect(sx,sy-2,1,6);
  }
 }
 // Faint chart marks are fixed in world space, one grid below combat.
 const pitch=96;
 ctx.fillStyle='#a1c8f4';
 ctx.globalAlpha=.14;
 for(let u=Math.floor(wrapSector(-x,pitch));u<w;u+=pitch){
  for(let v=Math.floor(wrapSector(-y,pitch));v<h;v+=pitch){
   ctx.fillRect(u-2,v,5,1);ctx.fillRect(u,v-2,1,5);
  }
 }
 ctx.restore();
}

// North-up local radar. Use a single scale on both axes, even on ultrawide
// displays. Only objectives pin to the rim when outside sensor range.
export function mapPosition(dx,dy,scale,pin){
 const x=dx*scale,y=dy*scale,d=Math.hypot(x,y);
 if(d>59&&!pin)return null;
 const factor=d>59?59/d:1;
 return {x:Math.round(x*factor),y:Math.round(y*factor),edge:d>59};
}

export function drawMinimap(g,w,h,camera,player,motion,enemies,well,hazards,ship,cargo,nodes,keys,maze){
 const scale=62/Math.max(740,Math.hypot(w,h)*.68);
 g.clearRect(0,0,144,144);
 g.save();
 g.translate(72,72);
 g.beginPath();g.arc(0,0,67,0,tau);g.clip();
 g.fillStyle='#050e20e0';g.fillRect(-68,-68,136,136);
 g.fillStyle='#76b9ff20';
 for(let x=wrapSector(-(camera.x+player.x-w/2)*scale,20)-80;x<68;x+=20)g.fillRect(Math.round(x),-68,1,136);
 for(let y=wrapSector(-(camera.y+player.y-h/2)*scale,20)-80;y<68;y+=20)g.fillRect(-68,Math.round(y),136,1);
 for(const r of [32,66]){
  g.strokeStyle=r===66?'#6fa7c7':'#44647e';
  g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
 }
 g.fillStyle='#b1eeff';
 for(let i=0;i<4;i++){g.fillRect(-1,-67,2,7);g.rotate(tau/4);}
 if(maze){
  g.fillStyle='#577594';
  for(const wall of maze.walls)g.fillRect((wall.x-player.x)*scale,(wall.y-player.y)*scale,wall.w*scale,wall.h*scale);
 }
 const project=(obj,pin=false)=>mapPosition(obj.x-player.x,obj.y-player.y,scale,pin);
 function target(obj){
  const p=project(obj,true);
  g.save();g.translate(p.x,p.y);
  g.fillStyle='#ffcf68';g.strokeStyle='#341e14';
  if(p.edge){
   g.rotate(Math.atan2(p.y,p.x));
   g.beginPath();g.moveTo(6,0);g.lineTo(-5,-6);g.lineTo(-3,0);g.lineTo(-5,6);g.closePath();g.fill();g.stroke();
  }else{
   g.rotate(Math.PI/4);g.fillRect(-4,-4,8,8);g.fillStyle='#4f2b1a';g.fillRect(-2,-2,4,4);
  }
  g.restore();
 }
 g.fillStyle='#c795ff';
 for(const hazard of hazards){
  const p=project(hazard);
  if(p)g.fillRect(p.x-1,p.y-1,3,3);
 }
 for(const enemy of enemies){
  if(enemy.hp<=0)continue;
  if(enemy.isMiniBoss){target(enemy);continue;}
  const p=project(enemy);
  if(!p)continue;
  g.fillStyle='#ff667b';g.fillRect(p.x-2,p.y-2,5,5);
 }
 if(well&&!well.inactive&&well.hp>0)target(well);
 if(ship)target(ship);
 if(cargo)target(cargo.picked?cargo.to:cargo.from);
 for(const node of nodes)if(!node.captured)target(node);
 for(const key of keys)if(!key.collected)target(key);
 g.rotate(Math.atan2(motion.headingY,motion.headingX));
 g.beginPath();g.moveTo(9,0);g.lineTo(-5,-6);g.lineTo(-3,0);g.lineTo(-5,6);g.closePath();
 g.fillStyle='#71ffff';g.strokeStyle='#052339';g.lineWidth=2;g.fill();g.stroke();
 g.restore();
}

// Streaks follow the projection of a circular orbit. The tapered segments
// trail the head in angular space, shortening on approach to the horizon.
function streak(g,rx,ry,a,length,weight,color){
 const x=rx*Math.cos(a),y=ry*Math.sin(a);
 const opacity=g.globalAlpha;
 g.strokeStyle=color;
 for(let j=0;j<3;j++){
  g.globalAlpha=opacity*(.96-j*.32);
  g.lineWidth=weight*(1-j*.32);
  g.beginPath();
  g.ellipse(0,0,rx,ry,0,a-(j+1)*length,a-j*length);
  g.stroke();
 }
 g.globalAlpha=opacity;
 g.fillStyle='#fffade';
 g.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);
}

// Work at the native 640 x 360 resolution of the title painting. Far arcs
// pass behind the black center, while the tilted near band crosses its face.
export function drawHorizonRings(g,t){
 g.save();
 g.translate(461,146);
 g.lineCap='round';
 g.save();
 g.beginPath();
 g.rect(-265,-150,530,300);
 g.arc(0,0,77,0,tau);
 g.clip('evenodd');
 g.rotate(-.322);
 for(let i=0;i<12;i++){
  const r=107+i*12;
  streak(g,r,9+i*2.15,i*2.4+t*1.82*(107/r)**1.5,.25,2+i%3,i%2?'#ff773b':'#ff3587');
 }
 g.restore();
 for(let i=0;i<6;i++){
  const r=79+i%3*2;
  streak(g,r,r,i*2.4+t*(1.22+i%3*.26),.24,1.5,i%2?'#ffd089':'#ff6055');
 }
 g.save();
 g.rotate(-.322);
 for(let i=0;i<12;i++){
  // Only draw the foreground half of the disk here.
  const phase=wrapSector(i*2.4+t*(1.25+i%4*.4),tau);
  if(phase>Math.PI)continue;
  g.globalAlpha=Math.min(1,Math.sin(phase)*5);
  const r=116+i*10,height=8+i*1.87,tail=Math.min(.24,phase/3);
  // A darker trailing strand stays visible across the brightest part of the disk.
  if(i%3===0)streak(g,r,height+1.6,phase,tail,2.3,'#ec4b25');
  streak(g,r,height,phase,tail,2.3,i%2?'#ffc04d':'#fffbea');
 }
 g.restore();
 // Wide violet filaments behind the polar jet.
 g.save();
 g.translate(-35,-46);
 g.rotate(-.36);
 for(let i=0;i<5;i++){
  const a=Math.PI+wrapSector(t*(.52+i*.05)+i*1.32,Math.PI);
  g.globalAlpha=Math.min(1,-Math.sin(a)*4);
  streak(g,193+i*2.5,35+i*3,a,Math.min(.18,(a-Math.PI)/3),1.25,'#be9bff');
 }
 g.restore();
 for(let i=0;i<34;i++){
  const side=i%2?1:-1,age=wrapSector(i*.273+t*(.6+i%3*.16),1);
  const x=side*(16+age*29)+Math.sin(i*2.4+age*4)*(3+age*12);
  const y=side*(77+age*106);
  g.globalAlpha=Math.sin(Math.PI*age)*.93;
  g.fillStyle=i%3?'#65f9ff':'#fff';
  g.fillRect(Math.round(x),Math.round(y),2,3+i%4);
 }
 g.restore();
}

// The four 256px globe tiles have a 120px surface radius. Draw the two
// halves of the ice belt on opposite sides of the planet for real occlusion.
export function drawGlobe(g,atlas,id,x,y,r,tint){
 g.save();
 g.translate(x,y);
 g.scale(r/120,r/120);
 function belt(start){
  g.save();g.rotate(-.34);
  for(let i=0;i<12;i++){
   const radius=154+i*3;
   g.strokeStyle=i%4===0?'#e7ffffd4':i===5?'#74a6c944':'#7fd8ff88';
   g.lineWidth=i===5?.8:2.6;
   g.beginPath();g.ellipse(0,0,radius,radius*.243,0,start,start+Math.PI);g.stroke();
  }
  g.restore();
 }
 if(id===1)belt(Math.PI);
 // Keep stars and the far ring behind the globe even at combat opacity.
 g.save();g.globalAlpha=1;g.fillStyle='#040917';
 g.beginPath();g.arc(0,0,116,0,tau);g.fill();g.restore();
 if(atlas){
  g.drawImage(atlas,id%2*256,Math.floor(id/2)*256,256,256,-128,-128,256,256);
 }else{
  const light=g.createRadialGradient(-64,-74,0,12,14,142);
  light.addColorStop(0,'#ffffff');light.addColorStop(.38,tint);light.addColorStop(1,'#080d26');
  g.fillStyle=light;g.beginPath();g.arc(0,0,120,0,tau);g.fill();
 }
 if(id===1)belt(0);
 g.restore();
}

// Surface weather uses a 128-unit coordinate system. Keep it on
// the same parallax transform as the planet, separate from combat positions.
export function drawPlanetWeather(g,id,t){
 g.save();
 g.translate(64,64);
 if(id===0){
  // Eruptions along the fissures, then cooling sparks above the limb.
  for(let i=0;i<22;i++){
   const u=wrapSector(t*.34+i*.618,1),a=i*2.4+.23*u;
   const d=57+u*16;
   g.globalAlpha=Math.sin(Math.PI*u)*.9;
   g.fillStyle=i%2?'#ff8541':'#ffe37c';
   g.fillRect(Math.round(Math.cos(a)*d),Math.round(Math.sin(a)*d-u*4),2,2);
  }
  for(let i=0;i<lava.length;i+=2){
   const u=wrapSector(i*.136+t*.31,1);
   g.globalAlpha=.75*Math.sin(Math.PI*u);
   g.fillStyle=u>.5?'#ff763c':'#ffdf5b';
   g.fillRect(lava[i]-64+Math.floor(4*u),lava[i+1]-64-Math.floor(8*u),2,2);
  }
  g.rotate(-.28);
  for(let i=0;i<5;i++)streak(g,51+i%2,51+i%2,t*(.22+i*.052)+i*2.4,.14,1.5,'#ff592b');
 }else if(id===1){
  // Blue-white ice circulating in a thin, tilted debris belt.
  g.rotate(-.34);
  for(let i=0;i<31;i++){
   const a=i*2.4+t*(.32+i%4*.07);
   const x=Math.cos(a)*(78+i%4*5),y=Math.sin(a)*(19+i%4);
   if(y<0&&Math.hypot(x,y)<60)continue;
   g.fillStyle=i%3?'#a7ffff':'#fff';
   g.globalAlpha=.72+.27*Math.sin(i+3*t);
   g.fillRect(Math.round(x),Math.round(y),1+i%3,1+i%2);
  }
 }else if(id===2){
  // Cloud streams wind into the eye of a tropical cyclone.
  g.translate(1,-6);
  g.rotate(-.32);
  for(let i=0;i<5;i++){
   g.globalAlpha=.73;
   const a=i*tau/5-t*.57;
   for(let j=0;j<16;j++){
    const r=4+j*1.5;
    g.fillStyle=i%2?'#99ffce':'#e3ffed';
    g.fillRect(Math.round(r*Math.cos(a+j*.14)),Math.round(.55*r*Math.sin(a+j*.14)),2,1+j%2);
   }
  }
  for(let i=0;i<12;i++){
   g.globalAlpha=.45;
   const a=i*2.4+t*.29;
   streak(g,50+i%4*2,47+i%3,a,.095,2,'#85ffc9');
  }
 }else if(id===3){
  // Plasma drawn into the storm, with branches of violet lightning.
  g.translate(21,10);
  for(let i=0;i<8;i++){
   const d=6+i*3;
   g.globalAlpha=.8;
   streak(g,d,d*.82,i*2.4+t*(1.2-i*.1),.38,2,i%2?'#ff72ea':'#b582ff');
  }
  for(let i=0;i<5;i++){
   const charge=wrapSector(t*.23+i*.2,1);
   if(charge>.32)continue;
   g.globalAlpha=.92*Math.sin(charge*Math.PI/.32);
   const a=i*.99-.36;
   g.strokeStyle='#f8aaff';g.lineWidth=1.4;
   g.beginPath();g.moveTo(0,0);
   for(let j=1;j<9;j++){
    const r=j*5,angle=a+Math.sin(j*23+i)*.15;
    g.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);
   }
   g.stroke();
  }
 }
 g.restore();
}
const lava=[22,52,39,25,47,40,33,49,49,58,53,74,44,90,83,66,93,67,99,58,82,73,60,34];

// Quiet, distant particles are dimmer and smaller than hostile rounds.
const skyColors=['#ff9758','#acdeff','#a4ffab','#de9aff','#efd67c'];
export function drawAtmosphere(g,w,h,id,x,y,t){
 g.save();
 g.fillStyle=skyColors[id]||'#8edfff';
 for(let i=0;i<56;i++){
  const layer=1+i%3,age=i*2.4+t*.48;
  const dx=id===1?-16*t:id===2?7*t:id===3?12*Math.cos(age):id===4?14*t:3*Math.sin(age);
  const dy=id===0?-13*t:id===1?9*t:id===2?10*Math.sin(age)-4*t:id===3?13*Math.sin(age):id===4?-2*t+7*Math.cos(age):2*t;
  const sx=Math.floor(wrapSector(i*349+(dx-x*.11)*layer,w));
  const sy=Math.floor(wrapSector(i*197+(dy-y*.11)*layer,h));
  g.globalAlpha=.2+.16*Math.sin(age*1.8);
  g.fillRect(sx,sy,id===1||id===4?layer*2:layer,id===0?layer+1:2);
 }
 g.restore();
}
