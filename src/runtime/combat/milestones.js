// Resolve once per paid cast. Recasts only advance an existing field.
// Count the current build here so an exchange or restored run takes effect
// without keeping a second set of permanent unlock flags.
function castExclusive(key){
  if(drill)return;
  const form=dashForms[core.id];
  const tier=form.tiers.find(t=>t.key===key);
  const count=equippedExclusives().size;
  if(count<tier.at)return;
  const enhanced=count>=tier.enhance;
  if(core.id==='corvus'){dashEffect(core.id,player,enhanced?70:48,enhanced);return;}
  const targets=[];
  liveTargets(player,CORE_TARGET_RANGE,t=>targets.push(t));
  targets.sort((a,b)=>dist(a,player)-dist(b,player));
  const nearest=targets[0];
  const hit=(t,power)=>applyDamage(t,player.damage*power,form.color,false,tier.name.toUpperCase());
  const link=t=>dashEffect(core.id,t,24,enhanced,player);
  dashEffect(core.id,player,enhanced?70:48,enhanced);
  if(key==='E'){
    switch(core.id){
      case 'ember':
        for(const t of targets.slice(0,3)){
          link(t);ignite(t);heatHit(t,3,enhanced,true);
        }
        break;
      case 'frost':
        for(const t of targets.slice(0,3)){
          link(t);
          t.frozen=Math.max(t.frozen||0,2);
          if(enhanced)fractureHit(t,3,true,true);
        }
        break;
      case 'flash':
        player.charge=100;
        if(enhanced){
          const node=field('conductor',player,4,20);
          if(nearest){
            // Live Current keeps its immediate hit and primes the next basic.
            spendFlashCharge();
            areaStrike(nearest,82,.95,'DISCHARGE');
            relayBolt(nearest,{nodes:[node]});
          }
          player.charge=100;
        }
        break;
      case 'nature':
        liveTargets(player,185,t=>{t.vineBound=Math.max(t.vineBound||0,2);});
        if(enhanced)for(const d of natureDrones){
          d.attackTimer=0;d.healTimer=0;
        }
        break;
      case 'elemental':
        if(nearest){
          link(nearest);
          const time=e=>nearest.elementalEffects?.[e.name]||0;
          const order=[...ELEMENTAL_CORE_ELEMENTS].sort((a,b)=>time(a)-time(b));
          for(const e of order.slice(0,enhanced?4:2))addElementalEffect(nearest,e.name);
          if(enhanced)prismReaction(nearest,order.at(-1).name,true);
        }
        break;
      case 'vengeance':
        if(enhanced)addDebt(15);
        for(const t of targets.slice(0,4)){
          link(t);applyBladeBleed(t,2);hit(t,1.5);
          if(enhanced&&t.hp>0)hit(t,1.5);
        }
        break;
      case 'remielle':
        for(const t of targets.slice(0,3)){
          link(t);applyLumineBuildup(t,2);
          if(enhanced)castFeathers([t],2);
        }
        break;
      case 'nova':
        for(const t of targets.slice(0,4)){link(t);applyRend(t,4);}
        if(enhanced&&nearest)areaStrike(nearest,55,2.5,'TIDAL SURGE');
        break;
    }
    return;
  }

  switch(core.id){
    case 'ember':
      field('afterburn',player,1,340,{enhanced});
      break;
    case 'frost':
      for(const t of targets.slice(0,6)){
        if(t.hp<=0)continue;
        t.slow=Math.max(t.slow||0,3);
        if(enhanced)t.frozen=Math.max(t.frozen||0,2);
        fractureHit(t,2,enhanced,true);
      }
      break;
    case 'flash':
      field('thunderhead',player,3.2,CORE_TARGET_RANGE,{enhanced,left:enhanced?6:3,tick:.35});
      break;
    case 'nature':
      if(enhanced)for(const d of natureDrones)if(d.hp>0)d.hp=Math.min(d.maxHp,d.hp+d.maxHp*.3);
      for(const side of enhanced?[-1,1]:[1]){
        field('thornTurret',{x:player.x+side*54,y:player.y},6,12,{garden:true});
      }
      break;
    case 'elemental':
      for(const t of targets.slice(0,5)){
        if(t.hp<=0)continue;
        link(t);
        for(const e of ELEMENTAL_CORE_ELEMENTS.slice(0,enhanced?4:2))addElementalEffect(t,e.name);
        // The cast gets one guaranteed reaction even immediately after E.
        if(enhanced)t.cataclysmCd=0;
        else t.reactionCd=0;
        prismReaction(t,'FIRE',true);
      }
      break;
    case 'vengeance':
      field('bloodHost',player,6,64,{count:enhanced?4:2,moon:true});
      if(enhanced)for(const t of targets){
        applyBladeBleed(t,2);
        field('bladeSlash',player,.22,10,{tx:t.x,ty:t.y});
        hit(t,1.6);
      }
      break;
    case 'remielle':
      castFeathers(targets,enhanced?10:5);
      if(enhanced)for(const t of targets.slice(0,5))applyLumineBuildup(t,1);
      break;
    case 'nova':
      for(const t of targets.slice(0,6)){
        applyRend(t,enhanced?10:5);
        if(enhanced)field('eclipse',t,2,24,{target:t});
      }
      break;
  }
}

function castFeathers(targets,count){
  if(!targets.length)return;
  for(let i=0;i<count;i++){
    const t=targets[i%targets.length],a=2*Math.PI*i/count;
    skillMissiles.push({x:player.x,y:player.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,
      speed:450,damage:player.damage*.8,life:2.5,targetId:t.id??null,
      targetRef:t===blackHole?null:t,targetCore:t===blackHole,
      color:'#fff3dd',r:4,lightFeather:true,starfall:true,hitTargets:[]});
  }
}

function stepCastField(f,dt,ends){
  if(f.type==='afterburn'&&ends){
    areaStrike(f,f.radius,1.1,'AFTERBURN');
    let remaining=5;
    if(f.enhanced)liveTargets(f,f.radius,t=>{
      if(remaining>0){remaining--;ignite(t);heatHit(t,2,true,true);}
    });
  }else if(f.type==='eclipse'){
    const t=f.target;
    if(!(t?.hp>0)||t.inactive){f.life=0;return;}
    f.x=t.x;f.y=t.y;
    if(ends)applyDamage(t,player.damage*2.2,core.color,false,'ECLIPSE');
  }else if(f.type==='thunderhead'&&f.left>0&&(f.tick-=dt)<=0){
    f.tick+=.46;
    f.left--;
    const target=getPriorityTarget(player,f.radius);
    if(target){
      addLightningArc({x:target.x,y:target.y-180},target,'thunder');
      areaStrike(target,92,1.65,'THUNDERHEAD',FLASH_BLUE);
      if(f.enhanced&&target!==blackHole)target.stunned=Math.max(target.stunned||0,.6);
    }
  }
}
