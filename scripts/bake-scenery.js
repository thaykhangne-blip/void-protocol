// Optional offline art tool. The game and its normal build use the checked-in WebPs.
// Install the authoring dependency with npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
import {createRequire} from 'node:module';
import {writeFile,mkdir} from 'node:fs/promises';
import {orbitalScenes,atlas,shardTiles,portraitSky} from '../src/systems/orbitalScenery.js';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');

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

function station(g,id,random){
 const [,,light,shade]=palettes[id];
 g.save();
 g.scale(256/282,256/282);
 if(id===0||id===-1)dock(g,random,light,shade);
 if(id===1)archive(g,random,light,shade);
 if(id===2)garden(g,random,light,shade);
 if(id===3)brokenLens(g,random,light,shade);
 if(id===4)relay(g,random,light,shade);
 g.restore();
}

// Industrial silhouettes follow the limb of the near moon. Leave enough
// dark ground below it to cover a 4:1 portrait viewport at maximum drift.
function city(g,id,random){
 const [,,light,shade]=palettes[id];
 const w=448,unit=256;
 const r=w*1.3+unit*.28;
 g.save();
 g.translate(18+w*.73,56+r);g.rotate(-.13);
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

// Two torn moons have left a stream of mineral dust. Keep the lane above
// the flight path, curving toward the accretion disk in the upper right.
function tidalSky(g,left,top,w,h,random){
 const noise=noiseField(random),image=g.createImageData(w,h),d=image.data;
 const cloud=(x,y)=>noise(x,y)*.48+noise(2*x,2*y)*.26+noise(4*x,4*y)*.15+
  noise(8*x,8*y)*.075+noise(16*x,16*y)*.04-.5;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,i=4*(x+y*w);
  const a=cloud(u*3,v*3),b=cloud(u*6+2*a,5*v-1.5*a);
  const gas=cloud(9*u+b,6*v+1.2*b);
  const edge=clamp(3.2*((u-.53)**2+(v-.5)**2));
  const ribbon=v-(.34+1.42*(u-.56)**2-.97*(u-.56)**3-.25*u*u+.11*u);
  const flow=ribbon+.12*b+.04*gas;
  const plume=cloud(8*u,flow*23+gas*1.4);
  const band=Math.exp(-Math.abs(flow)*9)*clamp(.52+2*plume+.9*gas);
  const rift=clamp(Math.abs(flow-.034+b*.08)*24);
  const rim=Math.exp(-Math.abs(flow+.012)*55)*clamp(.43+plume*1.6);
  // Fine braids of hot dust follow a smoother path than the cold gas.
  const thread=flow*.23+ribbon*.77+.009*sin(28*u)+.034;
  const spark=Math.exp(-Math.abs(thread)*132)*clamp(.48+1.9*gas+.75*plume);
  const warm=(band*(.25+.85*rift)+rim*.7+spark*.6)*(.47+.55*edge);
  const cool=edge*clamp(.46+1.8*b+.6*a)*(.47+.53*cos(9*v+5*u+2*gas));
  const grit=(random()-.5)*(2+warm*29+cool*9);
  d[i]=3+warm*153+cool*32+grit;
  d[i+1]=5+warm*(108+33*rim+35*spark)+cool*42+grit;
  d[i+2]=13+warm*(51+58*rim+59*spark)+cool*82+grit;
  d[i+3]=255;
 }
 g.putImageData(image,left,top);
 for(let i=0;i<Math.round(w*h/67);i++){
  const x=left+2+floor(random()*(w-4)),y=top+2+floor(random()*(h-4));
  g.fillStyle=i%3?'#c1d5ff':'#fff0bb';
  g.globalAlpha=.09+random()**4*.45;
  g.fillRect(x,y,1,1);
  if(i%97===0){
   g.globalAlpha=.2;g.fillRect(x-1,y,3,1);g.fillRect(x,y-2,1,5);
  }
 }
 g.globalAlpha=1;
}

// Cut individual basalt shards from irregular planes. Sample the relief in
// the direction of the light for a chipped rim and deep cast shadows. All
// noise, surface carving and lighting are evaluated here, never in combat.
function moonShard(g,[left,top,size],index,random){
 const noise=noiseField(random),image=g.createImageData(size,size),d=image.data;
 const heights=new Float32Array(size*size).fill(-2);
 const planes=Array.from({length:26},(_,i)=>{
  const a=i*2.4,z=.16+random()*.84;
  return [cos(a),sin(a),z,.46+random()*.38];
 });
 const tilt=random()*PI,dx=cos(tilt),dy=sin(tilt),aspect=1.05+random()*.58;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=2*x/size-1,v=2*y/size-1;
  const p=(u*dx+v*dy)*aspect,q=v*dx-u*dy;
  const ridge=noise(p*8,q*5)-.5,grit=noise(p*32,q*23)-.5;
  const warp=(noise(p*3,q*3)-.5)*.25+ridge*.09+grit*.04;
  let z=1;
  for(const [nx,ny,nz,k] of planes)z=Math.min(z,(k-p*nx-q*ny+warp)/nz);
  const fault=Math.abs(noise(p*3.4+ridge*.16,q*2.7+grit*.08)-.5);
  if(z>0&&Math.hypot(p,q)<.91+warp){
   heights[y*size+x]=z-.11*clamp(1-fault*32)+ridge*.07+grit*.025;
  }
 }
 const sx=index%2?-1:1;
 for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){
  const k=y*size+x,z=heights[k];
  if(z===-2)continue;
  const slope=(z-heights[k+sx]+z-heights[k-size])*size*.25;
  let shade=1;
  for(let j=2;j<size*.4;j+=2){
   const xx=x+j*sx,yy=y-Math.round(.65*j);
   if(xx<0||xx>=size||yy<0)break;
   if(heights[yy*size+xx]>z+j*.45/size){shade=.12;break;}
  }
  const light=clamp((slope+.2)*.6)*shade;
  const rim=heights[k+sx]===-2||heights[k-size]===-2;
  const cold=clamp(.39-.4*slope)*(.3+noise(x*.08,y*.08));
  const heat=Math.round(light*5)/5*(.30+random()*.33)+(rim ? .60 : 0);
  d[k*4]=5+21*cold+190*heat;
  d[k*4+1]=7+27*cold+137*heat+52*heat**3;
  d[k*4+2]=15+46*cold+76*heat+74*heat**3;
  d[k*4+3]=255;
 }
 g.putImageData(image,left,top);
}

const output=new URL('../assets/pixel/orbits/',import.meta.url);
await mkdir(output,{recursive:true});
for(const [key,{name,shards}] of Object.entries(orbitalScenes)){
 const id=key==='survival'?4:Number(key);
 const random=generator(1031+id*47);
 const page=createCanvas(atlas.width,atlas.height);
 const g=page.getContext('2d');
 if(shards){
  const seed=1266;
  tidalSky(g,0,0,atlas.width,atlas.skyHeight,generator(seed));
  tidalSky(g,...portraitSky,generator(seed));
  const rockRandom=generator(554944718);
  shardTiles.forEach((tile,i)=>moonShard(g,tile,i,rockRandom));
 }else{
  nebula(g,atlas.width,atlas.skyHeight,id,random);
  g.save();
  g.translate(atlas.stationWidth/2,atlas.skyHeight+atlas.stationHeight/2);
  station(g,id,random);
  g.restore();
  g.translate(0,atlas.skyHeight+atlas.stationHeight);
  city(g,id,random);
 }
 const bytes=await page.encode('webp',92);
 await writeFile(new URL(name+'.webp',output),bytes);
 console.log(name,bytes.length);
}

// A 320px wide accretion disk with a 54px shadow radius. Trace the
// far side above and below the horizon and keep the near stream in front.
function hollowSun(){
 const canvas=createCanvas(320,200),g=canvas.getContext('2d');
 const image=g.createImageData(320,200),data=image.data;
 const random=generator(5532);
 const exp=Math.exp,abs=Math.abs;
 for(let y=0;y<200;y++)for(let x=0;x<320;x++){
  const dx=x-159.5,dy=y-99.5;
  const u=dx*.9922-dy*.1247,v=dy*.9922+dx*.1247;
  const r=Math.hypot(u,v),a=Math.atan2(v,u),i=(x+320*y)*4;
  const wide=clamp((158-abs(u))/49);
  const corona=exp(-abs(r-55)/13);
  const photon=exp(-abs(r-54.4)*1.27);
  // The outer side of the disk is sheared into many thin, uneven bands.
  const lensed=Math.hypot(u,v*(v<0?.86:1.47));
  const bend=lensed+1.1*sin(a*5)+.3*cos(a*19);
  const arc=exp(-abs(lensed-61)/8.5)*(.54+.22*cos(bend*1.52)+.16*sin(bend*3.72+a));
  const stream=v-7+u*u*.00049;
  const threads=(.75+.2*sin(stream*2+u*.04)+.09*sin(stream*4-.08*u));
  const disk=wide*(exp(-abs(stream)/6)*threads+.44*exp(-abs(stream-1.2)*1.4));
  const light=clamp(.74-u*.003+.23*sin(a*3.1));
  const outside=r>=54;
  const dust=(random()-.5)*.16;
  const halo=outside?corona*.26+arc*(.95+dust):.02;
  const k=(outside?halo*light+photon*.98:photon*.57)+disk*(1.18+dust-u*.002);
  const veil=clamp((100-abs(dy))/13)*wide;
  data[i]=6+246*Math.min(1,k*1.32);
  data[i+1]=5+238*Math.min(1,k*1.17);
  data[i+2]=2+126*Math.min(1,k*.9)+121*clamp((k-.68)*2.2);
  data[i+3]=255*veil*(outside?clamp(k*6):1);
 }
 g.putImageData(image,0,0);
 return canvas;
}
await writeFile(new URL('../hollow-sun.webp',output),await hollowSun().encode('webp',100));
