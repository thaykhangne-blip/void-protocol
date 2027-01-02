import {drawHollowSun} from '../render/world/hollowSunArt.js?v=4';
import {drawGlobe,drawPlanetWeather} from '../render/world/sectorArt.js?v=5';

const tau=Math.PI*2;
// One projection for the orbit lines, painted bodies and DOM hit targets.
// Narrow charts wrap the voyage into three rows in reading order.
export function chartLayout(w,h){
 const vertical=w<555||w/h<1.19;
 const centers=vertical
  ? [[.23,.14],[.736,.14],[.5,.45],[.225,.76],[.764,.76]]
  : [[.118,.55],[.30,.26],[.49,.595],[.677,.27],[.865,.515]];
 // Reserve a label row between a focused body and the next hit target.
 const diameter=vertical ? Math.min(.255*w,.215*h,(.31*h-33)/1.33) : Math.min(.148*w,.345*h);
 return centers.map(([u,v],i)=>({
  x:Math.round(w*u),y:Math.round(h*v),
  r:Math.max(14,Math.round(diameter*[.48,.43,.55,.49,.36][i]))
 }));
}

function orbit(g,x,y,rx,ry,tilt,start,end,color,weight=1){
 g.strokeStyle=color;g.lineWidth=weight;
 g.beginPath();g.ellipse(x,y,rx,ry,tilt,start,end);g.stroke();
}

function drawRoutes(g,points,t,unlocked){
 for(let i=0;i<points.length;i++){
  const {x,y,r}=points[i];
  const tilt=i%2===0?-.56:.37;
  const a=r*(2.26+i*.23),b=r*1.6;
  orbit(g,x,y,a,b,tilt,0,tau,'#92b8de32');
  orbit(g,x,y,a+5,b+4,tilt,.34,2.84,'#a2bfdf1f');
  const angle=i*3.8+.72+t*(.054+i*.006);
  const u=Math.cos(angle)*a,v=Math.sin(angle)*b;
  const mx=x+u*Math.cos(tilt)-v*Math.sin(tilt),my=y+v*Math.cos(tilt)+u*Math.sin(tilt);
  g.fillStyle='#a2bee6';g.beginPath();g.arc(mx,my,1.6,0,tau);g.fill();
  if(!i)continue;
  const from=points[i-1],open=i<unlocked;
  const cx=(from.x+x)/2+(y-from.y)*.19,cy=(from.y+y)/2-(x-from.x)*.19;
  g.lineWidth=1.45;g.strokeStyle=open?'#ffe5a899':'#a4bdd268';
  if(!open)g.setLineDash([4,6]);
  g.beginPath();g.moveTo(from.x,from.y);g.quadraticCurveTo(cx,cy,x,y);g.stroke();
  g.setLineDash([]);
  const u1=open ? .3+.4*((i*.36+t*.09)%1) : .5;
  const at=(a,b,c)=>a*(1-u1)**2+2*b*u1*(1-u1)+c*u1*u1;
  g.save();
  g.translate(at(from.x,cx,x),at(from.y,cy,y));g.rotate(Math.PI/4);
  g.fillStyle=open?'#fff3bf':'#97b4d4';g.fillRect(-2,-2,4,4);
  g.strokeStyle=open?'#e7c98988':'#8daacf55';g.lineWidth=1;g.strokeRect(-4,-4,8,8);
  g.restore();
 }
}

function focusRing(g,r,t){
 const edge=r*1.28;
 orbit(g,0,0,edge,edge,0,0,tau,'#ffe7a17a');
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2;
  orbit(g,0,0,edge+3,edge+3,0,a-.19,a+.19,'#ffe6a8',2);
  g.save();g.rotate(a+t*.12+.8);g.translate(edge,0);g.rotate(Math.PI/4);
  g.fillStyle='#fff1c3';g.fillRect(-2.5,-2.5,5,5);g.restore();
 }
}

// The game loop already limits map updates to 20 Hz and sleeps in reduced
// motion mode. All state is local to the active selector, including resize.
export function createStarChart(track,worlds,unlocked,atlas){
 const shell=track.parentElement,canvas=shell.querySelector('canvas'),g=canvas.getContext('2d');
 const buttons=track.querySelectorAll('[data-holo-world]');
 let points,width,height,ratio,top,fullHeight;
 return function paint(selected,sun,time,quiet,zoom){
  const w=track.clientWidth,h=track.clientHeight;
  if(!w||!h||!g)return;
  const density=Math.min(2,devicePixelRatio*zoom,Math.sqrt(4194304/(w*shell.clientHeight)));
  // Paint through the margins so glows and orbital paths fade behind the toolbar.
  if(width!==w||height!==h||ratio!==density||top!==track.offsetTop||fullHeight!==shell.clientHeight){
   width=w;height=h;ratio=density;top=track.offsetTop;fullHeight=shell.clientHeight;
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(fullHeight*ratio);
   g.setTransform(canvas.width/w,0,0,canvas.height/fullHeight,0,0);
   g.translate(0,top);
   points=chartLayout(w,h);
   buttons.forEach((button,i)=>{
    const {x,y,r}=points[i];
    button.style.left=x+'px';button.style.top=y+'px';
    button.style.setProperty('--radius',r+'px');
   });
  }
  const t=quiet?0:time;
  g.clearRect(0,-top,w,fullHeight);
  drawRoutes(g,points,t,unlocked);
  for(let i=0;i<points.length;i++){
   const {x,y,r}=points[i],active=selected===i;
   g.save();g.translate(x,y);
   const tint=worlds[i].accent;
   const light=g.createRadialGradient(0,0,.6*r,0,0,2.25*r);
   light.addColorStop(0,tint+(active?'86':'54'));light.addColorStop(1,tint+'00');
   g.fillStyle=light;g.fillRect(-2.25*r,-2.25*r,4.5*r,4.5*r);
   if(active)focusRing(g,i===4?r*1.09:r,t);
   const size=r*(active?1.07+.015*Math.sin(1.8*t):1);
   if(i===4){
    drawHollowSun(g,sun,0,0,size*.75,t);
   }else{
    drawGlobe(g,atlas,i,0,0,size,tint);
    if(!quiet){
     g.scale(size/60,size/60);g.translate(-64,-64);
     drawPlanetWeather(g,i,t);
    }
   }
   g.restore();
  }
 };
}
