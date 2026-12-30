import {Flight} from './flight.js?v=2';

// Keep input transient. A checkpoint must never restore held keys or touch targets.
const directions = {
 KeyW:[0,-1], KeyA:[-1,0], KeyS:[0,1], KeyD:[1,0]
};

export function movementKey(code){
 return Object.hasOwn(directions,code);
}

export function createMovement(parkStick=()=>{}){
 const held=new Set();
 const input={flight:new Flight(),x:0,y:0,headingX:1,headingY:0,course:null,touch:null,stickId:null,fire:null,cursor:null};

 function setDirection(x,y){
  const length=Math.hypot(x,y);
  input.x=length?x/length:0;
  input.y=length?y/length:0;
  if(length){
   input.headingX=input.x;
   input.headingY=input.y;
  }
 }

 function key(code,down){
  if(!movementKey(code))return;
  if(down){releaseStick();input.course=null;held.add(code);}
  else if(!held.delete(code))return;
  input.touch=null;
  let x=0,y=0;
  for(const k of held){
   x+=directions[k][0];
   y+=directions[k][1];
  }
  setDirection(x,y);
 }

 function touch(id,x,y,player){
  if(held.size||input.stickId!==null||(input.touch&&input.touch.id!==id))return;
  input.touch={id,x,y};
  updateTouch(player);
 }

 function updateTouch(player){
  const dx=input.touch.x-player.x,dy=input.touch.y-player.y;
  const distance=Math.hypot(dx,dy);
  if(distance>2)setDirection(dx,dy);
  else setDirection(0,0);
  return distance;
 }

 function releaseTouch(id){
  if(input.touch?.id!==id)return;
  input.flight.stop();
  input.touch=null;
  setDirection(0,0);
 }

 // Stick coordinates are relative to the pad radius, not world pixels.
 // Keep dash heading unit length even at low thrust or on a diagonal.
 function stickAt(id,x,y){
  if(held.size||(input.stickId!==null&&input.stickId!==id))return false;
  input.stickId=id;
  input.touch=input.course=null;
  const distance=Math.hypot(x,y),dead=.14;
  if(distance<=dead){
   setDirection(0,0);
   input.flight.stop();
  }else{
   setDirection(x,y);
   const thrust=(Math.min(1,distance)-dead)/(1-dead);
   input.x*=thrust;
   input.y*=thrust;
  }
  return true;
 }

 function releaseStick(id=input.stickId){
  if(id===null||id!==input.stickId)return;
  input.stickId=null;
  input.flight.stop();
  setDirection(0,0);
  parkStick(id);
 }

 // A tap during cooldown aims exactly one volley. Holding updates the
 // direction of successive volleys without creating another fire timer.
 function pressFire(id,x,y){
  input.cursor={x,y};
  input.fire={id,x,y,held:true,pending:true};
 }

 function aimAt(id,x,y){
  if(input.fire?.held&&input.fire.id!==id)return;
  input.cursor={x,y};
  if(!input.fire?.held)return;
  input.fire.x=x;
  input.fire.y=y;
 }

 function releaseFire(id,cancel=false){
  const fire=input.fire;
  if(!fire?.held||fire.id!==id)return;
  if(cancel||!fire.pending)input.fire=null;
  else fire.held=false;
 }

 function takeAim(){
  const fire=input.fire;
  if(!fire)return null;
  if(!fire.held)input.fire=null;
  else fire.pending=false;
  return {x:fire.x,y:fire.y};
 }

 function clear(resetHeading=false){
  releaseStick();
  held.clear();
  input.flight.stop();
  input.course=null;
  input.touch=null;
  input.fire=null;
  input.cursor=null;
  setDirection(0,0);
  if(resetHeading){input.headingX=1;input.headingY=0;}
 }
 return Object.assign(input,{key,stickAt,releaseStick,touchAt:touch,updateTouch,releaseTouch,pressFire,aimAt,releaseFire,takeAim,clear});
}

// Fly to a tapped point or steer manually. Only the luminous inner disk
// can capture the pilot. Gate labels and the surrounding halo are inert.
export function flyToPortal(player,input,gates,width,height,dt,reduced=false,coreId,station=false){
 for(const gate of gates){
  if(gate.opening<1){
   const age=reduced?Math.max(0,gate.opening):gate.opening;
   gate.opening=Math.min(1,age+dt/(reduced ? .16 : .78));
  }
 }
 const course=input.course;
 const target=course?.gate||course;
 const speed=Math.min(480,Math.max(245,player.speed||0,Math.min(width,height)*.46));
 let dx=input.x,dy=input.y,distance=Infinity;
 if(target){
  dx=target.x-player.x;dy=target.y-player.y;
  distance=Math.hypot(dx,dy);
  if(distance){dx/=distance;dy/=distance;}
 }
 if(target&&distance){input.headingX=dx;input.headingY=dy;}
 const pad=(player.r||8)+6;
 const travel=input.flight.move(player,dx,dy,speed,dt,{
  coreId,distance,
  bounds:{left:pad,right:width-pad,top:station?height*.085:pad,bottom:station?height*.79:height-pad}
 });
 if(target&&course.id==null&&(course.gate?.opening??1)>=1&&
    Math.hypot(target.x-player.x,target.y-player.y)<.01)input.course=null;
 if(!travel&&!target&&!dx&&!dy)return null;
 // A course to a specific portal can cross a different gate on the way.
 return gates.find(g=>(g.opening??1)>=1&&(!course?.gate||course.gate===g)&&
  Math.hypot(player.x-g.x,player.y-g.y)<=g.r*.86)||null;
}
