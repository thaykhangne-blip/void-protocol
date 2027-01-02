function applyLumineBuildup(target,amount=1){
  if(core?.id!=='remielle'||!target||target.hp<=0)return;
  if(player.auralisFirstLight&&!target.lumineStacks){
    amount++;
    // Seed directly so First Light can't bounce back onto the original target.
    const other=nearestRelicTarget(target,145);
    if(other&&!other.lumineStacks){
      other.lumineStacks=1;
      other.lumineTimer=5;
      dashEffect('remielle',other,23,false,target);
    }
  }
  target.lumineStacks=(target.lumineStacks||0)+amount;
  target.lumineTimer=5;
  if(target.lumineStacks>=4){
    const stored=player.voidflares||0;
    const rank=Math.max(1,Math.min(5,player?.voidWeaponRank||1));
    const dmg=player.damage*(1.55*(player.luminizeMult||1)+stored*.12)*(target.voidflareDotTimer>0?1.5:1);
    applyDamage(target,dmg,'#ffb5e2',true,'LUMOX');
    if(player.coreResonance)echoLumox(target);
    if(player.haloMend&&player.skillShield>0&&player.skillShieldHp<player.skillShieldMax&&!(relicState().haloCd>0)){
      relicState().haloCd=2;
      player.skillShieldHp=Math.min(player.skillShieldMax,player.skillShieldHp+Math.ceil(player.maxHp*.03));
    }
    if(player.morningStar&&!(relicState().morningCd>0)){
      relicState().morningCd=1;
      addEnergy(3);
    }
    target.lumineStacks=0;
    target.lumineTimer=0;
    player.voidflares=Math.min(player.maxVoidflares||3,stored+1);
    if(player.ascension>=5){
      const aim=getPriorityTarget(target,320,[target])||(target.hp>0?target:null);
      if(aim)for(let i=0;i<(player.path==='Seraph'?2:1);i++){
        skillMissiles.push({x:target.x,y:target.y,vx:i?120:-120,vy:-155,speed:410,damage:player.damage*.55,
          life:2,targetId:aim.id??null,targetRef:aim===blackHole?null:aim,targetCore:aim===blackHole,
          color:'#fff3dd',r:4,lightFeather:true,lumoxFeather:true,hitTargets:[]});
      }
    }
    if(player.voidWeaponPassive==='last-light-first-dawn'&&!(relicState().featherCd>0)){
      relicState().featherCd=1.25;
      sfx('dawn_feathers',(target.x-player.x)/CORE_TARGET_RANGE);
      const count=[2,3,4,5,6][rank-1];
      const featherDamage=player.damage*([.75,.90,1.05,1.20,1.35][rank-1]);
      const featherTargets=enemies.filter(e=>e.hp>0&&!e.inactive&&!(e.delusion>0)&&e!==target&&dist(e,target)<300).sort((a,b)=>dist(a,target)-dist(b,target));
      for(let n=0;n<count;n++){
        const featherTarget=featherTargets[n%Math.max(1,featherTargets.length)]||target;
        const angle=Math.atan2(featherTarget.y-target.y,featherTarget.x-target.x)+(n-count/2)*.20;
        skillMissiles.push({
          x:target.x,
          y:target.y,
          vx:Math.cos(angle)*90,
          vy:Math.sin(angle)*90,
          speed:390,
          damage:featherDamage,
          life:4,
          targetId:featherTarget.id??null,
          targetRef:featherTarget===blackHole?null:featherTarget,
          targetCore:featherTarget===blackHole,
          color:'#ffb5e2',
          r:4,
          lightFeather:true,
          extraPierce:rank,
          hitTargets:[]
        });
      }
      if(Math.random()<[.25,.30,.35,.40,.45][rank-1]&&featherTraps.filter(f=>!f.hit&&f.life>0).length<8){
        featherTraps.push({x:target.x+rand(-8,8),y:target.y+rand(-8,8),age:0,life:8,damage:player.damage*.65,homing:false,targetId:null,targetCore:false,targetRef:null,hit:false,fromKillCrystal:true,fromWeaponCrystal:true});
        sfx('crystal_spawn');
      }
    }
    burst(target.x,target.y,'#ffd8f0',11);
    notify(`AURALIS · LUMOX · VOID BURST ${player.voidflares}/${player.maxVoidflares||3}`);
    updateUI();
  }
}

function tickVoidBurst(target,dt){
  if(!(target.voidflareDotTimer>0)||target.hp<=0||target.inactive)return;
  const elapsed=Math.min(target.voidflareDotTimer,dt);
  target.voidflareDotTimer-=elapsed;
  const time=(target.voidflareDotTick||0)+elapsed;
  const ticks=Math.floor((time+1e-8)/.5);
  target.voidflareDotTick=Math.max(0,time-ticks*.5);
  if(!ticks||!(target.voidflareDotDps>0))return;
  applyDamage(target,target.voidflareDotDps*.5*ticks,'#fff1f7',false,'VOID BURST');
  burst(target.x+rand(-target.r,target.r),target.y+rand(-target.r,target.r),'#ffd8f0',1);
}

function firePhaseFlowAttack(tag='PRISM FLIGHT',origin=null,excludedTargetId=null){
  if(!player||core?.id!=='remielle')return false;
  const source=origin||player;
  const enemyTarget=enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&e.id!==excludedTargetId&&withinCoreRange(source,e)).sort((a,b)=>dist(source,a)-dist(source,b))[0]||null;
  const coreTarget=(blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(source,blackHole))?blackHole:null;
  const target=enemyTarget||coreTarget;
  if(!target)return false;// Prism Flight is a rapid passive-stack applicator; keep its original cadence but sharply reduce per-strike damage.
  const rank=player.skillLevel||0,power=player.phaseFlowPower||0,dmg=player.damage*(.20+rank*.025)*(1+power*.18)*(1+(player.remielleSkillRelic||0)*.22);
  const hit=(victim,suffix='')=>{
    applyDamage(victim,dmg,core.color,true,tag+suffix);
    if(enemies.includes(victim))applyLumineBuildup(victim);
    burst(victim.x,victim.y,'#fff0fa',7);
    skillFx.push({type:'lightLance',x:source.x,y:source.y,tx:victim.x,ty:victim.y,life:.20,max:.20,radius:(victim.r||10)+8,color:'#ffd8f0'});
  };
  hit(target);
  if(player.path==='Seraph'&&player.ascension>=15&&player.skillActive>0&&!(player.crystalSync>0)){
    player.crystalSync=.65;
    for(const f of featherTraps){
      if(f.hit||f.life<=0||target.hp<=0)continue;
      field('lightLance',f,.18,9,{tx:target.x,ty:target.y,color:'#fff1c8'});
      applyDamage(target,player.damage*.24,'#ffd7ec',false,'CRYSTAL SYNC');
    }
  }
  if(enemyTarget&&coreTarget&&target!==coreTarget&&withinCoreRange(source,coreTarget)){hit(coreTarget,' · SINGULAR CORE');}
  return target
}
