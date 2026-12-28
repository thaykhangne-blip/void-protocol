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

// Bake the crystal and its winged variant once on the same pixel grid.
// The pale upper bevel catches the light, the lower facets turn violet.
const palette={
 k:'#34163f',d:'#662160',v:'#903899',m:'#c13589',r:'#f453ac',
 p:'#ff91cc',l:'#ffbcee',a:'#ffe0fa',w:'#fffef7',s:'#d48dff',
 b:'#9c552f',o:'#ea9644',y:'#ffda81',h:'#ffefbe'
};
const gem=[
           'k',
          'kak',
          'kwd',
         'kawpk',
        'klwwprk',
        'kwwlpmk',
       'kawalprdk',
      'kawpwlrrmdk',
     'kwwplwlpprmdk',
     'kwplawapprmdk',
    'kwllawwappprmdk',
   'kawpplwwalprrprvk',
  'kwwwwaawwwllpppprdk',
 'kallppawwwwwaprrrppdk',
'kwpppplwwwwwwwllppppplk',
 'kdmmrplwwwwwalrrrmvvk',
  'kvrppplwwwlppprmvvk',
   'kdrrrplwlpprrmvvk',
    'kvmrplwlpprmvsk',
    'kvmrplwlprrmvdk',
     'kvmrlwlprmvdk',
     'kvmrlwlprmvdk',
      'kdrplprmvdk',
      'kdvrlprmvdk',
       'kvmplrvdk',
       'kdvplrvdk',
        'kdslmvk',
        'kdslmvk',
         'kdlvk',
         'kdlvk',
          'ksk',
          'ksk',
           'k'
];
// Left wing. Mirror it around the gemstone to frame Radiant Finale.
const wing=[
 'k',
 'kyk',
 'khwk',
 'kowwk',
 'kyaawk',
 'kbplwwk',
 ' krlawwhk',
 ' kokplawwk',
 ' khwprlawwk',
 '  klawwplwhk',
 '  kplllwwlawk',
 '   kvrplllwwhk',
 '  khwammpllawwk',
 '   klawwwrrplaok',
 '    kvpllaaalrmyk',
 '     kdvrplllpvbk',
 '    khyawmrrmdok',
 '     klawwlrvyk',
 '      kdrplmyk',
 '      kyarmok',
 '       krbbk',
 '       kbk'
];

function sprite(size){
 const image=document.createElement('canvas');
 image.width=image.height=size;
 return image;
}

export function buildCrystalSprites(){
 function cut(finale){
  const image=sprite(49),g=image.getContext('2d');
  function pixel(x,y,key){
   g.fillStyle=palette[key];
   g.fillRect(x,y,1,1);
  }
  if(finale)wing.forEach((row,y)=>{
   for(let x=0;x<row.length;x++)if(row[x]!==' '){
    pixel(x+1,y+8,row[x]);
    pixel(47-x,y+8,row[x]);
   }
  });
  gem.forEach((row,y)=>{
   const start=24-Math.floor(row.length/2);
   for(let x=0;x<row.length;x++)pixel(start+x,y+8,row[x]);
  });
  if(finale){
   // Gold setting above and below the stone.
   for(const sign of [-1,1]){
    pixel(24,24+sign*16,'y');
    pixel(24,24+sign*17,'w');
    pixel(24,24+sign*18,'o');
    for(const dx of [-1,1]){
     pixel(24+dx,24+sign*16,'o');
     pixel(24+2*dx,24+sign*16,'b');
    }
   }
  }
  return image;
 }
 const tail=sprite(49),g=tail.getContext('2d');
 for(let y=0;y<46;y++){
  const half=Math.floor(5*(1-y/46)**2);
  g.fillStyle='#ff8cdc99';
  g.fillRect(24-half,y,2*half+1,1);
  if(y<27)g.fillStyle='#ffedfdd9';
  g.fillRect(24,y,1,1);
  if(y%7===2)g.fillRect(24+(y%2?1:-1)*(half+3),y,1,2);
 }
 return {drop:cut(false),finale:cut(true),tail};
}

function glint(g,x,y,size){
 const r=Math.round(size);
 g.fillStyle='#fff9ff';
 g.fillRect(x,y-r,1,2*r+1);
 g.fillRect(x-r,y,2*r+1,1);
 g.fillRect(x-1,y-1,3,3);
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
   circle(g,wave.radius,'#ffd2ed',1.6);
   g.restore();
  }
  g.rotate(c.zoneAge*.56);
 }
 circle(g,r,'#ffb7df80',1.25);
 // The five petals open on landing. Their tips sit on the real zone edge.
 const bloom=v.reduced?1:Math.min(1,c.zoneAge*4);
 for(let i=0;i<finaleCount;i++){
  g.rotate(turn/finaleCount);
  g.strokeStyle='#ff9ed86b';
  g.lineWidth=1;
  g.beginPath();
  g.ellipse(0,-r*.52,12*bloom,r*.46*bloom,0,0,turn);
  g.stroke();
  glint(g,0,-r,3);
 }
 g.restore();
}

function flight(g,c,v,launching,target,sprites){
 const dx=launching?c.destinationX-c.originX:target.x-c.x;
 const dy=launching?c.destinationY-c.originY:target.y-c.y;
 g.rotate(Math.atan2(dy,dx)+Math.PI/2);
 if(v.reduced)return;
 const length=launching?32+50*(1-c.launchElapsed/c.launchDuration):47;
 v.glow(g,'remielle',0,length*.45,32,length*2,.77);
 g.drawImage(sprites.tail,-24,6,49,Math.round(length));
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
  g.save();
  g.imageSmoothingEnabled=false;
  g.translate(Math.round(c.x),Math.round(c.y));
  g.globalAlpha*=Math.min(1,c.life*3);
  if(launching||target){
   flight(g,c,v,launching,target,sprites);
  }else{
   // A kill also drops XP at this exact coordinate. Float above the pickup
   // while charging, then settle back to the actual launch point.
   if(c.fromKillCrystal){
    const lift=v.reduced?1:Math.min(1,age*5,(1-charge)*10);
    g.translate(0,-Math.round(34*lift));
   }
   const radius=c.fromUltimate?26:21;
   circle(g,radius,'#361932',3);
   circle(g,radius,c.fromUltimate?'#ffdf9e':'#ff9ed8',2,charge);
   if(!v.reduced){
    const spawn=Math.min(1,age/.28);
    const size=.5+.5*spawn+.18*Math.sin(spawn*Math.PI);
    g.translate(0,Math.round(-2*Math.sin(age*4)));
    g.scale(size,size);
   }
  }
  v.glow(g,'remielle',0,0,56,68,.42+.47*charge);
  g.drawImage(c.fromUltimate?sprites.finale:sprites.drop,-24,-24);
  if(!launching&&!target&&!v.reduced){
   const shine=Math.sin(age*Math.PI*2);
   if(shine>.25)glint(g,-5,-9,5*shine);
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
 circle(g,radius,'#ffbed651',1);
 for(let i=0;i<finaleCount;i++){
  g.rotate(turn/finaleCount);
  g.save();
  g.translate(0,-radius);
  v.glow(g,'remielle',0,0,76,86,.85);
  g.scale(1.3,1.3);
  g.drawImage(sprites.finale,-24,-24);
  glint(g,0,-17,4);
  g.restore();
 }
 g.restore();
}
