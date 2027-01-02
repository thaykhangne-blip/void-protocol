// The encounter state lives on the well so checkpoints and camera pans carry
// the warning and its exact firing direction through a pause or a reload.
export function positionHollowSun(sun,width,height,entry){
 const wide=width>=height,offset=Math.min(294,Math.max(width,height)*.375);
 const radius=Math.min(110,Math.max(70,Math.min(width,height)*.16),offset*.45);
 Object.assign(sun,{
  hollowSun:true,r:radius,baseR:radius,dangerRadius:radius+47,
  x:width/2+(wide?(entry?.startX>width?-offset:offset):0),
  y:height/2+(wide?0:entry?.startY>height?-offset:offset),
  bossPhase:1,jet:null,jetTimer:2.4,direction:1,fire:1.6,spin:0,gravityTick:0
 });
}

function ejectRing(sun,shots,scale){
 const count=10+sun.bossPhase*4,speed=141+sun.bossPhase*25;
 // Two opposing gaps rotate by one eighth of a turn per volley.
 for(let i=0;i<count;i++){
  if(i%(count/2)===0)continue;
  const a=sun.spin+i*2*Math.PI/count,x=Math.cos(a),y=Math.sin(a);
  shots.push({x:sun.x+x*(sun.r+10),y:sun.y+y*(sun.r+10),vx:x*speed,vy:y*speed,
   r:5,life:4,attack:'sun',launchLife:4,damage:20*scale,color:'#ffeb89'});
 }
 sun.spin+=Math.PI/4;
 sun.fire=3.45-.39*sun.bossPhase;
}

export function advanceHollowSun(sun,pilot,dt,shots,scale,hurt,signal){
 if(sun.hp<=0)return;
 const phase=sun.hp>sun.maxHp*2/3?1:sun.hp>sun.maxHp/3?2:3;
 if(phase>sun.bossPhase){
  sun.bossPhase=phase;
  signal(phase===2?'PHASE II · GRAVITY RISING':'PHASE III · FINAL ORBIT');
 }
 sun.r=Math.min(sun.baseR+8*(sun.bossPhase-1),sun.r+dt*8);
 sun.dangerRadius=sun.r+47;
 const dx=pilot.x-sun.x,dy=pilot.y-sun.y,d=Math.hypot(dx,dy)||1;
 const range=sun.r+320,force=Math.min(132,Math.max(0,1-d/range)*(136+phase*19));
 pilot.x-=dx/d*force*dt;
 pilot.y-=dy/d*force*dt;
 sun.gravityTick=Math.max(0,sun.gravityTick-dt);
 if(d<sun.dangerRadius&&sun.gravityTick===0){
  hurt((d<sun.r+pilot.r?40:19)*scale);
  sun.gravityTick=1;
 }
 sun.fire-=dt;
 sun.jetTimer-=dt;
 if(!sun.jet&&sun.jetTimer<=0){
  const start=Math.atan2(dy,dx);
  sun.jet={start,angle:start,age:0,warning:1.55,duration:1.65,sweep:sun.direction*(.52+phase*.13),
   reach:560,halfWidth:10+phase*2,hit:false};
  sun.direction*=-1;
  signal('TWIN JETS · LEAVE THE YELLOW LANES');
 }
 const j=sun.jet;
 if(!j){
  if(sun.fire<=0)ejectRing(sun,shots,scale);
  return;
 }
 j.age+=dt;
 if(j.age<j.warning)return;
 const progress=Math.min(1,(j.age-j.warning)/j.duration);
 j.angle=j.start+j.sweep*progress;
 const side=Math.abs(dx*Math.sin(j.angle)-dy*Math.cos(j.angle));
 if(!j.hit&&d<=j.reach+pilot.r&&side<=j.halfWidth+pilot.r){
  hurt(34*scale);
  j.hit=true;
 }
 if(progress===1){
  sun.jet=null;
  sun.jetTimer=4.98-phase*.74;
  sun.fire=Math.max(.65,sun.fire);
 }
}
