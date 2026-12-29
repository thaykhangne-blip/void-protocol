// The armored center is the collision body. Wings and pincers extend
// outside it and act as animated armor and weapon mounts.
export const titans=[
 {type:'IRON WYRM',pattern:'wyrm',titan:true,color:'#ff974c',r:43},
 {type:'SIEGE CRAB',pattern:'crab',titan:true,color:'#68f5ff',r:42}
];

export function campaignTitan(world,room){
 if(world<0||room!==10&&room!==15)return null;
 return titans[(world+(room===15?1:0))%2];
}

function telegraph(e,x,y,enraged,shots){
 const dragon=e.pattern==='wyrm',r=e.r;
 const angles=[],mounts=[];
 const warning=dragon?.88:1.02;
 if(dragon){
  // A breath weapon holds its aim through three successive bursts.
  const center=Math.atan2(y-e.y-r*.21,x-e.x);
  const lanes=3+(shots>=7?2:0)+(enraged?2:0);
  for(let i=0;i<lanes;i++){
   angles.push(center+(i-(lanes-1)/2)*.145);
   mounts.push({x:0,y:r*.21});
  }
 }else{
  // Each claw triangulates the pilot independently.
  for(const side of [-1,1]){
   const mount={x:side*r*.95,y:r*.26};
   const center=Math.atan2(y-e.y-mount.y,x-e.x-mount.x);
   for(let i=-1;i<=1;i++){
    angles.push(center+.27*i);
    mounts.push(mount);
   }
  }
  if(enraged){
   const center=Math.atan2(y-e.y,x-e.x);
   for(const direction of [-.58,0,.58]){
    angles.push(center+direction);mounts.push({x:0,y:0});
   }
  }
 }
 return {angles,mounts,warning,left:warning,bursts:dragon?3:1,fired:0};
}

export function advanceTitan(e,dt,targetX,targetY,volley,shots,damage){
 const dragon=e.pattern==='wyrm',enraged=e.hp<=e.maxHp*.5;
 if(!e.salvo){
  e.cd-=dt*(volley?.tempo??1)*(enraged?1.3:1);
  if(e.cd<=0)e.salvo=telegraph(e,targetX,targetY,enraged,volley?.shots??5);
  return;
 }
 const salvo=e.salvo;
 salvo.left-=dt;
 if(salvo.left>0)return;
 const speed=(dragon?195:163)*(volley?.speed??1);
 for(let i=0;i<salvo.angles.length;i++){
  const angle=salvo.angles[i],m=salvo.mounts[i];
  shots.push({x:e.x+m.x,y:e.y+m.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
   r:dragon?4:6,life:3,color:e.color,damage:damage*(dragon?.86:1),titan:e.pattern});
 }
 salvo.fired++;
 if(salvo.fired<salvo.bursts){salvo.left+=.13;return;}
 e.salvo=null;
 e.cd=dragon?1.58:1.28;
}
