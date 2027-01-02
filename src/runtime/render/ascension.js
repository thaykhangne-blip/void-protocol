// Render on the same low-resolution layer as the eight cores' combat art.
function drawAscendedField(g,f){
  const t=1-f.life/f.max;
  const time=reducedMotion.matches?0:combatVisuals.time;
  const stamp=(x,y,size,color)=>{
    g.fillStyle=color;
    g.fillRect(Math.round(x-size/2),Math.round(y-size/2),size,size);
  };
  const line=(x,y,u,v,color,width)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  };
  g.save();
  g.translate(Math.round(f.x),Math.round(f.y));
  switch(f.type){
    case 'afterburn':
    case 'eclipse':{
      const solar=f.type==='afterburn',r=solar?34+t*45:8+24*(1-t);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6+time*(solar?2:-3);
        stamp(r*Math.cos(a),r*Math.sin(a),i%2?3:5,i%2?f.color:'#fff7dc');
      }
      break;
    }
    case 'bladeSlash':
    case 'bloodHost':
      drawBloodHost(g,f,reducedMotion.matches);
      break;
    case 'thornTurret':
      for(let i=-1;i<=1;i++){
        line(0,6,i*9,-10+5*Math.abs(i),'#09574b',6);
        line(0,4,i*9,-10+5*Math.abs(i),'#78ef94',3);
      }
      stamp(0,0,5,'#fffa9f');
      break;
    case 'iceSpear':
      g.rotate(f.target?Math.atan2(f.target.y-f.y,f.target.x-f.x):0);
      line(-14,0,9,0,'#39a3ee',7);line(-10,0,14,0,'#b8ffff',4);
      line(-5,0,16,0,'white',2);
      break;
    case 'conductor':
      g.globalAlpha=(f.used?.28:.9)*Math.min(1,f.life*3);
      for(let i=0;i<4;i++){
        g.rotate(Math.PI/2);
        line(-6,8,0,17,'#e59621',4);line(0,17,6,8,'#fff294',3);
      }
      stamp(0,0,7,'#fffbc4');
      if(f.charges!=null)for(let i=0;i<2;i++){
        stamp(i*8-4,23,6,'#432c17');
        stamp(i*8-4,23,4,i<f.charges?'#fffbc4':'#956132');
      }
      break;
    case 'horizon':
    case 'movingSun':
    case 'emberGround':
    case 'forgeCharge':
    case 'implosion':
    case 'ascensionWave':{
      const wave=f.type==='ascensionWave',inward=f.type==='implosion'||f.type==='forgeCharge';
      const r=f.radius*(wave?1-(1-t)**3:inward?1-t:1);
      g.globalAlpha=wave?1-t:Math.min(.78,f.life*3);
      if(!wave&&!inward){
        g.fillStyle=f.type==='horizon'?'#00000059':'#ff5a1618';
        g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
      }
      for(let n=0;n<4;n++){
        const a=n*Math.PI/2+time*(inward?-3:.75);
        g.beginPath();g.arc(0,0,r,a,a+1.29);
        g.lineWidth=wave?3:2;g.strokeStyle=f.color;g.stroke();
        const d=r*(f.type==='horizon'?1-((time*.72+n/4)%1):1);
        stamp(Math.cos(a)*d,Math.sin(a)*d,4,'#fff7c6');
      }
      if(f.type==='horizon'){
        stamp(0,0,16,'#f0db82');stamp(0,0,13,'#030207');
        line(-16,5,17,-5,'#fff4b2',2);
      }
      if(f.type==='movingSun'){
        g.beginPath();g.arc(0,0,36,0,2*Math.PI);g.strokeStyle='#ffab40';g.lineWidth=6;g.stroke();
        for(let i=0;i<16;i++){
          g.rotate(Math.PI/8);
          line(36,0,48+6*Math.sin(i*5+time*5),3,'#ffca55',3);
        }
      }
      break;
    }
  }
  g.restore();
}

function drawEvolutionSignals(g){
  if(!player||!core)return;
  g.save();
  if(player.ascension>=20&&player.natureUltBuffTimer>0){
    g.lineWidth=3;
    g.strokeStyle='#52ef9c';
    g.globalAlpha=.7;
    for(const d of natureDrones){
      g.beginPath();g.moveTo(d.x,d.y);g.lineTo(player.x,player.y);g.stroke();
    }
    g.beginPath();g.arc(player.x,player.y,115,0,Math.PI*2);g.stroke();
  }
  g.globalAlpha=1;
  if(player.voidWeaponRefinementLevel===5){
    const angle=reducedMotion.matches?0:combatVisuals.time*1.4;
    for(let j=0;j<3;j++){
      const a=angle+j*2*Math.PI/3,x=player.x+Math.cos(a)*32,y=player.y+Math.sin(a)*32;
      g.fillStyle='#ffd371';g.fillRect(x-1,y-4,3,9);g.fillRect(x-4,y-1,9,3);
      g.fillStyle='white';g.fillRect(x-1,y-1,3,3);
    }
  }
  if(player.ascension>=5){
    drawEvolutionAccents(g,core,player,combatVisuals,reducedMotion.matches);
    const value=core.id==='vengeance'?player.debt:core.id==='flash'?player.charge:core.id==='nova'?(player.mass||0)*100/6:0;
    if(value){
      g.fillStyle='#010819';g.fillRect(player.x-20,player.y+35,40,6);
      const ready=core.id==='flash'&&value>=100;
      g.fillStyle=ready?'#fffce2':core.color;g.fillRect(player.x-19,player.y+36,38*value/100,4);
      if(ready)for(const side of [-1,1]){
        const x=player.x+side*23,y=player.y+38;
        g.fillStyle='#ffbf35';g.fillRect(x-3,y-1,6,2);g.fillRect(x-1,y-5,2,10);
        g.fillStyle='#dbfcff';g.fillRect(x-2,y-2,4,4);
      }
    }
    if(core.id==='ember'||core.id==='frost'){
      const draw=t=>{
        const n=t.heat||t.fracture||0;
        if(!n)return;
        g.fillStyle=core.color;
        for(let i=0;i<n;i++)g.fillRect(t.x+i*5-n*2.5,t.y+(t.r||10)+5,4,3);
      };
      for(const e of enemies)draw(e);
      if(blackHole)draw(blackHole);
    }
  }
  g.restore();
}

// Small silhouettes point along the local +x axis. Keep them inside the
// existing player layer and reuse the cast clock, even during hit stops.
const evolutionMotifs={
  ember:     ['#ffb342',[-6,-2,0,-1,-2,-4,6,0,-2,3,0,1]],
  frost:     ['#96faff',[-6,0,0,-3,6,0,0,3]],
  flash:     ['#ffeb67',[-7,2,1,-4,0,-1,7,-2,-1,4,0,1]],
  nature:    ['#90ff99',[-5,1,-2,-3,6,-3,2,2,-2,3]],
  elemental: ['#fc97ff',[-4,-4,5,0,-4,4,-2,0]],
  vengeance: ['#ff577c',[-6,0,3,-3,6,0,3,3]],
  remielle:  ['#fff6a6',[-7,0,-1,-1,0,-5,1,-1,7,0,1,1,0,5,-1,1]],
  corvus:    ['#bc95ff',[-7,3,0,-3,7,-3,2,0,3,1]],
  nova:      ['#ffda86',[-4,-6,1,-4,4,0,1,4,-4,6,1,0]]
};

function drawEvolutionAccents(g,c,p,v,reduced){
  const tier=Math.min(4,Math.floor(p.ascension/5));
  const motif=evolutionMotifs[c.id];
  if(!tier||!motif||reduced)return;
  const shot=(v.time-v.shotStart)/.19;
  const skill=v.skillCast?(v.time-v.skillCast.start)/.54:1;
  const ult=v.ultimateCast?(v.time-v.ultimateCast.start)/.88:1;
  if(!(shot<1||skill<1||ult<1))return;
  const [accent,points]=motif;
  g.save();
  g.translate(Math.round(p.x),Math.round(p.y));
  function pulse(u,count,radius,spread,heading,spin){
    if(!(u>=0&&u<1))return;
    const fade=(1-u)*(1-u),travel=1-fade;
    const alpha=(.49+.07*tier)*(1-u*u);
    for(let i=0;i<count;i++){
      const a=heading+(i-(count-1)/2)*spread+spin*travel;
      const r=22+(radius-22)*travel*(i%2?.88:1);
      g.save();
      g.rotate(a);
      g.translate(r,0);
      g.rotate(spin*.45);
      g.fillStyle=c.id==='elemental'?['#ff916b','#91efff','#ffe36a','#81ffad'][i%4]:accent;
      if(tier>=2){
        g.globalAlpha=alpha*.42;
        g.fillRect(-9-tier*2,-1,7+tier*2,2);
      }
      g.globalAlpha=alpha;
      g.beginPath();
      g.moveTo(points[0],points[1]);
      for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
      g.closePath();
      g.fill();
      if(tier>=3){
        g.fillStyle='#fffef0';
        g.fillRect(-1,-1,3,2);
      }
      if(tier===4){
        g.globalAlpha=alpha*.72;
        g.fillRect(-12,i%2?5:-7,3,3);
      }
      g.restore();
    }
  }
  pulse(shot,2,.9*(48+5*tier),.72,v.shotAngle,0);
  pulse(skill,3+tier,54+5*tier,2*Math.PI/(3+tier),0,.8);
  pulse(ult,6+2*tier,89+7*tier,Math.PI/(3+tier),Math.PI/2,-.62);
  g.restore();
}
