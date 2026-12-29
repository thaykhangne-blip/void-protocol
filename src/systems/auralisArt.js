import {pearl,gold,rim,pink,rose,silk,shade} from './auralisLight.js';

// Presentation only. All phases use the live trap or cast clock so they
// freeze on pause and stay aligned with the damage zone and moving waves.
const turn=2*Math.PI, chargeSeconds=3, finaleCount=5;

function circle(g,r,color,width,portion=1){
 g.beginPath();
 g.strokeStyle=color;
 g.lineWidth=width;
 g.arc(0,0,r,-Math.PI/2,turn*portion-Math.PI/2);
 g.stroke();
}

// Bake each pose onto an odd pixel grid. Both wing roots stay attached to
// the same diamond while the outer tips rise ahead of the inner feathers.
const side=49,frames=12;
function sprite(columns=1){
 const image=document.createElement('canvas');
 image.width=side*columns;
 image.height=side;
 return image;
}

function crystalStrip(finale){
 const sheet=sprite(frames),g=sheet.getContext('2d');
 const span=finale?21:13;
 const count=finale?5:3;
 for(let frame=0;frame<frames;frame++){
  const phase=frame*turn/frames;
  function dot(x,y,color){
   g.fillStyle=color;
   g.fillRect(frame*side+24+Math.round(x),24+Math.round(y),1,1);
  }
  // Each pair of vanes shares a curved white-gold shaft.
  for(const sign of [-1,1]){
   for(let j=count-1;j>=0;j--){
    const k=j/(count-1);
    const end=span-Math.round(k*k*(finale?8:4));
    const tip=(finale?-14:-10)+k*(finale?21:13)
     -(finale?3.5:2.5)*Math.sin(phase-j*.21);
    // Curve the long primaries upward and let their tips separate.
    for(let step=0;step<=32;step++){
     const u=step/32;
     const x=sign*(5+(end-5)*u);
     const y=(-2+1.6*j)*(1-u)+tip*u+(4-5*k)*Math.sin(Math.PI*u);
     const w=Math.round((finale?2:1.3)*Math.sin(Math.PI*u));
     for(let v=-w;v<=w;v++){
      const tint=v===-w?gold:v===w?rose:v<0?pearl:v>0?pink:silk;
      dot(x,y+v,tint);
     }
    }
   }
   const wrist=finale?11:8;
   const rise=(finale?3:1.75)*Math.sin(phase);
   // Connect each wrist to the gem before laying the crown across it.
   for(let j=0;j<4;j++){
    const x=5+j*(wrist-5)/3,y=-3-j*(3+rise)/3;
    for(let i=4;i>=0;i--)dot(sign*(x+i*.47),y+i,i>2?pink:silk);
   }
   for(let j=0;j<=24;j++){
    const u=j/24;
    dot(sign*wrist*u,-15+(9-rise)*u*u,j%4?rim:pearl);
   }
   const h=-6-rise;
   for(let j=-1;j<=1;j++){
    dot(sign*wrist,h+j,pearl);
    dot(sign*wrist+j,h,pearl);
   }
  }
  // The cut is deliberately asymmetric in light, symmetric in silhouette.
  for(let y=-12;y<=15;y++){
   const w=Math.round(6*(1-Math.abs(y+1)/(y<0?11:16)));
   for(let x=-w;x<=w;x++){
    const edge=w-Math.abs(x);
    let tint=x<0?(y<0?silk:rose):(y<0?pink:'#c42a76');
    if(x===0)tint=rose;
    if(y>=0&&x<0&&x<-.54*w)tint='#b7236b';
    if(y>0&&x>0&&x>=w*.45)tint=pink;
    if(y<0&&x<0&&x>-.7*w)tint=pink;
    if(edge===1)tint=x<0?pearl:rim;
    if(edge===0)tint=y>0?shade:gold;
    dot(x,y,tint);
   }
  }
  for(let k=-4;k<=4;k++){
   if(Math.abs(k)<4)dot(0,k-1,pearl);
   if(Math.abs(k)<3){dot(k,-1,pearl);dot(k,-15,pearl);}
   if(Math.abs(k)<4)dot(0,k-15,gold);
  }
  dot(0,14,pearl);dot(0,16,gold);dot(0,17,silk);
  dot(0,-1,pearl);
  dot(0,-15,pearl);
  const flash=frame-8;
  dot(-4,flash,pearl);
  dot(-3,flash+1,pearl);
 }
 return sheet;
}

export function buildCrystalSprites(){
 const tail=sprite(),g=tail.getContext('2d');
 for(let y=0;y<46;y++){
  const half=Math.floor(3*(1-y/46)**2);
  g.fillStyle='#ff8cdc70';
  g.fillRect(24-half,y,2*half+1,1);
  if(y<34)g.fillStyle=pearl+'d9';
  g.fillRect(24,y,1,1);
  if(y%11===2)g.fillRect(24+(y%2?1:-1)*(half+3),y,1,2);
 }
 return {drop:crystalStrip(false),finale:crystalStrip(true),tail};
}

function jewel(g,sheet,time,reduced){
 const frame=reduced?0:Math.floor(time*18)%frames;
 g.drawImage(sheet,frame*side,0,side,side,-24,-24,side,side);
}

function glint(g,x,y,size){
 const r=Math.round(size);
 g.fillStyle=pearl;
 g.fillRect(x,y-r,1,2*r+1);
 g.fillRect(x-r,y,2*r+1,1);
}

function field(g,c,v){
 const r=c.zoneRadius;
 g.save();
 g.translate(c.x,c.y);
 v.glow(g,'remielle',0,0,r*2.5,r*2.5,.2);
 if(!v.reduced){
  for(const wave of c.waveRings||[]){
   g.save();
   g.globalAlpha*=wave.life/wave.maxLife*.62;
   circle(g,wave.radius,gold,1);
   // Keep the five highlights on the real wave as it crosses the field.
   for(let j=0;j<finaleCount;j++){
    const a=turn*j/finaleCount+c.zoneAge*.56;
    glint(g,Math.round(Math.sin(a)*wave.radius),Math.round(-Math.cos(a)*wave.radius),1.6);
   }
   g.restore();
  }
  g.rotate(c.zoneAge*.56);
 }
 circle(g,r,gold+'90',1);
 // The five petals open on landing. Their tips sit on the real zone edge.
 const bloom=v.reduced?1:Math.min(1,c.zoneAge*4);
 for(let i=0;i<finaleCount;i++){
  g.rotate(turn/finaleCount);
  g.strokeStyle='#ff9ed86b';
  g.lineWidth=1;
  g.beginPath();
  g.ellipse(0,-r*.52,12*bloom,r*.46*bloom,0,0,turn);
  g.stroke();
  g.beginPath();g.arc(0,0,r*.91,-1.88,-1.26);
  g.strokeStyle=gold+'92';g.stroke();
  if(!v.reduced)v.glow(g,'remielle',0,-r,32,32,.31*bloom);
  glint(g,0,-r,2);
 }
 g.restore();
}

function flight(g,c,v,launching,target,sprites,time){
 const dx=launching?c.destinationX-c.originX:c.vx??(target.x-c.x);
 const dy=launching?c.destinationY-c.originY:c.vy??(target.y-c.y);
 g.rotate(Math.atan2(dy,dx)+Math.PI/2);
 if(v.reduced)return;
 const length=launching?32+50*(1-c.launchElapsed/c.launchDuration):47;
 v.glow(g,'remielle',0,length*.45,20,length*2,.56);
 g.drawImage(sprites.tail,-24,6,side,Math.round(length));
 for(let j=0;j<4;j++){
  const u=(time*2+j/4)%1;
  const x=Math.round((6+6*u)*Math.sin(turn*u+j*2));
  glint(g,x,Math.round(8+length*u),2*Math.sin(Math.PI*u));
 }
}

export function drawLightCrystals(g,sprites,crystals,well,v,width,height){
 // Paint every field below every jewel when the five zones overlap.
 for(const c of crystals){
  if(c.crystalZone&&c.launchElapsed>=c.launchDuration)field(g,c,v);
 }
 for(const c of crystals){
  if(c.x < -65||c.x>width+65||c.y < -65||c.y>height+65)continue;
  const launching=c.fromUltimate&&c.launchElapsed<c.launchDuration;
  const target=c.homing&&(c.targetCore?well:c.targetRef);
  const age=c.crystalZone?c.zoneAge:c.age;
  const charge=Math.min(age/chargeSeconds,1);
  // Zone age starts after landing. Include the launch clock so the small
  // wings keep beating during travel and do not jump on touchdown.
  const time=c.age+(c.launchElapsed||0);
  g.save();
  g.imageSmoothingEnabled=false;
  g.translate(Math.round(c.x),Math.round(c.y));
  g.globalAlpha*=Math.min(1,c.life*3);
  const inFlight=launching||target||c.coasting;
  if(inFlight){
   flight(g,c,v,launching,target,sprites,time);
  }else{
   // A kill also drops XP at this exact coordinate. Float above the pickup
   // while charging, then settle back to the actual launch point.
   if(c.fromKillCrystal){
    const lift=v.reduced?1:Math.min(1,age*5,(1-charge)*10);
    g.translate(0,-Math.round(34*lift));
   }
   const radius=c.fromUltimate?23:20;
   circle(g,radius,'#361932bb',2);
   circle(g,radius,rose+'77',2);
   circle(g,radius,gold,1.25,charge);
   const a=turn*charge;
   glint(g,Math.round(radius*Math.sin(a)),Math.round(-radius*Math.cos(a)),2);
   if(!v.reduced){
    const spawn=Math.min(1,age/.28);
    const size=.5+.5*spawn+.18*Math.sin(spawn*Math.PI);
    g.translate(0,Math.round(-2*Math.sin(age*4)));
    g.scale(size,size);
   }
  }
  // Maintain the same light at the jewel through release and homing.
  v.glow(g,'remielle',0,0,52,76,inFlight||c.fromUltimate ? .68 : .38+.30*charge);
  jewel(g,c.fromUltimate?sprites.finale:sprites.drop,time,v.reduced);
  if(!inFlight&&!v.reduced){
   const shine=Math.sin(age*Math.PI*2);
   if(shine>.25)glint(g,-2,-7,3*shine);
  }
  g.restore();
 }
}

// The same five jewels converge during the wind-up and fly out on release.
export function drawFinaleCharge(g,sprites,p,cinematic,v,width,height){
 const u=1-cinematic.timer/cinematic.duration;
 const scale=Math.min(1,Math.min(width,height)/520);
 const radius=scale*(v.reduced?100:184-42*u-128*u**7);
 g.save();
 g.imageSmoothingEnabled=false;
 g.translate(p.x,p.y);
 g.globalAlpha*=v.reduced ? .82 : Math.min(1,u*6);
 if(!v.reduced)g.rotate((u-1)*1.35);
 circle(g,radius,gold+'68',1);
 for(let i=0;i<finaleCount;i++){
  g.rotate(turn/finaleCount);
  g.save();
  g.translate(0,-radius);
  v.glow(g,'remielle',0,0,52,76,.68);
  g.scale(1.15,1.15);
  jewel(g,sprites.finale,u*cinematic.duration,v.reduced);
  glint(g,0,-17,3);
  g.restore();
 }
 g.restore();
}
