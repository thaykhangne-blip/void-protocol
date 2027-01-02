// World-space landmarks. Their timers, radar positions and interaction radii
// are taken from the same event object used for purchases and collection.
const tau=Math.PI*2;
const marks={
 circuit:['      *      ','     *o*     ','    *o+o*    ','   *o+ +o*   ','  *o+ o +o*  ',' *o+ ooo +o* ','  *o+ o +o*  ','   *o+ +o*   ','    *o+o*    ','     *o*     ','      *      '],
 shop:['  *********  ',' *++*++*++*+ ','*++*oo*oo*++*','***o**o**o***',' +         + ',' +   ***   + ',' +  *oo+*  + ',' +   ***   + ',' *********** ','  +++++++++  '],
 cache:['     +++     ','   ++***++   ',' ++**ooo**++ ','+**ooooooo**+','+o+**ooo**+o+','+ooo+***+ooo+','+ooo+ * +ooo+','+ooo+ * +ooo+',' ++o+ * +o++ ','   ++***++   ','     +++     '],
 relay:['    *****    ','    *ooo*    ','    *ooo*    ','*****ooo*****','*ooooooooooo*','*ooooooooooo*','*****ooo*****','    *ooo*    ','    *ooo*    ','    *****    ']
};

export function drawBossWarning(g,boss,v){
 const angry=boss.hp<=boss.maxHp*.5;
 const accent=angry?'#ff657e':boss.color;
 const radius=boss.r+3;
 g.save();g.translate(boss.x,boss.y);
 g.lineWidth=2;g.strokeStyle=accent;
 for(let i=0;i<6;i++){
  const a=i*tau/6+(v.reduced?0:v.time*.34);
  g.beginPath();g.arc(0,0,radius,a,a+.62);g.stroke();
 }
 if(boss.salvo){
  const progress=boss.salvo.fired?1:1-boss.salvo.left/(boss.salvo.warning??.72);
  // These guides start at the muzzle. Their ends point along the actual shots.
  g.globalAlpha=.4+progress*.45;
  g.lineWidth=1.5;
  g.setLineDash([6,5]);
  for(let i=0;i<boss.salvo.angles.length;i++){
   const mount=boss.salvo.mounts?.[i],start=mount?0:boss.r;
   g.save();
   if(mount)g.translate(mount.x,mount.y);
   g.rotate(boss.salvo.angles[i]);
   g.beginPath();g.moveTo(start,0);g.lineTo(radius+(mount?290:190),0);g.stroke();
   // A traveling chevron indicates direction without hiding the safe gap.
   const x=start+15+(v.reduced?40:progress*61);
   g.fillStyle='#fff2cc';
   g.fillRect(x,-1,4,2);g.fillRect(x-2,-3,3,2);g.fillRect(x-2,1,3,2);
   g.restore();
  }
  g.setLineDash([]);
  g.lineWidth=3;g.strokeStyle='#fff5ce';
  g.beginPath();g.arc(0,0,radius+4,-tau/4,tau*(progress-.25));g.stroke();
 }
 g.restore();
}

function drawStarfall(g,strikes){
 for(const s of strikes){
  g.save();g.translate(s.x,s.y);
  if(s.left<=0){
   const fade=Math.max(0,1+s.left/.15);
   g.globalAlpha=fade;g.strokeStyle='#ffcf81';g.fillStyle='#ff7a393d';g.lineWidth=3;
   g.beginPath();g.arc(0,0,s.r,0,tau);g.fill();g.stroke();
   g.fillStyle='#fff5bd';
   for(let i=0;i<12;i++){
    g.rotate(tau/12);
    g.fillRect(s.r*(1-fade)*.85,-1,8,2);
   }
   g.restore();continue;
  }
  g.strokeStyle='#ff805e';g.fillStyle='#ff55252a';g.lineWidth=2;
  g.beginPath();g.arc(0,0,s.r,0,tau);g.fill();g.stroke();
  g.strokeStyle='#ffde97';g.lineWidth=2.5;
  g.beginPath();g.arc(0,0,s.r*s.left,0,tau);g.stroke();
  g.fillStyle='#ffeab6';
  for(let i=0;i<4;i++){
   g.rotate(tau/4);g.fillRect(s.r-7,-2,12,4);g.fillRect(4,-1,6,2);
  }
  g.restore();
 }
}

function drawBoundary(g,e,d){
 const unsafe=d>e.r;
 const color=unsafe?'#ff6964':'#6affdb';
 g.save();g.translate(e.x,e.y);
 g.lineWidth=5;g.strokeStyle='#ff635c66';
 g.beginPath();g.arc(0,0,e.r+4,0,tau);g.stroke();
 g.fillStyle=color+'0e';g.strokeStyle=color;g.lineWidth=2;
 g.beginPath();g.arc(0,0,e.r,0,tau);g.fill();g.stroke();
 g.strokeStyle='#fff7c9';g.lineWidth=3;
 g.beginPath();g.arc(0,0,e.r-5,-tau/4,tau*(Math.min(1,e.pulse/(3-e.tier*.24))-.25));g.stroke();
 g.fillStyle=color;
 for(let i=0;i<12;i++){
  g.rotate(tau/12);
  g.fillRect(e.r-15,-1,4,2);
  g.fillRect(e.r-11,-3,3,6);
 }
 g.restore();
}

export function drawSurvivalEvent(g,e,p,w,h,v){
 if(!e||e.kind==='rush'||e.kind==='bounty')return;
 if(e.kind==='storm'||e.kind==='gauntlet')return drawStarfall(g,e.strikes);
 const t=v.reduced?0:v.time,dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
 const color=e.kind==='shop'?'#ffcc5d':e.kind==='cache'?'#8ceaff':e.kind==='circuit'?'#bbb1ff':'#6affbf';
 const dark=e.kind==='shop'?'#bc5c24':e.kind==='cache'?'#466eca':e.kind==='circuit'?'#654ec7':'#218976';
 g.save();g.shadowBlur=0;
 if(d>e.r){
  g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(dy,dx));
  g.fillStyle=color;
  for(let i=56+(t*36)%26;i<Math.min(d-e.r,230);i+=26){
   g.globalAlpha=.85-i*.002;g.fillRect(i,-1.5,5,3);
  }
  g.globalAlpha=1;g.beginPath();g.moveTo(54,0);g.lineTo(43,-6);g.lineTo(45,0);g.lineTo(43,6);g.fill();
  g.restore();
 }
 if(e.kind==='ring'){
  drawBoundary(g,e,d);
  g.restore();return;
 }
 g.translate(e.x,e.y);
 g.fillStyle=color+'12';g.strokeStyle=color+'75';g.lineWidth=1.5;
 g.beginPath();g.arc(0,0,e.r,0,tau);g.fill();g.stroke();
 g.strokeStyle=color;g.lineWidth=3;
 g.beginPath();g.arc(0,0,e.r,-tau/4,tau*(e.left/e.duration-.25));g.stroke();
 if(e.held>0){
  g.beginPath();g.arc(0,0,e.r-7,-tau/4,tau*(e.held/(e.goal??4)-.25));g.stroke();
 }
 for(let i=0;i<8;i++){
  const a=i*tau/8+t*.34;
  g.fillStyle='#fff8c9';g.fillRect(e.r*Math.cos(a)-2,e.r*Math.sin(a)-2,4,4);
 }
 g.translate(0,Math.round(3*Math.sin(t*3)));
 if(d<38)g.globalAlpha=.4;
 g.fillStyle='#0d1129';
 g.beginPath();g.arc(0,0,27,0,tau);g.fill();
 const mask=marks[e.kind];
 for(let y=0;y<mask.length;y++)for(let x=0;x<mask[y].length;x++){
  const cell=mask[y][x];
  if(cell===' ')continue;
  g.fillStyle=cell==='*'?color:cell==='+'?dark:'#fff9da';
  g.fillRect(x*3-19,y*3-15,3,3);
 }
 g.translate(0,38);g.fillStyle='#081122ee';g.fillRect(-52,-10,104,18);
 g.fillStyle=color;g.font='bold 12px monospace';g.textAlign='center';
 g.fillText(({shop:'MARKET',relay:'HOLD '+(e.goal??4)+'s',cache:'SALVAGE',circuit:(e.count+1)+' / '+e.goal})[e.kind]+' · '+Math.ceil(e.left)+'s',0,3);
 g.restore();
}
