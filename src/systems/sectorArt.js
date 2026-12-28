import {wrapSector} from './sector.js';

const tau=Math.PI*2;
const trails=['#ffaf56','#75eaff','#d391ff','#ff665c'];

// Comet heads sit at (80,36) in their tiles. Keep that point on the
// collision centre even while the wake changes length.
export function drawHazard(ctx,atlas,h,world,time,reduced){
 const comet=h.kind==='comet',index=Math.max(0,world)%4;
 const phase=reduced?0:time*16+h.life;
 const radius=h.r;
 ctx.save();
 ctx.translate(Math.round(h.x),Math.round(h.y));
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
