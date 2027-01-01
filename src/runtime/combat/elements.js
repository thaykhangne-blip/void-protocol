const triggerRicochetChain=createRicochetSystem({getPlayer:()=>player,getCore:()=>core,getEnemies:()=>enemies,getSkillFx:()=>skillFx,dist,applyDamage,addLightningArc,burst});

function launchElementalVerdantSalvo(target,damage){
  const missileCount=3+Math.min(2,player?.elementalMissileBonus||0);
  for(let i=0;i<missileCount;i++){
    skillMissiles.push({
      x:player.x+rand(-7,7),
      y:player.y+rand(-7,7),
      vx:target?rand(-45,45):0,
      vy:target?rand(-45,45):0,
      speed:360+(player.skillLevel||0)*16,
      damage:damage*.52*(player?.elementalMissilePower||1)*(player?.elementalDamageMult||1)*1.12,
      critChance:.40,
      life:4.5,
      targetId:target&&target!==blackHole?(target.id??null):null,
      targetRef:target&&target!==blackHole?target:null,
      targetCore:target===blackHole,
      color:'#70e58a',
      r:5,
      elementalMissile:true
    });
  }
  burst(player.x,player.y,'#70e58a',8+missileCount);
}
const ELEMENTAL_EFFECT_MARKS={FIRE:{icon:'🔥',color:'#ff7a50'},FROST:{icon:'❄',color:'#7be8ff'},LIGHTNING:{icon:'ϟ',color:'#ffe875'},AETHER:{icon:'✦',color:'#fff0a6'},NATURE:{icon:'❧',color:'#70e58a'}};
const ELEMENTAL_EFFECT_DURATION=8;

function addElementalEffect(target,elementName){
  if(!target||!ELEMENTAL_EFFECT_MARKS[elementName])return;
  if(!target.elementalEffects||Array.isArray(target.elementalEffects))target.elementalEffects={};
  // Refresh only this element's timer; all other elemental marks keep their own expiry.
  target.elementalEffects[elementName]=ELEMENTAL_EFFECT_DURATION+.8*(player.spectralFocus||0);
}

function updateElementalEffects(target,dt){
  if(!target?.elementalEffects||Array.isArray(target.elementalEffects))return;
  for(const [name,remaining] of Object.entries(target.elementalEffects)){
    const next=remaining-dt;
    if(next<=0)delete target.elementalEffects[name];
    else target.elementalEffects[name]=next;
  }
}

function drawElementalEffectIcons(target){
  const effects=Object.keys(target?.elementalEffects||{}).filter(name=>ELEMENTAL_EFFECT_MARKS[name]&&(target.elementalEffects[name]||0)>0);
  if(!effects.length)return;
  const gap=12,total=(effects.length-1)*gap,x0=target.x-total/2,y=target.y-(target.r||10)-27;
  ctx.save();
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='bold 11px monospace';
  effects.forEach((name,i)=>{
    const mark=ELEMENTAL_EFFECT_MARKS[name],x=x0+i*gap;
    ctx.fillStyle='rgba(8,12,25,.88)';
    ctx.fillRect(x-6,y-7,12,13);
    ctx.strokeStyle=mark.color;
    ctx.lineWidth=1;
    ctx.strokeRect(x-6,y-7,12,13);
    if(!drawIcon(ctx,name==='AETHER'?'void':name.toLowerCase(),x,y,11)){ctx.fillStyle=mark.color;ctx.fillText(mark.icon,x,y);}
  });
  ctx.restore();
}

function applyElementalStrike(target,elementName,damage,boosted=false,source='ELEMENTAL AUTO ATTACK',projectile=null){
  const spec=ELEMENTAL_CORE_ELEMENTS.find(e=>e.name===elementName);
  if(!target||target.hp<=0||!spec)return;
  const fresh=(player.elementalAftershock||player.prismCrossfade)&&!(target.elementalEffects?.[elementName]>0)
  &&Object.values(target.elementalEffects||{}).some(n=>n>0);
  addElementalEffect(target,elementName);
  const bonus=(player?.elementalDamageMult||1)*(boosted?1.12:1)*(player.path==='Dominance'?1.3:1);
  applyDamage(target,damage*bonus,spec.color,true,source+' · '+spec.name,false,projectile);
  prismReaction(target,elementName);
  if(fresh&&player.prismCrossfade&&!(relicState().refractionCd>0)){
    const other=nearestRelicTarget(target,145);
    if(other){
      relicState().refractionCd=.9;
      addElementalEffect(other,elementName);
      dashEffect('elemental',other,24,false,target);
      applyDamage(other,player.damage*.55,spec.color,false,'CROSSFADE');
    }
  }
  if(fresh&&player.elementalAftershock&&target.hp>0)applyDamage(target,player.damage*.45,spec.color,false,'ELEMENTAL AFTERSHOCK');
  if(player.fourfoldResonance&&!(relicState().fourfoldCd>0)&&ELEMENTAL_CORE_ELEMENTS.every(({name})=>target.elementalEffects?.[name]>0)){
    relicState().fourfoldCd=1.5;
    relicPulse(target,90,.75*player.fourfoldResonance,'#ff71cd','FOURFOLD RESONANCE');
  }
  if(elementName==='FIRE'){
    target.burn=Math.max(target.burn||0,boosted?3.8:2.6);
    target.burnStacks=boosted?2:Math.max(1,target.burnStacks||1);
    target.burnDps=Math.max(target.burnDps||0,(boosted?Math.max(9,(player?.damage||10)*.72):9)*(player?.burnMult||1)*(player?.elementalBurnPower||1));
    target.burnFx=0;
    target.burnTick=0;
    target.burnPending=0;
  }else if(elementName==='FROST'){
    if(boosted){
      const alreadyFrozen=(target.frozen||0)>0;
      target.frostStacks=0;
      target.frozen=Math.max(target.frozen||0,2.5);
      target.slow=Math.max(target.slow||0,2.5);
      target.iced=true;
      if(!alreadyFrozen&&enemies.includes(target))notify('CONVERGENCE · INSTANT FREEZE');
      skillFx.push({type:'frostPulse',x:target.x,y:target.y,life:.32,max:.32,radius:(target.r||10)+18,color:'#52dcff'});
    }else{
      target.frostStacks=(target.frostStacks||0)+1+(player?.elementalFrostBonus||0);
      target.slow=Math.max(target.slow||0,1.5);
      target.iced=true;
      if(target.frostStacks>=Math.max(2,5-(player?.elementalFrostBonus||0))){
        target.frostStacks=0;
        target.frozen=Math.max(target.frozen||0,1.25);
        target.slow=Math.max(target.slow||0,1.25);
        if(enemies.includes(target))notify('PRISM FROST · TARGET FROZEN');
      }
    }
  }else if(elementName==='LIGHTNING'&&enemies.includes(target)){
    const chainLimit=(boosted?4:2)+(player?.elementalChainBonus||0);
    const links=enemies.filter(e=>e!==target&&e.hp>0&&withinCoreRange(target,e)&&dist(target,e)<=RICOCHET_LINK_RANGE).sort((a,b)=>dist(target,a)-dist(target,b)).slice(0,chainLimit);
    for(const next of links){
      addLightningArc(target,next);
      addElementalEffect(next,'LIGHTNING');
      applyDamage(next,damage*(boosted?.60:.32)*(player?.elementalChainPower||1)*(boosted?1.12:1),spec.color,true,boosted?'CONVERGENCE LIGHTNING CHAIN':'ELEMENTAL LIGHTNING CHAIN');
      burst(next.x,next.y,spec.color,boosted?7:4);
    }
  }else if(elementName==='NATURE'){
    if(boosted&&source==='ELEMENTAL Q')launchElementalVerdantSalvo(target,damage);
    target.vineBound=Math.max(target.vineBound||0,boosted?3.5:1.4);
    target.rooted=Math.max(target.rooted||0,boosted?3.5:1.4);
    if(boosted){
      skillFx.push({type:'natureVine',x:player.x,y:player.y,tx:target.x,ty:target.y,life:.24,max:.24,radius:(target.r||10)+8,color:'#65ed83'});
      skillFx.push({type:'vineImpact',x:target.x,y:target.y,life:.30,max:.30,radius:(target.r||10)+13,color:'#65ed83'});
    }
  }
  burst(target.x,target.y,spec.color,boosted?7:4);
}

function applyElementalAutoSplash(primary,elementName,damage){
  const spec=ELEMENTAL_CORE_ELEMENTS.find(e=>e.name===elementName);
  if(!primary||!spec)return;
  const radius=64,splashDamage=damage*.45;
  let hits=0;
  for(const e of enemies){
    if(e===primary||e.hp<=0||dist(primary,e)>radius)continue;
    addElementalEffect(e,elementName);
    applyDamage(e,splashDamage,spec.color,true,'ELEMENTAL SPLASH · '+spec.name);
    burst(e.x,e.y,spec.color,3);
    hits++;
  }
  if(blackHole&&blackHole!==primary&&!blackHole.inactive&&blackHole.hp>0&&dist(primary,blackHole)<=radius){
    addElementalEffect(blackHole,elementName);
    applyDamage(blackHole,splashDamage,spec.color,true,'ELEMENTAL SPLASH · '+spec.name);
    burst(blackHole.x,blackHole.y,spec.color,3);
    hits++;
  }
  burst(primary.x,primary.y,spec.color,5);
  if(hits)skillFx.push({type:'elementalSplash',x:primary.x,y:primary.y,life:.22,max:.22,radius,color:spec.color});
}
