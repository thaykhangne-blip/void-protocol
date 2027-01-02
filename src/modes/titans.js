// Only the armored center makes contact. The wider span is the art and
// culling footprint, independent of the circular target used by combat.
const basilisk={type:'STEEL BASILISK',pattern:'serpent',titan:true,color:'#55ffc1',r:46,span:244};
const seraph={type:'CINDER SERAPH',pattern:'seraph',titan:true,color:'#ff994a',r:44,span:248};
const wyrm={type:'IRON WYRM',pattern:'wyrm',titan:true,color:'#ff974c',r:43};
const crab={type:'SIEGE CRAB',pattern:'crab',titan:true,color:'#68f5ff',r:42};
const monarch={type:'RIME MONARCH',pattern:'monarch',titan:true,color:'#99dfff',r:47,span:240};
const oracle={type:'ABYSS ORACLE',pattern:'oracle',titan:true,color:'#ef94ff',r:45,span:252};

export const titans=[basilisk,seraph,wyrm,monarch,crab,oracle];
const gilded=(hull,type)=>({...hull,type,pale:true,color:'#e2d17c'});
const warden=gilded(crab,'GILT WARDEN');
const campaign=[[basilisk,seraph],[crab,monarch],[wyrm,basilisk],[seraph,oracle],
 [gilded(monarch,'DUST REGENT'),gilded(oracle,'LAST OBSERVER')]];
export function campaignTitan(world,room){
 if(world===4&&room===5)return warden;
 if(room!==10&&room!==15)return null;
 return campaign[world]?.[room===10?0:1]??null;
}

// Shared anchor pixels keep moving armor, charge lights, and projectiles
// registered to the same sockets. Coordinates are relative to frame center.
export const grandFrame=192;
export const fangs=[[-12,21],[12,21]];
export const pinions=[[-46,-34],[-63,-2],[-48,29],[46,-34],[63,-2],[48,29]];

function telegraph(e,x,y,enraged,shots){
 const angles=[],mounts=[],r=e.r,dx=x-e.x,dy=y-e.y;
 const aim=Math.atan2(dy,dx);
 let warning=1.02,bursts=1;
 function lane(mx,my,angle){
  angles.push(angle);
  mounts.push({x:mx,y:my});
 }
 function fan(mx,my,count,step,bias=0){
  const center=Math.atan2(dy-my,dx-mx)+bias;
  for(let i=0;i<count;i++)lane(mx,my,center+(i-(count-1)/2)*step);
 }
 switch(e.pattern){
  case 'wyrm':
   warning=.88;bursts=3;
   fan(0,r*.21,3+(shots>=7?2:0)+(enraged?2:0),.145);
   break;
  case 'crab':
   for(const side of [-1,1])fan(side*r*.95,r*.26,3,.27);
   if(enraged)fan(0,0,3,.58);
   break;
  case 'serpent':{
   // Two successive bursts from the fangs share the same locked lanes.
   const scale=e.span/grandFrame;
   warning=1.05;bursts=2;
   for(const [px,py] of fangs)fan(px*scale,py*scale,enraged?4:3,.146,Math.sign(px)*(enraged?.285:.212));
   break;
  }
  case 'seraph':{
   // Six wing joints converge on the pilot's position at lock-on.
   const scale=e.span/grandFrame;
   warning=1.2;
   for(const [px,py] of pinions)fan(px*scale,py*scale,1,0);
   if(enraged)fan(0,0,4,.34);
   break;
  }
  case 'monarch':{
   // A line of hovering icicles perpendicular to the locked direction.
   const half=enraged?5:3;
   warning=1.12;
   for(let i=-half;i<=half;i++){
    const offset=i*(enraged?21:28);
    lane(-Math.sin(aim)*offset,Math.cos(aim)*offset,aim);
   }
   break;
  }
  case 'oracle':{
   // Petals leave wide gaps between clusters even in the second phase.
   const groups=enraged?5:4;
   warning=1.18;
   for(let i=0;i<groups;i++)fan(0,0,3,.16,i*Math.PI*2/groups);
   break;
  }
 }
 return {angles,mounts,warning,left:warning,bursts,fired:0};
}

const volleys={
 wyrm:{speed:195,r:4,damage:.86,delay:1.58},
 crab:{speed:163,r:6,damage:1,delay:1.28},
 serpent:{speed:186,r:4,damage:.78,delay:1.78},
 seraph:{speed:169,r:5,damage:.87,delay:1.35},
 monarch:{speed:158,r:5,damage:.95,delay:1.64},
 oracle:{speed:154,r:5,damage:.92,delay:1.6}
};

export function advanceTitan(e,dt,targetX,targetY,volley,shots,damage){
 const enraged=e.hp<=e.maxHp*.5;
 if(!e.salvo){
  e.cd-=dt*(volley?.tempo??1)*(enraged?1.3:1);
  if(e.cd<=0)e.salvo=telegraph(e,targetX,targetY,enraged,volley?.shots??5);
  return;
 }
 const salvo=e.salvo;
 salvo.left-=dt;
 if(salvo.left>0)return;
 const spec=volleys[e.pattern],speed=spec.speed*(volley?.speed??1)*(enraged?1.14:1.07);
 for(let i=0;i<salvo.angles.length;i++){
  const angle=salvo.angles[i],m=salvo.mounts[i];
  const prior=salvo.mounts[i-1];
  const launch=!prior||prior.x!==m.x||prior.y!==m.y;
  shots.push({x:e.x+m.x,y:e.y+m.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
   r:spec.r,life:3,color:e.color,damage:damage*spec.damage,titan:e.pattern,pale:e.pale,launchLife:launch?3:undefined});
 }
 salvo.fired++;
 if(salvo.fired<salvo.bursts){salvo.left+=e.pattern==='serpent'?.3:.13;return;}
 e.salvo=null;
 // Reacquire between attacks. Each quick follow-up gets a full tell.
 e.followUp=enraged&&!e.followUp;
 e.cd=e.followUp?Math.max(.98,spec.delay*.56):spec.delay*.84;
}
