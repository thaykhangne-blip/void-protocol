// Only damage and timing belong to the volley. Each emitter gets a fresh
// target when it fires, including side cannons and beams restored from a save.
export function fireNovaAutoAttack({player}, {target}) {
 if (!target || target.hp <= 0) return;
 const damage = player.damage * .72 * (player.laserDamageMult || 1);
 const beamCount = 2 + Math.max(0, Math.min(2, player.sideCannons || 0));
 const queue = player.aetherBeamQueue ??= [];
 for (let i=0; i<beamCount; i++) {
  queue.push({delay:i===0?0:.3, damage, beamIndex:i, beamCount, length:700});
 }
}

export function nextAetherBeam(player,dt,time,acquire) {
 const queue=player.aetherBeamQueue, beam=queue?.[0];
 if(!beam)return;
 beam.delay-=dt;
 if(beam.delay>1e-8)return;
 queue.shift();
 const target=acquire();
 if(!target||target.hp<=0||target.inactive)return;
 const angle=time*1.4+(beam.beamIndex||0)*2*Math.PI/(beam.beamCount||2);
 const x=player.x+Math.cos(angle)*(player.r+2.5);
 const y=player.y+Math.sin(angle)*(player.r+2.5);
 const aim=Math.atan2(target.y-y,target.x-x);
 return {x,y,ux:Math.cos(aim),uy:Math.sin(aim),length:beam.length||700,damage:beam.damage};
}

export function inAetherBeam(ray,target) {
 if(!target||target.hp<=0||target.inactive)return false;
 const dx=target.x-ray.x,dy=target.y-ray.y;
 const along=dx*ray.ux+dy*ray.uy;
 return along>=0&&along<=ray.length&&Math.abs(dx*ray.uy-dy*ray.ux)<=(target.r||10)+7;
}
