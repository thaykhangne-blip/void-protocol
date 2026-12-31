// Bound transient visual work and compact live-effect arrays without per-frame filter allocations.
const MAX_PARTICLES=900;

function pushParticle(p){if(particles.length<MAX_PARTICLES)particles.push(p);}

function compactEffectsByLife(list){
  let write=0;
  for(let read=0;read<list.length;read++){const item=list[read];if(item.life>0)list[write++]=item;}
  list.length=write;
  return list;
}

function burst(x,y,color,n=8){
  for(let i=0;i<n;i++){
    let a=rand(0,Math.PI*2),v=rand(25,170);
    pushParticle({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.2,.65),max:.65,color,size:Math.random()<.7?2:3})
  }
}

function supernovaBurst(x,y,r,color='#aabaff',boss=false){
  const palette=boss?['#ffffff','#aabaff','#bd92ff','#72f6ff','#ff79b8','#ffcf8a']:[color,'#ffffff','#72f6ff','#bd92ff'];
  const count=boss?150:88;
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2,heavy=Math.random()<.22,speed=heavy?rand(190,420):rand(65,270),life=heavy?rand(.65,1.35):rand(.35,.95),c=palette[Math.floor(Math.random()*palette.length)],start=rand(0,Math.max(4,r*.72));
    pushParticle({x:x+Math.cos(a)*start,y:y+Math.sin(a)*start,vx:Math.cos(a)*speed+rand(-24,24),vy:Math.sin(a)*speed+rand(-24,24),life,max:life,color:c,size:heavy?rand(2.5,5.5):rand(1,3.4),drag:.94});
  }
  for(let i=0;i<(boss?3:2);i++)ultFx.push({type:'shockwave',x,y,r:Math.max(8,r*.25),maxR:r*(boss?5.5:4),life:.75+i*.16,max:.75+i*.16,color:palette[i%palette.length]});
  burst(x,y,'#ffffff',boss?35:20);
}

// Coalesce rapid ticks from the same source on the same target. Keep
// critical hits, shield absorption and pilot damage in separate lanes.
function floatDamage(x,y,amount,color,crit=false,tag='',target=null){
  if(!(amount>0))return;
  const shield=tag==='SHIELD',prefix=crit?'CRIT ':tag==='-'?'−':'';
  if(target&&!crit){
    for(let i=damageTexts.length-1;i>=0;i--){
      const d=damageTexts[i];
      if(d.target!==target||d.crit||d.tag!==tag||d.max-d.life>.15)continue;
      d.amount+=amount;
      d.text=prefix+Math.max(1,Math.round(d.amount));
      return;
    }
  }
  const max=crit ? .94 : .72;
  if(damageTexts.length>=64)damageTexts.shift();
  const labelX=x+(shield?-13:crit?9:0)+rand(-3,3);
  const labelY=y-(crit?22:shield?16:7);
  damageTexts.push({
    x:labelX,
    y:damageLabelLane(labelX,labelY,crit),
    vx:shield?-14:crit?11:rand(-6,6),
    vy:crit?-47:-30,
    life:max,
    max,
    amount,
    tag,
    target,
    text:prefix+Math.max(1,Math.round(amount)),
    color,
    crit
  });
}

// Pick a clear row once at spawn, so labels never jump as neighbors fade.
// Four nearby rows bound displacement even in a packed Survival wave.
function damageLabelLane(x,y,crit){
  let occupied=0;
  for(const other of damageTexts){
    if(other.life<.12||Math.abs(other.x-x)>(crit||other.crit?64:32))continue;
    const dy=y-other.y;
    if(dy < -20||dy > 86)continue;
    const separation=crit||other.crit?20:15;
    for(let i=0;i<4;i++){
      if(Math.abs(dy-i*22)<separation)occupied|=1<<i;
    }
    if(occupied===15)break;
  }
  for(let i=0;i<4;i++)if(!(occupied&(1<<i))&&y-i*22>=10)return y-i*22;
  return y;
}

function rainbowCoreColor(offset=0){
  const h=((performance.now()*.12+offset)%360+360)%360/60,c=.7,x=c*(1-Math.abs(h%2-1)),m=.3;
  let rgb=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x];
  return '#'+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');
}

function coreTrail(){
  if(!player||!core||(core.id==='corvus'&&dash>0))return;
  if(core.id==='corvus'&&state==='playing'&&!combatVisuals.reduced&&combatVisuals.speed>.08&&Math.random()<.22){
    corvusField('corvusTrail',player,.47,28,{angle:rand(-1,1),ascended:false});
  }
  const color=core.id==='elemental'?rainbowCoreColor(rand(0,100)):(core.color||'#72f6ff');
  pushParticle({x:player.x+rand(-3,3),y:player.y+rand(-3,3),vx:rand(-12,12),vy:rand(-12,12),life:core.id==='nova'?.32:core.id==='remielle'?.26:.22,max:core.id==='nova'?.32:core.id==='remielle'?.26:.22,color,size:core.id==='ember'?3:2});
}

function updateDamageTexts(dt){
  for(const d of damageTexts){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy-=7*dt;d.life-=dt;}
  compactEffectsByLife(damageTexts);
}
