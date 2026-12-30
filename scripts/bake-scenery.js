// Optional offline art tool. The game and its normal build use the checked-in WebPs.
// Install the authoring dependency with npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {orbitalScenes,atlas,shardTiles,portraitSky} from '../src/render/world/orbitalScenery.js';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');

const palettes={
 '-1':[[18,42,79],[30,92,117],'#5796b8','#255071'], // training yard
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
 if(id===-1)dock(g,random,light,shade);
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
function tidalSky(g,left,top,w,h,random,id){
 const colors=[
  [[202,73,31],[89,33,83]],[[60,174,212],[52,69,157]],
  [[72,184,124],[18,106,137]],[[168,77,205],[79,47,166]]
 ][id];
 const noise=noiseField(random),image=g.createImageData(w,h),d=image.data;
 const cloud=(x,y)=>noise(x,y)*.48+noise(2*x,2*y)*.26+noise(4*x,4*y)*.15+
  noise(8*x,8*y)*.075+noise(16*x,16*y)*.04-.5;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,i=4*(x+y*w);
  const a=cloud(u*3,v*3),b=cloud(u*6+2*a,5*v-1.5*a);
  const gas=cloud(9*u+b,6*v+1.2*b);
  const edge=clamp(3.2*((u-.53)**2+(v-.5)**2));
  let ribbon;
  switch(id){
   case 0:ribbon=v-.27-.85*(u-.72)**2+.06*sin(8*u);break;
   case 1:ribbon=v-.16-.61*u-.13*sin(5*u);break;
   case 2:ribbon=v-.8+.6*u+.12*sin(7*u);break;
   case 3:ribbon=v-.3-.35*sin(3.8*u+.9);break;
   default:ribbon=v-(.34+1.42*(u-.56)**2-.97*(u-.56)**3-.25*u*u+.11*u);
  }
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
  if(colors){
   const [gasColor,skyColor]=colors;
   const mist=warm*(.5+edge*.68)+spark*.18;
   for(let c=0;c<3;c++)d[i+c]=[3,6,16][c]+mist*gasColor[c]+cool*skyColor[c]*.62+grit;
  }else{
   d[i]=3+warm*153+cool*32+grit;
   d[i+1]=5+warm*(108+33*rim+35*spark)+cool*42+grit;
   d[i+2]=13+warm*(51+58*rim+59*spark)+cool*82+grit;
  }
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

// Light a small, battered satellite from the direction of the primary.
// A grazing light picks out the fractured crust and the thin sunward rim.
function satellite(g,[left,top,size],id,random){
 const image=g.createImageData(size,size),d=image.data,noise=noiseField(random);
 const color=[[246,107,49],[124,202,255],[91,236,183],[205,120,255]][id];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(2*x/size-1)*1.26,v=(2*y/size-1)*1.26;
  const radius=Math.hypot(u,v),z=Math.sqrt(Math.max(0,1-radius*radius)),i=4*(y*size+x);
  const light=clamp(.86*u-.34*v-.42*z);
  const ridges=noise(4*u+z*2,4*v+z)+noise(14*u,14*v)*.3;
  const heat=Math.abs(ridges-.58);
  const relief=(.2+noise(17*u,18*v)*.43+random()*.12)*ridges;
  const rim=Math.exp(-Math.abs(1-radius)*54);
  const lava=id===0?clamp(1-heat*36)*.65:0;
  const intensity=light*(relief+rim*.7)+.28*rim+lava;
  for(let c=0;c<3;c++)d[i+c]=[4,7,16][c]+color[c]*(intensity+.056*relief);
  d[i+3]=radius<=1?255:255*Math.exp(-(radius-1)*20)*light;
 }
 g.putImageData(image,left,top);
}

// Cut individual basalt shards from irregular planes. Sample the relief in
// the direction of the light for a chipped rim and deep cast shadows. All
// noise, surface carving and lighting are evaluated here, never in combat.
function moonShard(g,[left,top,size],index,random,id){
 const tint=[[1.25,.66,.43],[.61,1.2,2.4],[.62,1.34,1.44],[1,.79,2.45]][id];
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
  if(tint)for(let c=0;c<3;c++)d[k*4+c]*=tint[c];
  d[k*4+3]=255;
 }
 g.putImageData(image,left,top);
}

// Integrate a few mineral outcrops into the distant belt. A cool shadow
// and a grazing highlight keep them distinct from the live, bright hazards.
function outcrop(g,minerals,[left,top,size],id,index){
 const tile=createCanvas(size,size),layer=tile.getContext('2d');
 layer.translate(size/2,size/2);
 layer.rotate(index===1?-.38:.67);
 layer.scale(index===1?1:-1,index===1?.87:.75);
 const span=size*.88;
 layer.drawImage(minerals,96*id,0,96,96,-span/2,-span/2,span,span);
 const pixels=layer.getImageData(0,0,size,size),d=pixels.data;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=4*(x+y*size);
  const u=(x-y)/size*(index===1?-1:1);
  const light=.095+.55*clamp(.36+u);
  for(let c=0;c<3;c++)d[k+c]=d[k+c]*light+[4,7,19][c];
 }
 g.putImageData(pixels,left,top);
}

const minerals=await loadImage(await readFile(new URL('../assets/pixel/hazards.webp',import.meta.url)));
const output=new URL('../assets/pixel/orbits/',import.meta.url);
await mkdir(output,{recursive:true});
for(const [key,{name,shards}] of Object.entries(orbitalScenes)){
 const id=key==='survival'?4:Number(key);
 const random=generator(1031+id*47);
 const page=createCanvas(atlas.width,atlas.height);
 const g=page.getContext('2d');
 if(shards){
  const seed=1266+(id-4)*129;
  tidalSky(g,0,0,atlas.width,atlas.skyHeight,generator(seed),id);
  tidalSky(g,...portraitSky,generator(seed),id);
  const rockRandom=generator(554944718+(id-4)*97);
  shardTiles.forEach((tile,i)=>{
   if(i===0&&id!==4)satellite(g,tile,id,rockRandom);
   else if(id!==4&&(i===1||i===4))outcrop(g,minerals,tile,id,i);
   else moonShard(g,tile,i,rockRandom,id);
  });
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

// A tilted disk viewed nearly edge-on. The far stream is lensed around
// both sides of a 72px shadow. The near stream crosses in front of it.
function hollowSun(){
 const w=480,h=304,surface=createCanvas(w,h),g=surface.getContext('2d');
 const img=g.createImageData(w,h),data=img.data;
 const random=generator(537),noise=noiseField(random);
 const {exp,abs,hypot,atan2}=Math;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const dx=x-w/2+.5,dy=y-h/2+.5;
  const u=dx*cos(.29)-dy*sin(.29),v=dx*sin(.29)+dy*cos(.29);
  const r=hypot(u,v),a=atan2(v,u),i=4*(x+y*w);
  const streak=(p,q)=>{
   const swirl=noise(q*.021,p*.19)*2+noise(q*.044,p*.38);
   return .22+.52*noise(q*.009,p*.68+swirl)+.24*sin(p*1.32+swirl+q*.025)+random()*.15;
  };
  const bend=hypot(u,v*(v<0?.84:1.12))+.8*sin(a*5);
  const halo=exp(-abs(r-73)/26)*(.42+.4*noise(5*cos(a),5*sin(a)));
  const arc=exp(-abs(bend-89)/10)*streak(bend,74*a);
  const taper=smooth(clamp((232-abs(u))/89)),wide=1+abs(u)*.0018;
  const lane=(v-13+u*u*.00034)/wide;
  const disk=taper*(exp(-abs(lane)/8)*streak(lane,u)*1.38+
   .58*exp(-abs(lane-1)/1.5)+.22*exp(-abs(lane+9)/2));
  const photon=exp(-abs(r-72.6)*1.52);
  const doppler=1.06-.34*Math.tanh(u/60);
  const mass=(r>72 ? (.28*halo+arc+.16*exp(-abs(r-79)/3))*doppler : 0);
  const k=mass+photon*1.13+disk*doppler;
  const fade=smooth(clamp((w/2-abs(dx))/28))*smooth(clamp((h/2-abs(dy))/34));
  data[i]=2+253*clamp(k*1.82);
  data[i+1]=2+252*clamp(k*1.29);
  data[i+2]=8+244*clamp(k*.64+clamp(k-.65)*.72)+halo*18;
  data[i+3]=255*fade*(r<=72?1:clamp(k*5+halo*.45));
 }
 g.putImageData(img,0,0);
 return surface;
}
await writeFile(new URL('../hollow-sun.webp',output),await hollowSun().encode('webp',95));
