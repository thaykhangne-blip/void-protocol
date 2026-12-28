// World-space landmarks. Their timers, radar positions and interaction radii
// are taken from the same event object used for purchases and collection.
const tau=Math.PI*2;
const marks={
 shop:['  *********  ',' *++*++*++*+ ','*++*oo*oo*++*','***o**o**o***',' +         + ',' +   ***   + ',' +  *oo+*  + ',' +   ***   + ',' *********** ','  +++++++++  '],
 cache:['     +++     ','   ++***++   ',' ++**ooo**++ ','+**ooooooo**+','+o+**ooo**+o+','+ooo+***+ooo+','+ooo+ * +ooo+','+ooo+ * +ooo+',' ++o+ * +o++ ','   ++***++   ','     +++     '],
 relay:['    *****    ','    *ooo*    ','    *ooo*    ','*****ooo*****','*ooooooooooo*','*ooooooooooo*','*****ooo*****','    *ooo*    ','    *ooo*    ','    *****    ']
};

export function drawSurvivalEvent(g,e,p,w,h,v){
 if(!e||e.kind==='rush')return;
 const t=v.reduced?0:v.time,dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
 const color=e.kind==='shop'?'#ffcc5d':e.kind==='cache'?'#8ceaff':'#6affbf';
 const dark=e.kind==='shop'?'#bc5c24':e.kind==='cache'?'#466eca':'#218976';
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
 g.translate(e.x,e.y);
 g.fillStyle=color+'12';g.strokeStyle=color+'75';g.lineWidth=1.5;
 g.beginPath();g.arc(0,0,e.r,0,tau);g.fill();g.stroke();
 g.strokeStyle=color;g.lineWidth=3;
 g.beginPath();g.arc(0,0,e.r,-tau/4,tau*(e.left/e.duration-.25));g.stroke();
 if(e.held>0){
  g.beginPath();g.arc(0,0,e.r-7,-tau/4,tau*(e.held/4-.25));g.stroke();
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
 g.fillText(({shop:'MARKET',relay:'HOLD 4s',cache:'SALVAGE'})[e.kind]+' · '+Math.ceil(e.left)+'s',0,3);
 g.restore();
}
