// The same cut travels from the pilot into the shot, wake and impact.
// Coordinates are in arena units, with the point facing local +X. Both
// planes need to span several pixels on the half-resolution combat layer.
const cuts={
 ember:     ['#ff5727','#ffdb63',[-11,-5,-2,-2,-6,-6,9,0,-5,5,-2,2,-10,3],[-5,0,0,-2,9,0,-2,2]],
 frost:     ['#389dff','#afffff',[-9,0,-3,-5,11,0,-3,5],[-8,0,-3,-4,11,0,-2,1]],
 flash:     ['#ffa318','#fff073',[-11,4,1,-6,0,-2,11,-4,-2,6,0,2],[-8,3,1,-6,0,-1,11,-4,-1,2]],
 flashBlue: ['#368dff','#a5f4ff'],
 nature:    ['#20ad68','#bcff79',[-8,3,-4,-3,1,-5,10,-5,7,1,2,5,-4,5],[-8,3,-3,-2,1,-4,10,-5,0,1]],
 elemental: ['#8751da','#ffbaff',[-7,-4,0,-8,7,-4,7,4,0,8,-7,4],[0,0,7,-4,0,-8,-7,-4]],
 vengeance: ['#a60939','#ff6085',[-10,-4,0,-5,6,-3,10,0,6,4,2,5,-3,3,3,2],[-10,-4,2,-4,10,0,4,1]],
 remielle:  ['#ff9ac9','#fff1b7',[-11,0,-3,-2,0,-8,2,-2,11,0,2,2,0,8,-3,2],[-8,0,0,-2,0,-7,2,-1,10,0,0,2,0,6,-2,1]],
 corvus:    ['#7033bb','#d2a6ff',[-10,6,-5,-2,2,-6,11,-5,4,-2,2,2,1,0,-4,2],[-10,6,-4,-2,2,-5,11,-5,0,-2]],
 nova:      ['#a57aff','#ffdd85',[-7,-8,3,-6,8,0,3,6,-7,8,0,4,2,0,0,-4],[-7,-8,3,-6,8,0,2,-2]]
};
const spectrum=['#ff805b','#7defff','#ffeb64','#70ff94'];
const pearl='#fffdfa',tau=Math.PI*2;

function face(g,points,color){
 g.fillStyle=color;
 g.beginPath();g.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 g.closePath();g.fill();
}

export function mark(g,id,i,bright=false,tint){
 const art=cuts[id],shape=id==='flashBlue'?cuts.flash:art;
 const color=tint||(id==='elemental'?spectrum[i%4]:art[1]);
 face(g,shape[2],bright?color:art[0]);
 face(g,shape[3],bright?pearl:color);
}

// Each milestone adds one pair to the existing wake. The rift stays
// upright at takeoff, even when the pilot changes direction mid-dash.
export function finishDash(g,id,tier,fade,v,phase=0){
 if(!tier||!cuts[id]||fade<=0)return;
 const rift=id==='corvus',still=v.reduced;
 const time=still?0:v.time*9+phase;
 const bloom=still?1:rift?Math.min(1,(1-fade)*8,fade*3):1;
 const opacity=g.globalAlpha*fade*(still?.42:.78);
 g.save();
 for(let i=0;i<tier;i++){
  const wave=still?0:Math.sin(time-i*.9);
  const x=still?14+i*7:41+i*21+4*wave;
  const spread=still?5:10+i*2.5+wave*3;
  for(let side=-1;side<=1;side+=2){
   g.save();
   g.globalAlpha=opacity*(1-i*.095);
   g.scale(1,side);
   if(rift){
    g.scale(bloom,bloom);
    g.translate((i%2?1:-1)*(23+4*i),23+7*i+wave*3);
    g.rotate(i%2?-.52:-2.62);
   }else{
    g.translate(-x,spread);
    // Branch around the filament instead of drawing a wider solid trail.
    if(id==='nature'||id==='remielle')g.rotate(2.56+wave*.18);
    else if(id==='vengeance')g.rotate(.54+wave*.28);
    else if(id==='elemental')g.rotate(time*.28+i*.78);
    else if(id==='nova')g.rotate(-Math.PI/2);
    else g.rotate(-.23+wave*.16);
   }
   const size=still?.45:1.08+.055*tier-i*.08;
   g.scale(size,size);
   mark(g,id,i*2+(side>0?1:0),tier===4&&i%2===0||tier===3&&i===0);
   g.restore();
  }
 }
 g.restore();
}

// Contact and signature reactions share the same small shards. The caller
// owns translation, lifetime and fade. No extra emitters or hit timers.
export function finishImpact(g,id,tier,u,r,reduced){
 if(!tier||!cuts[id]||u<0||u>=1)return;
 const t=reduced?.46:1-(1-u)**3;
 const inward=id==='nova',curl=id==='vengeance'||id==='corvus';
 const count=tier===4?6:tier+1;
 // Clear the bright center even on the first evolution. Keep small
 // targets within the rectangle already reserved for the impact sprite.
 const distance=Math.min(34,r)*(.75+.065*tier)*(inward?1.34-.54*t:.64+.5*t);
 const size=(reduced?.46:.82+.045*tier)*(1-.19*t);
 g.save();
 g.globalAlpha*=.8*(1-u*u);
 g.rotate(.48+(inward?-t:curl?t*1.34:id==='frost'?0:t*.28));
 for(let i=0;i<count;i++){
  g.rotate(tau/count);
  g.save();
  g.translate(distance*(i%2&&tier>=3?.8:1),0);
  if(curl)g.rotate(1.16);
  if(inward)g.rotate(Math.PI);
  g.scale(size,size);
  mark(g,id,i,tier>=3&&i%2===0);
  g.restore();
 }
 g.restore();
}

// Pulse at the pilot's actual shot, E and Q timings. Higher tiers grow
// a tail, then a second rank and finally a bright split tip.
export function drawEvolutionAccents(g,id,tier,p,v){
 if(!tier||!cuts[id]||v.reduced)return;
 const shot=(v.time-v.shotStart)/.24;
 const hull=(v.time-v.hullHitStart)/.21;
 const skill=v.skillCast?(v.time-v.skillCast.start)/.62:1;
 const ult=v.ultimateCast?(v.time-v.ultimateCast.start)/1.04:1;
 if(!(shot<1||skill<1||ult<1||hull<1))return;
 g.save();
 g.translate(Math.round(p.x),Math.round(p.y));
 // Hull damage sheds a few fragments behind the pilot. Shield blocks
 // and invulnerability use their existing feedback without a second burst.
 if(hull>=0&&hull<1){
  for(let i=0;i<tier+1;i++){
   g.save();g.rotate((i+.5)*tau/(tier+1));
   g.translate(32+24*hull,0);g.scale(.8,.8);
   g.globalAlpha=.68*(1-hull*hull);
   mark(g,id,i,false,'#ffb1bf');
   g.restore();
  }
 }
 function pulse(u,count,radius,spread,heading,spin,cut=id){
  if(!(u>=0&&u<1))return;
  const travel=1-(1-u)**2;
  const alpha=(.74+.055*tier)*(1-u*u);
  for(let i=0;i<count;i++){
   const a=heading+(i-(count-1)/2)*spread+spin*travel;
   const r=27+(radius-27)*travel*(i%2&&tier>=3?.81:1);
   g.save();g.rotate(a);g.translate(r,0);
   g.rotate(spin*.44);
   const scale=(.94+.13*tier)*(spin?1.13:.83);
   g.scale(scale,scale);
   if(tier>=2){
    g.globalAlpha=alpha*.67;
    g.fillStyle=cut==='elemental'?spectrum[i%4]:cuts[cut][1];
    g.fillRect(-20,-1.4,15,2.8);
   }
   g.globalAlpha=alpha;
   mark(g,cut,i,tier>=3);
   if(tier===4){
    g.translate(-14,i%2?6:-6);
    g.scale(.58,.58);mark(g,cut,i+1);
   }
   g.restore();
  }
 }
 pulse(shot,tier>=3?4:2,48+6*tier,tier>=3?.38:.8,v.shotAngle,0,id==='flash'&&v.shotBlue?'flashBlue':id);
 pulse(skill,3+tier,59+7*tier,tau/(3+tier),0,.8);
 pulse(ult,6+2*tier,88+7*tier,tau/(6+2*tier),Math.PI/2,-.62);
 g.restore();
}
