// Automatic beams reacquire independently. A manual volley keeps its
// firing direction on release, while held fire follows the moving cursor.
export function fireNovaAutoAttack({player,aim}, {target}) {
 if (!aim&&(!target||target.hp<=0))return;
 const damage = player.damage * .72 * (player.laserDamageMult || 1);
 const beamCount = 2 + Math.max(0, Math.min(2, player.sideCannons || 0));
 const queue = player.aetherBeamQueue ??= [];
 for (let i=0; i<beamCount; i++) {
  const beam={delay:i===0?0:.3, damage, beamIndex:i, beamCount, length:700};
  if(aim)beam.direction={x:aim.x-player.x,y:aim.y-player.y};
  queue.push(beam);
 }
}

export function nextAetherBeam(player,dt,acquire,heldAim=null,random=Math.random) {
 const queue=player.aetherBeamQueue, beam=queue?.[0];
 if(!beam)return;
 beam.delay-=dt;
 if(beam.delay>1e-8)return;
 queue.shift();
 const cursor=heldAim||(beam.direction&&{x:player.x+beam.direction.x,y:player.y+beam.direction.y});
 const target=acquire(cursor);
 const focus=target&&target.hp>0&&!target.inactive?target:cursor;
 if(!focus)return;
 // Pick once at discharge, after reacquiring. Leave a gap between mouths
 // even if the player is holding still or alternating targets.
 const previous=player.lastAetherPortal;
 let angle=Number.isFinite(previous)
  ? (previous+Math.PI*(.5+random()))%(2*Math.PI)
  : random()*2*Math.PI;
 const radius=54+Math.min(4,player.evoTier||0)*3+random()*24;
 // At point-blank range a forward portal could sit on or beyond the
 // cursor and fire backwards. Move it to the more open flank instead.
 const dx=focus.x-player.x,dy=focus.y-player.y,range=Math.hypot(dx,dy);
 if(range<radius+16){
  const heading=Math.atan2(dy,dx);
  if(radius*Math.cos(angle-heading)>range-16){
   const side=Math.sin((previous??angle)-heading)>0?-1:1;
   angle=heading+side*Math.PI/2;
  }
 }
 player.lastAetherPortal=angle;
 const x=player.x+Math.cos(angle)*radius;
 const y=player.y+Math.sin(angle)*radius;
 const aim=Math.atan2(focus.y-y,focus.x-x);
 return {x,y,...(beam.omega?{omega:true}:{}),extra:beam.beamIndex>=2,ux:Math.cos(aim),uy:Math.sin(aim),length:beam.length||700,damage:beam.damage};
}

export function inAetherBeam(ray,target) {
 if(!target||target.hp<=0||target.inactive)return false;
 const dx=target.x-ray.x,dy=target.y-ray.y;
 const along=dx*ray.ux+dy*ray.uy;
 return along>=0&&along<=ray.length&&Math.abs(dx*ray.uy-dy*ray.ux)<=(target.r||10)+7;
}
