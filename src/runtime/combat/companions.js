// COMPANION COMBAT RUNTIME. Concatenated by scripts/build.js.
function resetCompanionCombatRuntime(){
  companionCombatState=createCompanionCombatState();
  if(player){
    player.companionShieldHp=0;
    player.companionBarrierHp=0;
    player.companionBarrierTimer=0;
    player.companionSanctuaryHealRemaining=0;
  }
}
function activeCompanion(){
  if(drill||!player||!saveData?.companionSystemUnlocked)return null;
  return getCompanion(saveData.equippedCompanionId);
}
function companionDefenseBonus(){
  const c=activeCompanion();
  return c?.id==='bastion'?Math.max(8,(Number(player?.armor)||0)*c.passive.defBonusRatio):0;
}
function companionDamageTakenMultiplier(){
  const c=activeCompanion();
  if(c?.id!=='solace'||core?.id==='corvus')return 1;
  if(player.hp/Math.max(1,player.maxHp)<c.signature.triggerHpRatio&&(companionCombatState.signatureCooldown||0)<=0){
    companionCombatState.signatureCooldown=c.signature.cooldown;
    companionCombatState.signatureTimer=c.signature.duration;
    player.companionSanctuaryHealRemaining=player.maxHp*c.signature.healingMaxHpRatio;
    companionCombatState.signatureHealTick=0;
    burst(player.x,player.y,c.color,18);
    skillFx.push({type:'companionSanctuary',x:player.x,y:player.y,life:c.signature.duration,max:c.signature.duration,radius:player.r+36,color:c.color});
    sfx('companion_sanctuary');
    notify('SANCTUARY ACTIVATED');
  }
  return 1;
}
function beginCompanionIncomingDamage(raw){
  const c=activeCompanion();
  if(c?.id!=='bastion'||(player.companionBarrierHp||0)>0||(companionCombatState.signatureCooldown||0)>0||raw<player.maxHp*c.signature.triggerDamageMaxHpRatio)return;
  player.companionBarrierHp=player.maxHp*c.signature.barrierMaxHpRatio;
  recordCombatMetric('companionBarrierGranted',player.companionBarrierHp);
  player.companionBarrierTimer=c.signature.duration;
  companionCombatState.signatureCooldown=c.signature.cooldown;
  burst(player.x,player.y,c.color,18);
  sfx('companion_bastion_barrier');
  notify('BULWARK BARRIER');
}
function absorbCompanionShields(d){
  let left=Math.max(0,Number(d)||0);
  for(const [key,label,color] of [['companionBarrierHp','BULWARK','#f0ad58'],['companionShieldHp','SOLACE SHIELD','#ffd978']]){
    const pool=Math.max(0,Number(player?.[key])||0);
    if(left<=0||pool<=0)continue;
    const used=Math.min(pool,left);
    player[key]=Math.max(0,pool-used);
    left=Math.max(0,left-used);
    recordCombatMetric('damageReceived',used);
    recordCombatMetric('companionShieldAbsorbed',used);
    floatDamage(player.x,player.y-8,used,color,false,label);
    burst(player.x,player.y,color,3);
    if(key==='companionBarrierHp'){
      skillFx.push({type:'companionBarrierHit',x:player.x,y:player.y,life:.32,max:.32,radius:player.r+32});
      if(player[key]<=0)player.companionBarrierTimer=0;
    }
  }
  updateUI();
  return left;
}
function companionInRange(target,range){
  return !!target&&target.hp>0&&!target.inactive&&Number.isFinite(target.x)&&Number.isFinite(target.y)&&dist(player,target)<=range+(target.r||0);
}
function getCompanionTarget(c){
  const list=enemies.filter(e=>companionInRange(e,c.stats.targetingRange));
  if(blackHole&&!blackHole.inactive&&companionInRange(blackHole,c.stats.targetingRange))list.push(blackHole);
  return list.sort((a,b)=>c.id==='ruin'?(a.hp/Math.max(1,a.maxHp||a.hp))-(b.hp/Math.max(1,b.maxHp||b.hp)||0)||dist(player,a)-dist(player,b):dist(player,a)-dist(player,b))[0]||null;
}
function companionWorldPosition(now=performance.now()*.001){
  const c=activeCompanion();
  if(!player||!c)return{x:player?.x||0,y:player?.y||0};
  const follow=c.stats.followDistance||48;
  return{x:player.x+Math.cos(now*.8+Math.PI*.72)*follow,y:player.y+Math.sin(now*.8+Math.PI*.72)*follow*.72};
}
function fireRuinVolley(c,target){
  sfx('companion_ruin_fire');
  const origin=companionWorldPosition();
  for(let i=0;i<(c.basicAttack.projectileCount||2);i++){
    const spread=(i-(Math.max(1,c.basicAttack.projectileCount||2)-1)/2)*.18,angle=Math.atan2(target.y-origin.y,target.x-origin.x)+spread;
    companionCombatState.projectiles.push({x:origin.x+Math.cos(angle)*12,y:origin.y+Math.sin(angle)*12,target,life:3.5,speed:330,damage:c.stats.attack+player.damage*.32,color:c.color,r:4,angle});
  }
  skillFx.push({type:'companionRuinVolley',x:origin.x,y:origin.y,life:.22,max:.22,radius:22,color:c.color});
}
function hitRuin(c,p,t){
  skillFx.push({type:'companionRupture',x:t.x,y:t.y,life:.28,max:.28,radius:t.r+12});
  sfx('companion_ruin_hit');
  const now=performance.now(),eligible=isCompanionExecuteTarget(t,blackHole);
  if(eligible&&(companionCombatState.signatureCooldown||0)<=0){
    companionCombatState.signatureCooldown=c.signature.cooldown;
    skillFx.push({type:'companionJudgment',x:t.x,y:t.y,life:.55,max:.55,radius:t.r+30});
    const marked=(t.companionDeathMarkUntil||0)>now,chance=marked?c.signature.markedExecutionChance:c.signature.baseExecutionChance;
    if(Math.random()<chance){
      applyDamage(t,Math.max(1,t.hp),'#e0d2ff',false,'COMPANION FINAL JUDGMENT');
      recordCombatMetric('companionExecutions',1);
      t.hp=0;
      burst(t.x,t.y,'#e0d2ff',14);
      sfx('companion_execute');
      notify('FINAL JUDGMENT');
      return;
    }
    applyDamage(t,getCompanionExecutionDamage(t),'#c2a5ff',false,'COMPANION FINAL JUDGMENT');
  }
  applyDamage(t,p.damage,c.color,false,'COMPANION RUPTURE');
  if(t.hp>0)t.companionDeathMarkUntil=now+c.passive.duration*1000;
  burst(t.x,t.y,c.color,4);
}
function updateRuinProjectiles(dt,c){
  for(const p of companionCombatState.projectiles){
    p.life-=dt;
    const t=p.target;
    if(p.life<=0||!t||t.hp<=0||t.inactive){p.life=0;continue;}
    const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)||1,step=Math.min(d,p.speed*dt);
    p.x+=dx/d*step;
    p.y+=dy/d*step;
    if(d<=(t.r||0)+p.r+step){hitRuin(c,p,t);p.life=0;}
  }
  companionCombatState.projectiles=companionCombatState.projectiles.filter(p=>p.life>0);
}

function echoSonicPulse(c){
  const origin=companionWorldPosition(),radius=c.basicAttack.radius||145,now=performance.now(),targets=[];
  for(const t of enemies){if(t.hp>0&&!t.inactive&&dist(origin,t)<=radius+(t.r||0))targets.push(t);}
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius+(blackHole.r||0))targets.push(blackHole);
  for(const t of targets){
    applyDamage(t,(c.basicAttack.damage||5)+(player.damage||0)*.10,c.color,false,'COMPANION ECHO · SONIC PULSE');
    t.echoMarkUntil=now+(c.basicAttack.markDuration||4)*1000;
    burst(t.x,t.y,c.color,4);
  }
  sfx('companion_echo_pulse');
  skillFx.push({type:'companionEchoPulse',x:origin.x,y:origin.y,life:.48,max:.48,radius,color:c.color});
}
function triggerEchoHarmonicBurst(c){
  const origin=companionWorldPosition(),radius=c.passive.burstRadius||145,damage=(player.damage||0)*(c.passive.burstDamageRatio||2),targets=[];
  for(const t of enemies){if(t.hp>0&&!t.inactive&&dist(origin,t)<=radius+(t.r||0))targets.push(t);}
  if(blackHole&&!blackHole.inactive&&blackHole.hp>0&&dist(origin,blackHole)<=radius+(blackHole.r||0))targets.push(blackHole);
  for(const t of targets){applyDamage(t,damage,c.color,false,'COMPANION ECHO · HARMONIC BURST');burst(t.x,t.y,c.color,7);}
  companionCombatState.signatureTimer=c.signature.duration||4;
  sfx('companion_echo_burst');
  skillFx.push({type:'companionEchoBurst',x:origin.x,y:origin.y,life:1.05,max:1.05,radius,color:c.color});
  burst(origin.x,origin.y,'#ffffff',28);
  burst(origin.x,origin.y,c.color,22);
  notify('HARMONIC BURST');
}

function bastionShockwave(c){
  sfx('companion_bastion_wave');
  let hits=0;
  for(const t of enemies){
    if(t.hp<=0||dist(player,t)>c.basicAttack.radius+(t.r||0))continue;
    applyDamage(t,c.basicAttack.damage+player.damage*.08,c.color,false,'COMPANION SEISMIC STRIKE');
    t.stunned=Math.max(t.stunned||0,1);
    if(!(t.isBoss||t.isMiniBoss||t.isFinalBoss||t.role==='boss'||t.role==='miniboss')){
      const dx=t.x-player.x,dy=t.y-player.y,d=Math.hypot(dx,dy)||1,push=c.basicAttack.knockbackStrength*.18;
      t.x=Math.max(t.r||8,Math.min(W-(t.r||8),t.x+dx/d*push));
      t.y=Math.max(t.r||8,Math.min(H-(t.r||8),t.y+dy/d*push));
    }
    hits++;
  }
  skillFx.push({type:'companionBastionWave',x:player.x,y:player.y,life:.42,max:.42,radius:c.basicAttack.radius,color:c.color});
  burst(player.x,player.y,c.color,Math.min(12,4+hits*2));
}
function updateCompanionCombat(dt){
  if(drill||!player||state!=='playing'||!saveData?.companionSystemUnlocked)return;
  const c=activeCompanion();
  if(companionCombatState.companionId==='siren'&&c?.id!=='siren'){
    // Survival can resume with a different companion equipped.
    for(const e of enemies)tickSirenTarget(e,Infinity,getCompanion('siren'));
    if(blackHole)tickSirenTarget(blackHole,Infinity,getCompanion('siren'));
  }
  if(!c){if(companionCombatState.companionId)resetCompanionCombatRuntime();return;}
  if(companionCombatState.companionId!==c.id){
    companionCombatState=createCompanionCombatState();
    companionCombatState.companionId=c.id;
    companionCombatState.attackTimer=c.id==='solace'?0:(c.stats.attackInterval||1.5);
  }
  companionCombatState.signatureCooldown=Math.max(0,(companionCombatState.signatureCooldown||0)-dt);
  companionCombatState.signatureTimer=Math.max(0,(companionCombatState.signatureTimer||0)-dt);
  player.companionBarrierTimer=Math.max(0,(player.companionBarrierTimer||0)-dt);
  if(player.companionBarrierTimer<=0)player.companionBarrierHp=0;
  if(c.id==='solace'){
    // Gentle Light is passive. No Radiant Pulse, energy or Sanctuary ticks.
    if(core?.id==='corvus')return;
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){
      companionCombatState.attackTimer=c.stats.attackInterval;
      const heal=player.maxHp*c.basicAttack.healingMaxHpRatio+c.stats.attack*c.basicAttack.healingAttackRatio,restored=restoreHull(heal);
      recordCombatMetric('companionHealing',restored);
      if(restored>0){
        sfx('companion_solace_heal');
        floatDamage(player.x,player.y-player.r-12,restored,c.color,false,core?.id==='vengeance'&&player.vengeanceBloodConversion?'BLOOD SHIELD':'HEAL');
        burst(player.x,player.y,c.color,8);
        skillFx.push({type:'companionSolaceHeal',x:player.x,y:player.y,life:.55,max:.55,radius:player.r+30,color:c.color});
      }
      energy=Math.min(100,energy+1);
      updateUI();
    }
    if(companionCombatState.signatureTimer>0&&(player.companionSanctuaryHealRemaining||0)>0){
      companionCombatState.signatureHealTick=(companionCombatState.signatureHealTick||0)-dt;
      if(companionCombatState.signatureHealTick<=0){
        companionCombatState.signatureHealTick=.5;
        const amount=Math.min(player.companionSanctuaryHealRemaining,player.maxHp*c.signature.healingMaxHpRatio*.5/c.signature.duration);
        player.companionSanctuaryHealRemaining-=amount;
        const restored=restoreHull(amount);
        recordCombatMetric('companionHealing',restored);
        updateUI();
      }
    }else if(companionCombatState.signatureTimer<=0)player.companionSanctuaryHealRemaining=0;
  }else if(c.id==='siren'){
    updateSiren(dt,c);
  }else if(c.id==='ruin'){
    updateRuinProjectiles(dt,c);
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){
      companionCombatState.attackTimer=c.stats.attackInterval;
      const target=getCompanionTarget(c);
      if(target)fireRuinVolley(c,target);
    }
  }
  else if(c.id==='bastion'){
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;bastionShockwave(c);}
  }
  else if(c.id==='echo'){
    companionCombatState.attackTimer-=dt;
    if(companionCombatState.attackTimer<=0){companionCombatState.attackTimer=c.stats.attackInterval;echoSonicPulse(c);}
  }
}
function drawCompanionCombat(ctx){
  if(!player||state!=='playing'||!saveData?.companionSystemUnlocked)return;
  const c=activeCompanion();
  if(!c)return;
  const clock=performance.now(),position=companionWorldPosition(clock*.001),x=position.x,y=position.y;
  const now=reducedMotion.matches?0:combatVisuals.time,pulse=.5+.5*Math.sin(now*4);
  drawCompanionAura(ctx,combatVisuals,c.id,x,y,player,companionCombatState,skillFx);
  ctx.save();
  ctx.translate(x,y);
  const scale=c.id==='solace' ? 1 : coreMedia.equipment ? .63 : .5;
  ctx.scale(scale,scale);
  ctx.translate(-x,-y);
  // Keep the inventory silhouette visible in orbit. The procedural bodies
  // below are also used when the icon sheet fails to load.
  const size=c.id==='solace'?26:c.id==='siren'?44:38;
  const breath=reducedMotion.matches?1:1+.07*pulse;
  if(c.id==='siren'&&!coreMedia.equipment&&!coreMedia.icons){
    drawSirenFallback(ctx,x,y);
  }else if(coreMedia.equipment||coreMedia.icons){
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    drawIcon(ctx,c.id,x,y,size*breath);
    ctx.restore();
  }else if(c.id==='ruin'){
    // Ruin: a predatory shadow relic, with a jagged crown, orbiting blades, and a glaring core.
    ctx.globalAlpha=.22+pulse*.18;
    ctx.fillStyle='#7e43ff';
    ctx.shadowColor='#b68aff';
    ctx.shadowBlur=30;
    ctx.beginPath();
    ctx.arc(x,y,17+pulse*2,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-now*.8);
    ctx.strokeStyle='#d9c6ff';
    ctx.lineWidth=1.5;
    ctx.globalAlpha=.9;
    ctx.beginPath();
    ctx.arc(0,0,15,Math.PI*.12,Math.PI*1.02);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0,0,15,Math.PI*1.18,Math.PI*1.9);
    ctx.stroke();
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle=i%2?'#8e62f5':'#ff526d';
      ctx.strokeStyle='#eadfff';
      ctx.lineWidth=.8;
      ctx.beginPath();
      ctx.moveTo(0,-19);
      ctx.lineTo(3.2,-8);
      ctx.lineTo(0,-5);
      ctx.lineTo(-3.2,-8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle='#170d2b';
    ctx.strokeStyle='#a884ff';
    ctx.lineWidth=1.8;
    ctx.beginPath();
    ctx.moveTo(x,y-10);
    ctx.lineTo(x+9,y-4);
    ctx.lineTo(x+7,y+7);
    ctx.lineTo(x,y+11);
    ctx.lineTo(x-7,y+7);
    ctx.lineTo(x-9,y-4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(now*1.7);
    ctx.fillStyle='#ff526d';
    ctx.shadowColor='#ff315f';
    ctx.shadowBlur=14;
    ctx.beginPath();
    ctx.moveTo(0,-6);
    ctx.lineTo(4,0);
    ctx.lineTo(0,6);
    ctx.lineTo(-4,0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }else if(c.id==='bastion'){
    // Bastion: a compact armored fortress with three massive floating plates and a seismic core.
    ctx.globalAlpha=.2+pulse*.12;
    ctx.fillStyle='#f0ad58';
    ctx.shadowColor='#ffb84d';
    ctx.shadowBlur=28;
    ctx.beginPath();
    ctx.arc(x,y,19+pulse*2,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(now*.45);
    ctx.strokeStyle='#ffe2a8';
    ctx.lineWidth=1.4;
    ctx.globalAlpha=.9;
    ctx.beginPath();
    ctx.moveTo(0,-19);
    ctx.lineTo(16,-9);
    ctx.lineTo(16,9);
    ctx.lineTo(0,19);
    ctx.lineTo(-16,9);
    ctx.lineTo(-16,-9);
    ctx.closePath();
    ctx.stroke();
    for(let i=0;i<3;i++){
      const a=now*.65+i*Math.PI*2/3;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0,-14);
      ctx.rotate(-a*.7);
      ctx.fillStyle='#8e6030';
      ctx.strokeStyle='#ffe0a0';
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.moveTo(0,-8);
      ctx.lineTo(6,-4);
      ctx.lineTo(5,4);
      ctx.lineTo(0,7);
      ctx.lineTo(-5,4);
      ctx.lineTo(-6,-4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle='#ffd58a';
      ctx.lineWidth=.8;
      ctx.beginPath();
      ctx.moveTo(0,-4);
      ctx.lineTo(0,3);
      ctx.moveTo(-2,0);
      ctx.lineTo(2,0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle='#422b19';
    ctx.strokeStyle='#fff0cb';
    ctx.lineWidth=1.4;
    ctx.beginPath();
    ctx.moveTo(x,y-8);
    ctx.lineTo(x+8,y);
    ctx.lineTo(x,y+8);
    ctx.lineTo(x-8,y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#ffd58a';
    ctx.shadowColor='#ffbd59';
    ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.arc(x,y,2.7+pulse,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
  }else if(c.id==='solace'){
    ctx.globalAlpha=.22+pulse*.16;
    ctx.fillStyle=c.color;
    ctx.shadowColor=c.color;
    ctx.shadowBlur=24;
    ctx.beginPath();
    ctx.arc(x,y,15.5,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    for(let i=0;i<3;i++){
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(now*(i%2?-.7:.55)+i*Math.PI/3);
      ctx.strokeStyle=i===1?'#fff':c.color;
      ctx.globalAlpha=.55+pulse*.25;
      ctx.lineWidth=1.1;
      ctx.beginPath();
      ctx.ellipse(0,0,8+i*2.2,3.5+i*.65,0,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    const blink=.18+.82*Math.pow(Math.max(0,Math.sin(now*5.2)),3),starR=5+blink*3.5,ray=9+blink*6;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.PI/4);
    ctx.globalAlpha=.55+blink*.45;
    ctx.fillStyle='#fff';
    ctx.shadowColor='#fff4c7';
    ctx.shadowBlur=8+blink*18;
    ctx.beginPath();
    ctx.moveTo(0,-ray);
    ctx.quadraticCurveTo(starR*.38,-starR*.38,ray,0);
    ctx.quadraticCurveTo(starR*.38,starR*.38,0,ray);
    ctx.quadraticCurveTo(-starR*.38,starR*.38,-ray,0);
    ctx.quadraticCurveTo(-starR*.38,-starR*.38,0,-ray);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }else if(c.id==='echo'){
    ctx.globalAlpha=.20+pulse*.18;
    ctx.fillStyle=c.color;
    ctx.shadowColor=c.color;
    ctx.shadowBlur=27;
    ctx.beginPath();
    ctx.arc(x,y,15+pulse*2,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(now*.9);
    ctx.strokeStyle='#ffe5f4';
    ctx.lineWidth=1.5;
    ctx.globalAlpha=.95;
    ctx.beginPath();
    ctx.ellipse(0,0,18,8,0,0,Math.PI*2);
    ctx.stroke();
    ctx.rotate(Math.PI/2);
    ctx.beginPath();
    ctx.ellipse(0,0,18,8,0,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
    for(let i=0;i<4;i++){
      const a=now*.55+i*Math.PI/2;
      ctx.save();
      ctx.translate(x+Math.cos(a)*12,y+Math.sin(a)*12);
      ctx.rotate(a);
      ctx.strokeStyle='#ffffff';
      ctx.fillStyle=c.color;
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(0,0,3.2,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle='#451837';
    ctx.strokeStyle='#ffe5f4';
    ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.arc(x,y,7,0,Math.PI*2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#ffffff';
    ctx.beginPath();
    ctx.arc(x,y,2.5,0,Math.PI*2);
    ctx.fill();
  }else{
    ctx.globalAlpha=.22+pulse*.16;
    ctx.fillStyle=c.color;
    ctx.shadowColor=c.color;
    ctx.shadowBlur=24;
    ctx.beginPath();
    ctx.arc(x,y,13.5,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
    for(let i=0;i<3;i++){
      const a=now*.8+i*Math.PI*2/3;
      ctx.save();
      ctx.translate(x+Math.cos(a)*8,y+Math.sin(a)*8);
      ctx.rotate(a);
      ctx.fillStyle=c.color;
      ctx.strokeStyle='#ffe7bf';
      ctx.lineWidth=.7;
      ctx.beginPath();
      ctx.moveTo(0,-5);
      ctx.lineTo(3,0);
      ctx.lineTo(0,3.5);
      ctx.lineTo(-3,0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
  // Draw in arena coordinates after restoring the companion portrait scale.
  drawCompanionEffects(ctx,companionSprites,c.id,player,companionCombatState,skillFx,
  enemies,blackHole,clock,reducedMotion.matches);
}
