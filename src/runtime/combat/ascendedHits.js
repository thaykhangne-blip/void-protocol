// All area hits use the normal damage pipeline and a distinct tag. Only
// primary attacks can feed their own reactions, never the splash they cause.
function liveTargets(center,radius,visit){
  const inside=t=>t&&t.hp>0&&!t.inactive&&!(t.delusion>0)&&dist(t,center)<=radius+(t.r||0);
  for(const t of enemies)if(inside(t))visit(t);
  if(inside(blackHole))visit(blackHole);
}

function field(type,origin,life,radius,extra={}){
  const fx={type,ascended:type!=='natureVine'&&type!=='lightLance',x:origin.x,y:origin.y,max:life,life,radius,color:core.color,tick:0,...extra};
  skillFx.push(fx);
  return fx;
}

function areaStrike(center,radius,power,tag,color=core.color,splash=power){
  liveTargets(center,radius,t=>applyDamage(t,player.damage*(t===center?power:splash),color,false,tag));
  field('ascensionWave',center,.3,radius,{color});
  burst(center.x,center.y,color,5);
}

function ignite(t,dps=8){
  t.burn=Math.max(2.4,t.burn||0);
  t.burnDps=Math.max(t.burnDps||0,dps*(player.burnMult||1));
}

function heatHit(t,heat,detonate=false,cast=false){
  if(!(player.ascension>=5||cast)||t.inactive)return;
  const total=(t.heat||0)+heat;
  if(total<5&&!detonate){t.heat=total;return;}
  t.heat=0;
  const power=.92+(detonate?total*.22:0)+(player.voidWeaponPassive==='cinder-oath'?.3:0);
  // Keep the full primary hit while limiting chain damage in a tight pack.
  areaStrike(t,72,power,'ERUPTION','#ff9845',power*.4);
  if(player.path==='Supernova'){
    if(t.hp>0)applyDamage(t,player.damage*1.2,'#ffe299',false,'SUPERNOVA');
    if(player.ascension>=15&&!(t.reignite>0))t.reignite=1;
  }else if(player.path==='Wildfire'&&player.ascension>=15){
    const patches=skillFx.filter(f=>f.type==='emberGround'&&f.life>0);
    const near=patches.find(f=>dist(t,f)<42);
    if(near)near.life=3;
    else{
      if(patches.length>=8)patches[0].life=0;
      field('emberGround',t,3,65);
    }
  }
}

function fractureHit(t,amount,force=false,cast=false){
  if(!(player.ascension>=5||cast))return;
  const execution=player.path==='Executioner';
  const stacks=(t.fracture||0)+amount;
  if(!force&&stacks<(execution&&player.ascension>=15?3:5)){t.fracture=stacks;return;}
  t.fracture=0;
  if(t.hp>0)applyDamage(t,player.damage*(.45+.16*stacks)*(execution?2:1),'#baf6ff',false,'FRACTURE');
  field('ascensionWave',t,.3,64);
  if(player.path==='Blizzard')liveTargets(t,120,e=>{
    if(e===t)return;
    e.slow=Math.max(2,e.slow||0);
    applyDamage(e,player.damage*.85,'#baf6ff',false,'FRACTURE SPLASH');
    if(player.ascension>=15){
      e.frostStacks=(e.frostStacks||0)+2;
      if(e.frostStacks>=5){e.frostStacks=0;e.frozen=Math.max(e.frozen||0,1.5);}
    }
  });
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.atan2(t.y-player.y,t.x-player.x);
    bullets.push({type:'ice',x:t.x,y:t.y,damage:player.damage*.42,color:'#baf6ff',r:3,life:.5,
      vx:Math.cos(a)*410,vy:Math.sin(a)*410,rangeLeft:195,pierce:2,hitEnemies:[t],iceShard:true});
  }
  if(player.voidWeaponPassive==='stillpoint'){
    const aim=getPriorityTarget(t,340,[t])||(t.hp>0?t:null);
    if(aim)field('iceSpear',t,.65,12,{y:t.y-32,target:aim});
  }
}

const reactionPairs=[
  ['FIRE','FROST','THERMAL SHOCK','#ff976b'],
  ['FROST','LIGHTNING','SUPERCONDUCT','#8cdcff'],
  ['FIRE','NATURE','WILDFIRE','#ff843a'],
  ['LIGHTNING','NATURE','OVERGROWTH','#92ff9a']
];
function prismReaction(t,element,cast=false){
  if(t.hp<=0)return;
  const marks=t.elementalEffects;
  if(player.voidWeaponPassive==='prism-paradox'&&!(player.paradoxTimer>0)){
    const missing=ELEMENTAL_CORE_ELEMENTS.find(s=>!(marks[s.name]>0));
    if(missing){
      addElementalEffect(t,missing.name);
      player.paradoxTimer=weaponInterval(3);
      burst(t.x,t.y,missing.color,5);
    }
  }
  if(!(player.ascension>=5||cast))return;
  const cooldown=player.path==='Harmony'?.5:1;
  if(!(t.cataclysmCd>0)&&ELEMENTAL_CORE_ELEMENTS.every(s=>marks[s.name]>0)){
    t.cataclysmCd=4*cooldown;
    areaStrike(t,112,2.4,'CATACLYSM','#ff98fa',2.85);
    return;
  }
  if(t.reactionCd>0)return;
  const pair=reactionPairs.find(([a,b])=>(element===a||element===b)&&marks[a]>0&&marks[b]>0);
  if(!pair)return;
  t.reactionCd=1.2*cooldown;
  const [,,tag,color]=pair;
  if(tag==='THERMAL SHOCK')areaStrike(t,80,1.1,tag,color);
  if(tag==='SUPERCONDUCT'){
    t.exposed=3;
    applyDamage(t,player.damage*.6,color,false,tag);
  }
  if(tag==='WILDFIRE'){
    liveTargets(t,115,ignite);
    areaStrike(t,115,.55,tag,color);
  }
  if(tag==='OVERGROWTH'){
    liveTargets(t,90,e=>{if(e!==blackHole&&!e.isMiniBoss)e.rooted=Math.max(1.5,e.rooted||0);});
    areaStrike(t,90,.85,tag,color);
  }
  if(player.ascension<15)return;
  const harmony=player.path==='Harmony',hit=[t];
  if(!harmony&&t.hp>0)applyDamage(t,player.damage*.65,color,false,'REACTION ECHO');
  for(let i=0;i<(harmony?2:1);i++){
    const other=getPriorityTarget(t,165,hit);
    if(!other)break;
    hit.push(other);
    addLightningArc(t,other,'chain');
    addElementalEffect(other,element);
    applyDamage(other,player.damage*.65,color,false,'REACTION ECHO');
  }
}

function addDebt(amount){
  if(player.ascension>=5)player.debt=Math.min(100,(player.debt||0)+amount);
}

function gainMass(count=1){
  player.mass=Math.min(6,(player.mass||0)+count);
}

function ascendedHit(t,tag,shot){
  if(!(player.ascension>=5))return;
  switch(core.id){
    case 'ember':
      if(tag==='FIRE RING'||tag==='INFERNAL BARRAGE')heatHit(t,2);
      else if(tag==='SOLAR'||tag==='FLARE')heatHit(t,1,true);
      else if(shot&&!tag)heatHit(t,1);
      break;
    case 'frost':
      if(shot&&!shot.iceShard&&!tag&&(t.frozen>0||t.slow>0||t===blackHole||t.isBoss||t.isMiniBoss||t.isFinalBoss))
        fractureHit(t,shot.frostEmpowered?2:1);
      break;
    case 'vengeance':
      if(tag==='BLEED'){
        addDebt(player.path==='Bloodlust'&&player.hp<player.maxHp*.5?4:2);
        if(player.path==='Bloodguard'&&player.ascension>=15)grantVengeanceShield(player.maxHp*.008);
      }
      break;
    case 'nova':
      if(t.aetherRendStacks===10&&!(t.ruptureCd>0)&&/BEAM|GRAVITY|STASIS/.test(tag)){
        t.ruptureCd=2;
        if(player.path==='Devourer')gainMass();
        // The rupture is strongest on its owner. Overlapping wells must
        // not multiply full-strength ruptures by the size of the crowd.
        const power=t===blackHole||t.isBoss||t.isMiniBoss?1.68:.84;
        areaStrike(t,60,power,'INSTABILITY','#fff3ab',.12);
      }
      break;
    case 'flash':
      if(tag==='LIGHTNING')spendFlashCharge();
      break;
  }
}
