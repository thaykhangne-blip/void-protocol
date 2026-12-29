// Keep input transient. A checkpoint must never restore held keys or touch targets.
const directions = {
 KeyW:[0,-1], KeyA:[-1,0], KeyS:[0,1], KeyD:[1,0]
};

export function movementKey(code){
 return Object.hasOwn(directions,code);
}

export function createMovement(){
 const held=new Set();
 const input={x:0,y:0,headingX:1,headingY:0,touch:null,fire:null,cursor:null};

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
  if(down)held.add(code);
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
  if(held.size||(input.touch&&input.touch.id!==id))return;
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
  input.touch=null;
  setDirection(0,0);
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
  held.clear();
  input.touch=null;
  input.fire=null;
  input.cursor=null;
  setDirection(0,0);
  if(resetHeading){input.headingX=1;input.headingY=0;}
 }
 return Object.assign(input,{key,touchAt:touch,updateTouch,releaseTouch,pressFire,aimAt,releaseFire,takeAim,clear});
}

// Pick the closest gate in the requested half-plane, favoring the same row or column.
export function nextPortal(portals,selected,code){
 if(!movementKey(code)||!portals.length)return selected;
 const [dx,dy]=directions[code];
 const origin=selected||portals[0];
 let best=origin,score=Infinity;
 for(const gate of portals){
  const x=gate.x-origin.x,y=gate.y-origin.y;
  const forward=x*dx+y*dy;
  if(forward<=0)continue;
  const cost=forward+2*Math.abs(x*dy-y*dx);
  if(cost<score){best=gate;score=cost;}
 }
 return best;
}
