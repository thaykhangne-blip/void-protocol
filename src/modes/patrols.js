// Shared by Campaign, Survival and the field guide. Patrols replace ordinary
// spawns, never bosses. Keep the first room / wave familiar for new pilots.
export const specialists=[
 {role:'leech',type:'Wire Leech',color:'#ff607d',hp:.96,speed:1.38,damage:.68,room:2,wave:2},
 {role:'mimic',type:'First Aid Mimic',color:'#66ffd5',hp:1.23,speed:1.15,damage:1.2,room:3,wave:2},
 {role:'collector',type:'XP Collector',color:'#ffbb5a',hp:1.34,speed:1.26,damage:.8,room:4,wave:3},
 {role:'stalker',type:'Phase Stalker',color:'#b892ff',hp:1.22,speed:1.27,damage:1.24,room:6,wave:4},
 {role:'parasite',type:'Husk Parasite',color:'#ccff69',hp:1.08,speed:1.13,damage:.88,room:7,wave:5}
];

export function patrolPool(pool,enemies,step,mode){
 const live=new Set();
 for(const e of enemies)if(e.hp>0)live.add(e.role);
 // One of each on screen. The patrol mix never displaces the local fleet.
 return pool.concat(specialists.filter(s=>step>=s[mode]&&!live.has(s.role)));
}

// Keep just a fresh hull specification, never an entity reference, attached
// effects, old rewards or a second resurrection. The parasite spends its slot.
export function claimHusk(dead,enemies){
 if(dead.reanimated||dead.isMiniBoss||dead.isBoss||dead.guardianMinion||dead.role==='parasite'||dead.isElite)return;
 const host=enemies.find(e=>e.role==='parasite'&&e.hp>0&&!e.husk&&Math.hypot(e.x-dead.x,e.y-dead.y)<190);
 if(!host)return;
 const {role,type,color,r,maxHp,speed,damage,armor,scaledAt}=dead;
 host.husk={role,type,color,r,maxHp,speed,damage,armor,scaledAt};
 host.incubation=1.25;
 host.x=dead.x;host.y=dead.y;
}

export function phaseOut(e){
 if(e?.role!=='stalker'||e.phaseCooldown>0||e.frozen>0||e.stunned>0||e.rooted>0)return false;
 e.phaseCooldown=4.2;
 e.cloak=.78;
 e.inactive=true;
 return true;
}

export function moveSpecialist(e,dt,speed,player,dash,drops,fx){
 const d=Math.hypot(player.x-e.x,player.y-e.y);
 function approach(point,rate=1){
  const x=point.x-e.x,y=point.y-e.y,k=Math.min(1,dt*speed*rate/(Math.hypot(x,y)||1));
  e.x+=x*k;e.y+=y*k;
 }
 switch(e.role){
 case 'leech':
  if(dash>0&&(e.attached||d<60)){
   e.attached=false;e.stunned=1.1;e.sated=2.2;
   fx(e,'DISLODGED');
  }else if(e.attached){
   e.x=player.x;e.y=player.y+player.r+4;
   e.drain-=dt;
   if(e.drain<=0){e.drain+=.5;fx(e,'-4 ENERGY',-4);}
   if((e.latch-=dt)<=0){e.attached=false;e.sated=2.2;}
  }else if(e.sated>0){e.sated-=dt;approach(player,-.52);}
  else if(d<player.r+e.r+4){
   e.attached=true;e.drain=.25;e.latch=3;fx(e,'DASH TO SHAKE');
  }else approach(player);
  break;
 case 'mimic':
  if(e.inactive){
   if(d<64||e.hp<e.maxHp||(e.baitTime-=dt)<=0){
    e.inactive=false;e.pounce=.6;fx(e,'MIMIC');
   }else if(d>175)approach(player,.81);
  }else{
   approach(player,e.pounce>0?1.85:1);
   e.pounce=Math.max(0,(e.pounce||0)-dt);
  }
  break;
 case 'stalker':
  e.phaseCooldown=Math.max(0,(e.phaseCooldown||0)-dt);
  if(e.cloak>0){
   e.cloak=Math.max(0,e.cloak-dt);
   const dx=player.x-e.x,dy=player.y-e.y;
   approach({x:player.x-dy*.9,y:player.y+dx*.9},1.48);
   if(!e.cloak){e.inactive=false;fx(e,'REVEALED');}
  }else approach(player);
  break;
 case 'collector':{
  if(e.flee>0){e.flee-=dt;approach(player,-1.15);break;}
  let loot,near=255;
  if(!e.stolen)for(const o of drops){
   if(!o.value||o.life<=0||o.medkit)continue;
   const distance=Math.hypot(e.x-o.x,e.y-o.y);
   if(distance<near){near=distance;loot=o;}
  }
  if(loot&&near<e.r+10){
   e.stolen=loot.value;e.flee=2.15;
   loot.life=0;loot.value=0;fx(e,'XP STOLEN');
  }else approach(loot||player,loot?1.44:1);
  break;
 }
 case 'parasite':
  if(!e.husk){approach(player);break;}
  if((e.incubation-=dt)<=0){
   const {id,x,y,husk,signalMark,huntMark}=e;
   for(const key of Object.keys(e))delete e[key];
   Object.assign(e,husk,{id,x,y,signalMark,huntMark,hp:Math.ceil(husk.maxHp*55/100),reanimated:true,
    cd:1,frozen:0,slow:0,burn:0,shieldPulse:1,frostStacks:0,telegraph:0,chargeTime:0,chargeWindup:0});
   fx(e,'REANIMATED');
  }
  break;
 }
}
