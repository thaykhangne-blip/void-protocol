let combatStatsDirty = true;
function recordCombatMetric(key,amount){
  if(!Object.prototype.hasOwnProperty.call(roomCombatStats,key)||!Number.isFinite(amount)||amount<=0)return;
  roomCombatStats[key]+=amount;
  combatStatsDirty=true;
}

const CORE_TARGET_RANGE=440,RICOCHET_LINK_RANGE=160;
const ELEMENTAL_CORE_ELEMENTS=[{name:'FIRE',color:'#ff4358'},{name:'FROST',color:'#52dcff'},{name:'LIGHTNING',color:'#ffe66d'},{name:'NATURE',color:'#65ed83'}];

function withinCoreRange(a,b,range=CORE_TARGET_RANGE){return !!(a&&b)&&dist(a,b)<=range;}

function addLightningArc(a,b,kind,hop=0){
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
  const steps=Math.max(4,Math.min(8,Math.round(len/24))),pts=[{x:a.x,y:a.y}];
  for(let i=1;i<steps;i++){
    const t=i/steps,offset=(Math.random()-.5)*Math.min(34,len*.18);
    pts.push({x:a.x+dx*t+px*offset,y:a.y+dy*t+py*offset});
  }
  pts.push({x:b.x,y:b.y});
  // Damage is immediate. Only the light traveling down the chain is staggered.
  if(kind==='charged'){
    const delay=hop*.026,life=(hop ? .26 : .38)+delay;
    lightningArcs.push({pts,kind,delay,life,maxLife:life});
    return;
  }
  const life=kind==='thunder' ? .36 : kind==='shock' ? .32 : kind==='chain' ? .26 : .19;
  lightningArcs.push({pts,kind,life,maxLife:life});
}

function triggerChainAttack(source,damage){
  let from=source;
  const hit=new Set([source]);
  const isFlash=core?.id==='flash';
  const criticalCascade=isFlash&&!!source?.lastHitWasCrit;
  const inRange=d=>isFlash?d<=200:d<RICOCHET_LINK_RANGE;
  const chainCount=isFlash?Math.min(5,Math.max(3,3+(player?.flashChainBonus||0)+(criticalCascade?(player?.flashCritChainTargets||0):0))):(player?.chainLightning||0);
  for(let i=0;i<chainCount;i++){
    const candidates=enemies.filter(o=>o.hp>0&&!(o.delusion>0)&&!hit.has(o)&&withinCoreRange(player,o)&&inRange(dist(o,from)));
    if(isFlash&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&!hit.has(blackHole)&&withinCoreRange(player,blackHole)&&inRange(dist(blackHole,from)))candidates.push(blackHole);
    const next=candidates.sort((a,b)=>dist(a,from)-dist(b,from))[0];
    if(!next)break;
    addLightningArc(from,next);
    if(isFlash)next.flashUltVulnerabilityUntil=performance.now()+6000;
    applyDamage(next,damage*(isFlash?0.72:0.55)*(isFlash?(player?.flashChainPower||1)*(criticalCascade?1+(player?.flashCritChainBonus||0):1):1),'#ffe875',true,'CHAIN');
    burst(next.x,next.y,'#ffe875',7);
    hit.add(next);
    from=next;
  }
}



function getPriorityTarget(origin,maxRange=Infinity,excluded=[]){
  const marked=enemies.find(e=>e.huntMark&&e.hp>0&&!e.inactive&&!(e.delusion>0)&&!excluded.includes(e)&&dist(origin,e)<=maxRange);
  if(marked)return marked;
  if(blackHole&&blackHole.hp>0&&!blackHole.inactive&&!excluded.includes(blackHole)&&dist(origin,blackHole)<=maxRange)return blackHole;
  let objective=null,objectiveDistance=Infinity,target=null,best=maxRange;
  for(const e of enemies){
    if(!e||e.hp<=0||e.inactive||e.delusion>0||excluded.includes(e))continue;
    const d=dist(origin,e);
    if(d>maxRange)continue;
    if(e.isMiniBoss||e.isFinalBoss||e.isBoss||e.role==='miniboss'||e.role==='boss'){if(d<objectiveDistance){objectiveDistance=d;objective=e;}}else if(d<=best){best=d;target=e;}
  }
  return objective||target;
}

function nearestTarget(maxRange=Infinity){return getPriorityTarget(player,maxRange)}

function getPrimaryAttackTarget(aim=null){
  return selectPrimaryAttackTarget({player,core,coreTargetRange:CORE_TARGET_RANGE,nearestTarget,aim,enemies,blackHole});
}

function drawPrimaryTargetIndicator(target){
  if(!target)return;
  const now=reducedMotion.matches?0:performance.now();
  const manual=saveData.attackMode==='lmb',prism=core?.id==='elemental';
  const pulse=.5+.5*Math.sin(now*.006),radius=(target.r||10)+14+pulse*1.2;
  const accent=core?.color||'#72f6ff';
  ctx.save();
  ctx.translate(target.x,target.y);
  ctx.globalAlpha=.95;
  // Give the four arcs one shadow pass unless each needs a distinct hue.
  ctx.beginPath();
  for(let i=0;i<4;i++){
    const start=i*Math.PI/2+.32;
    ctx.moveTo(radius*Math.cos(start),radius*Math.sin(start));
    ctx.arc(0,0,radius,start,(i+1)*Math.PI/2-.32);
    if(!prism&&i<3)continue;
    const color=prism?rainbowCoreColor(i*90+now*.04):accent;
    if(manual){
      // Keep the selected target legible through bright beams and boss warnings.
      ctx.lineWidth=5;
      ctx.shadowBlur=0;
      ctx.strokeStyle='#05091b';
      ctx.stroke();
    }
    ctx.lineWidth=manual?2.5:prism?2.2:1.8;
    ctx.shadowBlur=10+pulse*5+(prism?5:0);
    ctx.strokeStyle=color;
    ctx.shadowColor=color;
    ctx.stroke();
    if(prism)ctx.beginPath();
  }
  ctx.shadowBlur=0;
  ctx.globalAlpha=.95;
  for(let i=0;i<4;i++){
    if(manual){
      ctx.rotate(Math.PI/2);
      ctx.beginPath();
      ctx.moveTo(radius-5,0);
      ctx.lineTo(radius+3,-4);
      ctx.lineTo(radius+3,4);
      ctx.closePath();
      ctx.lineWidth=2;
      ctx.strokeStyle='#05091b';
      ctx.stroke();
      ctx.fillStyle='#ffffff';
      ctx.fill();
    }else{
      const a=i*Math.PI/2+Math.PI/4+now*.00012,x=Math.cos(a),y=Math.sin(a);
      ctx.strokeStyle=prism?rainbowCoreColor(i*90+45+now*.04):'#ffffff';
      ctx.lineWidth=prism?2:1.2;
      ctx.beginPath();
      ctx.moveTo(x*(radius+2),y*(radius+2));
      ctx.lineTo(x*(radius+(prism?7:6)),y*(radius+(prism?7:6)));
      ctx.stroke();
    }
  }
  ctx.fillStyle=prism?rainbowCoreColor(180+now*.04):accent;
  ctx.beginPath();
  ctx.arc(0,0,prism?2.2:1.8,0,Math.PI*2);
  ctx.fill();
  if(core?.id==='corvus'){
    // The next swing is readable even when movement carries the target
    // across the edge between attacks. All three pips mark the stronger third hit.
    const next=player.swingCount%3+1;
    const edge=dist(player,target)>=scytheEdge();
    for(let i=0;i<3;i++){
      const x=(i-1)*9,y=Math.round(radius)+(i===1?9:7);
      ctx.beginPath();
      ctx.moveTo(x,y-4);ctx.lineTo(x+3.5,y);ctx.lineTo(x,y+4);ctx.lineTo(x-3.5,y);
      ctx.closePath();
      ctx.lineWidth=3;ctx.strokeStyle='#0d071b';ctx.stroke();
      ctx.fillStyle=i>=next?'#634277':edge?'#f2e5ff':accent;
      ctx.fill();
    }
  }
  ctx.restore();
}

function droneHull(type){
  return (type==='support'?42:34)+(player.natureSeedling?6:0);
}

function blackSunActive(){
  return core?.id==='nova'&&skillFx.some(fx=>fx.type==='aetherBlackSun'&&fx.life>0);
}
