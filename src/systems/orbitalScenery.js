// Paint at a fixed pixel density. A flight only retains the current pair of
// textures. All randomness is local to the artwork, never the encounter RNG.
const palettes={
 '-1':[[18,42,79],[30,92,117],'#5796b8','#255071'], // training yard
 0:[[78,23,49],[188,70,34],'#e88750','#76374a'],
 1:[[23,43,105],[46,147,177],'#79d8f4','#335b9c'],
 2:[[10,65,74],[73,146,80],'#91e4a1','#287970'],
 3:[[51,21,108],[164,53,156],'#da94ff','#6849b8'],
 4:[[56,17,81],[190,39,83],'#ff7196','#963574'] // survival
};
const {sin,cos,floor,PI}=Math;
const tau=2*PI;
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);

function generator(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function noiseField(random){
 const values=Float32Array.from({length:4096},random);
 const read=(i,j)=>values[(i&63)+((j&63)<<6)];
 return (x,y)=>{
  const i=floor(x),j=floor(y),a=smooth(x-i),b=smooth(y-j);
  return mix(mix(read(i,j),read(i+1,j),a),mix(read(i,j+1),read(i+1,j+1),a),b);
 };
}

// Turbulent filaments around a dark dust lane. Protect the middle of the
// arena from bright patches, including at narrow aspect ratios.
function nebula(g,w,h,id,random){
 const [shadow,light]=palettes[id],noise=noiseField(random);
 const image=g.createImageData(w,h),d=image.data;
 for(let y=0;y<h;y++){
  const v=y/h-.5;
  for(let x=0;x<w;x++){
   const u=x/w-.5,i=4*(x+y*w);
   const a=u*4+id*7,b=v*4+noise(u*5,v*3);
   const warp=noise(a*2,b*2)-.5;
   const cloud=.47*noise(a+warp,b)+.29*noise(a*3,b*3+warp)+
    .16*noise(a*7,b*7)+.08*noise(a*19,b*19);
   const path=v-.59*u+.115*sin(u*9+id)+warp*.27;
   const band=1/(1+26*path*path);
   const dust=clamp(Math.abs(path+.09+cloud*.09)*16);
   const rim=smooth(clamp((u*u+v*v-.025)*5.4));
   const fog=(.14+rim)*(.23+band)*cloud*(.3+.6*dust);
   const wisps=rim*band*dust*clamp((cloud-.44)*2.3);
   const grain=(random()-.5)*(1+fog*9);
   for(let k=0;k<3;k++)d[i+k]=(k===0?4:k===1?8:21)+shadow[k]*fog+light[k]*wisps*.56+grain;
   d[i+3]=255;
  }
 }
 g.putImageData(image,0,0);
 // Clusters of faint pinpricks stay further back than the moving stars.
 for(let i=0;i<w*h/130;i++){
  const x=floor(random()*w),y=floor(random()*h);
  g.fillStyle=i%3?'#c4deff':palettes[id][2];
  g.globalAlpha=.05+random()*.26;
  g.fillRect(x,y,1,1);
 }
 g.globalAlpha=1;
}

function poly(g,color,...points){
 g.fillStyle=color;
 g.beginPath();
 g.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 g.closePath();g.fill();
}
function ring(g,x,y,r,line,color,start=0,end=tau){
 g.strokeStyle=color;g.lineWidth=line;
 g.beginPath();g.arc(x,y,r,start,end);g.stroke();
}
const steel='#10182d',dark='#070f20';
function windows(g,random,light,x,y,n){
 for(let i=0;i<n;i++){
  g.fillStyle=random()>.5?light+'aa':'#334469';
  g.fillRect(x+i*3,y,2,1);
 }
}

// Broken ribs of Dock Nine, with a section torn free of the crane.
function dock(g,random,light,shade){
 g.rotate(-.26);
 for(let i=0;i<19;i++){
  const a=.63+i*.247;
  if(i===8||i===9||i===14)continue;
  g.save();
  if(i===7){g.translate(8,-9);g.rotate(.08);}
  ring(g,0,0,59,9,steel,a,a+.24);
  ring(g,0,0,64,1.2,shade,a,a+.22);
  ring(g,0,0,54,1,light+'88',a,a+.18);
  g.rotate(a+.11);g.translate(59,0);
  g.fillStyle=dark;g.fillRect(-7,-6,13,4);
  windows(g,random,light,-5,2,3);g.restore();
 }
 g.fillStyle=dark;g.fillRect(-22,-45,14,114);
 g.fillStyle=shade;g.fillRect(-10,-59,1,105);
 for(let i=0;i<8;i++){
  const y=i*10-36;
  poly(g,steel,-30,y,-6,y,-3,y+4,-28,y+7);
  windows(g,random,light,-18,y+1,3);
 }
 for(const side of [-1,1]){
  g.save();g.scale(1,side);
  poly(g,dark,-83,9,25,9,41,15,39,19,-83,19);
  for(let j=-78;j<30;j+=10){
   poly(g,shade,j,11,j+2,11,j+9,17,j+7,17);
  }
  g.fillStyle=light+'55';g.fillRect(-69,9,96,1);g.restore();
 }
}

// Hanging service bays set in long, translucent mineral blades.
function archive(g,random,light,shade){
 g.rotate(.31);
 for(let i=-6;i<=5;i++){
  const x=i*11,y=random()*33-12,top=y-25-random()*56,bottom=y+20+random()*29;
  poly(g,steel,x,top,x+9,y-9,x+4,bottom,x-7,y+9);
  poly(g,shade+'99',x,top,x+2,y,x-7,y+9);
  poly(g,light+'72',x,top,x+9,y-9,x+5,y-14);
  poly(g,'#4078ad67',x+6,y,x+4,bottom,x,y+10);
  g.fillStyle=dark;g.fillRect(x-6,y,12,9);
  g.fillStyle=shade;g.fillRect(x-5,y+1,10,1);
  windows(g,random,light,x-4,y+4,3);
 }
 g.fillStyle='#294669';g.fillRect(-78,22,141,2);
 for(let i=0;i<4;i++){
  const y=i*9-11;
  poly(g,dark,-24,y,9,y,13,y+5,-24,y+5);
  g.fillStyle=light+'80';g.fillRect(-17,y+1,20,1);
 }
}

function garden(g,random,light,shade){
 g.rotate(-.31);
 for(let i=0;i<15;i++){
  const a=i*tau/15;
  if(i===3||i===4||i===9)continue;
  ring(g,0,0,48,11,steel,a,a+.4);
  ring(g,0,0,54,1.5,shade,a,a+.4);
  g.save();g.rotate(a+.06);windows(g,random,light,44,3,3);
  g.fillStyle=dark;g.fillRect(38,-4,23,6);g.restore();
 }
 g.rotate(.31);
 for(let i=0;i<44;i++){
  const a=random()*tau,x=cos(a)*49,y=sin(a)*49;
  const length=9+random()*55;
  g.strokeStyle=i%3?shade+'90':dark;g.lineWidth=i%5?1:3;
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-14,y+10,x+9,y+19,x-6,y+length);g.stroke();
  for(let j=0;j<7;j++){
   const u=x+random()*17-10,v=y+random()*16-10;
   g.fillStyle=['#183145','#10413e','#155652',shade][j%4];g.fillRect(u,v,6,4);
   g.fillStyle=light+'60';g.fillRect(u+2,v,3,1);
  }
  if(i%4===0){g.fillStyle='#a1dcac88';g.fillRect(x-7,y+length,2,3);}
 }
}

function brokenLens(g,random,light,shade){
 // Successively smaller images of the same cracked ring.
 g.rotate(-.42);
 for(let i=0;i<4;i++){
  const r=70-i*16;
  for(let j=0;j<10;j++){
   const a=j*tau/10+.35*i;
   if(random()<.17)continue;
   ring(g,0,0,r,6,dark,a,a+.59);
   ring(g,0,0,r+2,1,shade,a,a+.58);
   ring(g,0,0,r-3,.8,light+'92',a,a+.34);
   g.save();g.rotate(a);
   g.fillStyle=steel;g.fillRect(r-6,0,12,5);
   windows(g,random,light,r-5,2,3);g.restore();
  }
 }
 poly(g,shade+'aa',-122,6,4,-3,123,-5,3,4);
 poly(g,light+'88',-94,5,1,-2,82,-4,0,1);
}

// A derelict relay with torn solar panels marks the endless sector.
function relay(g,random,light,shade){
 g.rotate(-.34);
 for(let i=0;i<3;i++){
  g.rotate(tau/3);
  poly(g,dark,-8,1,-6,-54,0,-82,7,-53,10,0);
  for(let j=0;j<5;j++){
   const y=-18-j*9,span=46-5*j;
   if(i===1&&j===2)continue;
   poly(g,steel,-5,y,span,y-25,span-6,y-14,0,y+8);
   poly(g,shade,0,y,span,y-25,span-6,y-20);
   windows(g,random,light,-3,y,2);
  }
  g.fillStyle=light+'99';g.fillRect(-1,-66,1,16);
 }
 ring(g,0,0,17,7,dark);
 ring(g,0,0,17,1,light+'a0');
}

function skyline(g,w,h,id,random){
 const [,,light,shade]=palettes[id],unit=Math.min(w,h);
 g.save();
 g.translate(w*.095,h*.48);
 g.scale(unit/282,unit/282);
 if(id===0||id===-1)dock(g,random,light,shade);
 if(id===1)archive(g,random,light,shade);
 if(id===2)garden(g,random,light,shade);
 if(id===3)brokenLens(g,random,light,shade);
 if(id===4)relay(g,random,light,shade);
 g.restore();
 // City lights and industrial silhouettes follow the limb of the near moon.
 const r=w*1.3+h*.28;
 g.save();
 g.translate(w*.73,h*.89+r);g.rotate(-.13);
 g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle=dark;g.fill();
 ring(g,0,0,r,10,shade+'31');ring(g,0,0,r,3,shade);ring(g,0,0,r+1.4,.9,light+'9a');
 for(let i=0;i<148;i++){
  g.save();g.rotate((random()-.61)*1.02);g.translate(0,-r);
  const size=1+floor(random()**3*unit*.08);
  g.fillStyle=steel;g.fillRect(-3,-size,6,size+8);
  g.fillStyle=shade;g.fillRect(-3,-size,5,1);
  windows(g,random,light,-3,3+random()*22,2+floor(random()*5));
  if(size>9){
   g.fillStyle=dark;g.fillRect(1,-size*1.7,1,size);
   g.fillStyle=light+'ae';g.fillRect(1,-size*1.7,1,1);
  }
  g.restore();
 }
 g.restore();
}

function texture(w,h,paint){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');
 if(!g)return null;
 paint(g);
 return canvas;
}

// Quantize the long side so a mobile toolbar sliding by a few pixels does
// not continually rebuild the sky. Overscan keeps every edge covered.
export function createOrbitalScenery(){
 let cache;
 return function drawScenery(g,width,height,id,x,y,time,reduced){
  const short=256,ratio=Math.max(.25,Math.min(4,width/height));
  const w=ratio<1?short:Math.round(short*ratio/16)*16;
  const h=ratio>1?short:Math.round(short/ratio/16)*16;
  const pad=18;
  if(!cache||cache.id!==id||cache.w!==w||cache.h!==h){
   const random=generator(1031+id*47);
   const far=texture(w+2*pad,h+2*pad,c=>nebula(c,w+2*pad,h+2*pad,id,random));
   const near=texture(w+2*pad,h+2*pad,c=>{
    c.translate(pad,pad);
    skyline(c,w,h,id,random);
   });
   cache={id,w,h,far,near};
  }
  const sx=width/w,sy=height/h;
  const driftX=reduced?0:sin(x*.002)*12+sin(time*.08)*2;
  const driftY=reduced?0:sin(y*.002)*12+sin(time*.115)*2;
  g.save();
  g.imageSmoothingEnabled=false;
  function layer(canvas,depth){
   if(canvas)g.drawImage(canvas,Math.round((-pad-driftX*depth)*sx),Math.round((-pad-driftY*depth)*sy),
    Math.ceil((w+pad*2)*sx),Math.ceil((h+pad*2)*sy));
  }
  layer(cache.far,.22);
  g.globalAlpha=.75;
  layer(cache.near,1);
  // The pilot's signal on the old service band. Keep it dim and confined
  // to the station, far below the brightness of a projectile.
  const phase=reduced?4:time%6;
  const on=phase<.16||(phase>.35&&phase<.51)||(phase>.8&&phase<1.5);
  g.globalAlpha=on?.65:.21;
  g.fillStyle=palettes[id][2];
  const ax=Math.round((w*.095-driftX)*sx),ay=Math.round((h*.48-driftY)*sy);
  g.fillRect(ax-2*sx,ay,5*sx,sy);
  g.fillRect(ax,ay-sy,sx,3*sy);
  g.restore();
 };
}
