// Nature's E summons share a 24px grid. Only the wings move within each
// frame, keeping the center of the blossom or seed over its collision point.
const palette={
 k:'#092d32',d:'#135557',v:'#16855c',g:'#43c76b',m:'#90f18d',
 l:'#e1ff9a',a:'#85f2d0',i:'#ccfff4',w:'#fffef1',y:'#fff493',
 o:'#ffb142',r:'#cb562a',b:'#733033'
};

// Left halves, read from the outer edge in. The blossom has a white
// healing cross, the thorn pod a pointed amber seed and two swept horns.
const blossom=[
 '       k',
 '    k ki',
 '   kikwi',
 '   kawiw',
 ' kkdiwim',
 'kiwakddv',
 'kawkdggw',
 ' kawvgaw',
 '  kdgwww',
 '  kdvwww',
 ' kawvggw',
 'kawkdvgw',
 'kikkdkdd',
 ' k kgmak',
 '  kmvgkd',
 '  kdk kd',
 '      kg',
 '       k'
];
const thorn=[
 ' k      ',
 ' km     ',
 ' klk   k',
 ' kglk ky',
 '  kvkkko',
 '  kvgkrr',
 '   kvkoy',
 '  kdgroy',
 '  kgdoyw',
 '   kvmow',
 '   kdgro',
 '   kgvkr',
 '  kgvkdk',
 '  kdk kg',
 '  k   kl',
 '       m',
 '       k'
];
const leaf=[
 'lk',
 'kmkk',
 ' kmlgk',
 ' kvgmmgk',
 '  kdvgllgk',
 '    kdvggvk',
 '      kdddk'
];
const frond=[
 'lk',
 'kmk',
 ' klgk',
 '  kmlgk',
 '   kvgmgk',
 '     kvgmvk',
 '       kddk'
];

function pair(g,rows,top,edge){
 for(const [y,row] of rows.entries()){
  for(let i=0;i<row.length;i++){
   if(row[i]===' ')continue;
   const x=edge+i;
   g.fillStyle=palette[row[i]];
   g.fillRect(x,top+y,1,1);
   g.fillRect(23-x,top+y,1,1);
  }
 }
}

export function buildNatureSummons(){
 const sheet=document.createElement('canvas');
 sheet.width=24*4;
 sheet.height=24*2;
 const g=sheet.getContext('2d');
 for(const support of [true,false]){
  for(const [frame,lift] of [0,2,0,-2].entries()){
   g.save();
   g.translate(frame*24,support?0:24);
   pair(g,support?leaf:frond,5-lift,0);
   pair(g,frond,12+lift,1);
   pair(g,support?blossom:thorn,3,4);
   // A single sunlit edge breaks the symmetry of the leaf veins.
   g.fillStyle=support?'#effff4':'#fff89b';
   g.fillRect(4,7-lift,2,1);
   g.fillRect(8,9,1,1);
   g.restore();
  }
 }
 return sheet;
}

const tau=Math.PI*2;
export function drawNatureSummons(g,sheet,drones,player,visuals){
 const still=visuals.reduced,time=still?0:visuals.time;
 const ultimate=player.natureUltBuffTimer>0;
 g.save();
 g.imageSmoothingEnabled=false;
 g.shadowBlur=0;
 for(const d of drones){
  if(d.hp<=0)continue;
  const support=d.type==='support',empowered=d.empowerTimer>0;
  const phase=still?0:time*(support?6:9)+(d.angle||0);
  const frame=Math.floor(phase)%4;
  const x=d.x,y=d.y;
  // The direction of the traveling mote distinguishes healing from attack.
  g.strokeStyle=support?'#88ffd254':'#abef7638';
  g.lineWidth=1;
  g.beginPath();g.moveTo(player.x,player.y);g.lineTo(x,y);g.stroke();
  if(!still){
   const u=phase*.16%1,f=support?u:1-u;
   g.fillStyle=support?'#baffed':'#efffa3';
   g.fillRect(Math.round(x+(player.x-x)*f)-1,Math.round(y+(player.y-y)*f)-1,2,2);
  }
  g.save();
  g.translate(x,y);
  const radius=empowered||ultimate?49:35;
  visuals.glow(g,'nature',0,0,radius,radius,empowered?.78:.44);
  if(ultimate){
   g.strokeStyle='#aaffb6';g.lineWidth=1.2;
   g.beginPath();g.arc(0,0,14,0,tau);g.stroke();
  }
  if(empowered){
   // Four small gold calyx tips leave the silhouette and HP bar unobstructed.
   for(let i=0;i<4;i++){
    const angle=i*tau/4+time*1.8;
    const px=Math.round(Math.cos(angle)*13),py=Math.round(Math.sin(angle)*13);
    g.fillStyle='#ffe476';g.fillRect(px-1,py,3,1);g.fillRect(px,py-1,1,3);
    g.fillStyle='#fffde7';g.fillRect(px,py,1,1);
   }
  }
  g.drawImage(sheet,frame*24,support?0:24,24,24,-12,-12,24,24);
  g.fillStyle='#092329';g.fillRect(-11,-19,22,4);
  g.fillStyle=support?'#96ffe2':'#baff88';
  g.fillRect(-10,-18,Math.ceil(20*Math.min(1,d.hp/d.maxHp)),2);
  g.restore();
 }
 g.restore();
}
