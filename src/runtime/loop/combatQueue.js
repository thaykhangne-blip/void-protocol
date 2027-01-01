function updateAetherBeamQueue(dt){
  if(state!=='playing'||core?.id!=='nova'||!player?.aetherBeamQueue?.length)return;
  const ray=nextAetherBeam(player,dt,getPrimaryAttackTarget,movement.fire?.held?movement.fire:null);
  if(!ray)return;
  const {x,y,ux,uy,length,damage}=ray;
  sfx('aether_beam');
  skillFx.push({type:'aetherTwinBeam',x1:x,y1:y,x2:x+ux*length,y2:y+uy*length,life:.52,max:.52,extra:ray.extra});
  // Every beam pierces once per enemy. A hit by one emitter never consumes
  // the next emitter's hit, even if both choose the same enemy.
  for(const t of [...enemies,blackHole]){
    if(!inAetherBeam(ray,t)||t.delusion>0)continue;
    applyDamage(t,damage*(t===blackHole||t.isMiniBoss||t.isBoss||t.isFinalBoss?1.65:1),'#f6edac',true,'AETHER TWIN BEAM',false,ray.omega?ray:null);
    if(t!==blackHole&&!t.isMiniBoss&&!t.isFinalBoss&&!t.isBoss&&!['boss','miniboss','warden'].includes(t.role)){
      const knock=Math.min(38,14+damage*.025),d=Math.hypot(t.x-x,t.y-y)||1;
      t.x+=(t.x-x)/d*knock;
      t.y+=(t.y-y)/d*knock;
      t.stunned=Math.max(t.stunned||0,.5);
    }
    burst(t.x,t.y,'#f6edac',5);
  }
}

function advanceLightningArcs(dt){
  for(const arc of lightningArcs)arc.life-=dt;
  compactEffectsByLife(lightningArcs);
}

// A shatter or burning explosion can kill an enemy earlier in the array.
// Resolve those kills before cleanup so their XP and triggers aren't lost.
function resolveDefeatedEnemies(){
  let repeat;
  do{
    repeat=false;
    for(const e of enemies){
      if(!(e.hp<=0)||e.dead)continue;
      e.dead=true;
      killEnemy(e);
      repeat=true;
    }
  }while(repeat);
  enemies=enemies.filter(e=>e.hp>0);
}
