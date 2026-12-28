// Build small horizontal filmstrips once, while the loader is visible.
// The game loop only selects source rectangles. Downsample small moving sprites during preload.
export const frames = 8;
const turn = Math.PI*2;
const colors = ['#ff7628','#65edff','#ffdf38','#73f251','#ff7bd9','#ff304b','#ffc1ea','#ede3a0'];

function surface(width,height){
 const c=document.createElement('canvas');
 c.width=width;
 c.height=height;
 c.setAttribute('aria-hidden','true');
 c.getContext('2d').imageSmoothingEnabled=false;
 return c;
}

function pixel(g,x,y,color,r=1){
 g.fillStyle=color;
 g.fillRect(Math.round(x),Math.round(y),r,r);
}

function spark(g,x,y,color,s){
 g.fillStyle=color;
 g.fillRect(x,y-s,1,2*s+1);
 g.fillRect(x-s,y,2*s+1,1);
 pixel(g,x,y,'#fff');
}

function strip(size,paint,count=frames){
 const sheet=surface(size*count,size),g=sheet.getContext('2d');
 for(let i=0;i<count;i++){
  g.save();
  g.translate(size*i,0);
  g.beginPath();
  g.rect(0,0,size,size);
  g.clip();
  paint(g,i,turn*i/count);
  g.restore();
 }
 return sheet;
}

export function frameNumber(time,rate,reduced=false,count=frames){
 return reduced ? 0 : Math.floor(time*rate)%count;
}

export function drawFrame(ctx,sheet,frame,x,y,w,h=w){
 const side=sheet.height;
 ctx.drawImage(sheet,side*frame,0,side,side,x,y,w,h);
}

function tile(image,i,columns=4){
 const s=image.naturalWidth/columns;
 const c=surface(s,s);
 c.getContext('2d').drawImage(image,i%columns*s,Math.floor(i/columns)*s,s,s,0,0,s,s);
 return c;
}

// These frames are made from the 128px jewel tiles. Keep the full detail in
// the selector, and filter once for the much smaller rotating combat bodies.
export const coreFrames=16;
export const effectFrames=12;

function shine(g,x,y,color,length){
 if(length<.6)return;
 const radius=Math.round(length);
 g.save();
 g.globalAlpha*=Math.min(1,length/2);
 x=Math.round(x);y=Math.round(y);
 g.fillStyle=color;
 g.fillRect(x,y-radius,1,radius*2+1);
 g.fillRect(x-radius,y,radius*2+1,1);
 g.fillStyle='#fff';
 if(radius>=4)g.fillRect(x-1,y-1,3,3);
 else g.fillRect(x,y,1,1);
 g.restore();
}

function coreFrame(g,base,k,t){
 const wave=Math.sin(t),accent=colors[k];
 if(k===0){
  // The flame tips sway above a stationary setting.
  for(let y=0;y<40;y++){
   const dx=Math.round(4*(1-y/40)*Math.sin(t*2+y*.16));
   g.drawImage(base,0,y,128,1,dx,y,128,1);
  }
  g.drawImage(base,0,40,128,88,0,40,128,88);
 }else if(k===6){
  // Feather tips rise while the pendant and the wing roots stay still.
  for(let x=0;x<128;x+=2){
   const d=Math.max(0,(Math.abs(x-63.5)-27)/36);
   const dy=Math.round(10*d*Math.sin(t-d));
   g.drawImage(base,x,0,2,128,x,dy,2,128);
  }
 }else{
  g.drawImage(base,0,0);
 }
 // A narrow moving reflection follows the facets, never crossing empty space.
 if(k!==7){
  g.save();
  g.globalCompositeOperation='source-atop';
  const sweep=Math.round(190*t/turn)-16;
  const reflection=g.createLinearGradient(sweep-8,0,sweep+6.4,4.8);
  reflection.addColorStop(0,'#fffbe500');
  reflection.addColorStop(.5,'#fffbe5');
  reflection.addColorStop(1,'#fffbe500');
  g.fillStyle=reflection;
  g.globalAlpha=.22;
  g.fillRect(0,0,128,128);
  g.restore();
 }

 if(k===0){
  for(let n=0;n<4;n++){
   const u=(t/turn+n*.25)%1;
   const x=64+(n%2?1:-1)*(27+n*3)+Math.sin(t*2+n)*4;
   shine(g,x,44-u*39,'#ffaf44',2.5*Math.sin(u*Math.PI));
  }
  shine(g,63,77-4*wave,'#ffd651',4+3*wave);
 }else if(k===1){
  // Highlights run from the hub out to alternating ice tips.
  for(let n=0;n<6;n++){
   const a=n*turn/6,phase=(t/turn+(n%2)*.5)%1;
   const r=23+phase*34;
   shine(g,64+Math.sin(a)*r,64-Math.cos(a)*r,accent,5*Math.sin(phase*Math.PI));
  }
 }else if(k===2){
  for(const side of [-1,1]){
   const u=(t/turn+(side===1?.5:0))%1;
   const a=(u-.5)*1.5;
   shine(g,64+side*51*Math.cos(a),64+51*Math.sin(a),'#ffe37d',5*Math.sin(u*Math.PI));
  }
  shine(g,65+wave*15,62-wave*13,'#ffe990',4+2*Math.sin(t*2));
 }else if(k===3){
  // Fireflies emerge between the leaves, then fade at the edge.
  for(let n=0;n<5;n++){
   const u=(t/turn+n/5)%1,a=n*turn/5+Math.sin(t+n)*.17;
   const r=38+20*u;
   shine(g,64+Math.cos(a)*r,64+Math.sin(a)*r,accent,3.5*Math.sin(u*Math.PI));
  }
 }else if(k===4){
  const hues=['#ffb2f7','#a0fffa','#ffc17d','#b5ffbc'];
  for(let n=0;n<4;n++){
   const a=n*turn/4,phase=(t/turn+n/4)%1;
   const dx=11+29*phase,dy=dx-51;
   shine(g,64+dx*Math.cos(a)-dy*Math.sin(a),64+dy*Math.cos(a)+dx*Math.sin(a),hues[n],5*Math.sin(phase*Math.PI));
  }
  shine(g,64,64,'#ffb8ef',5+4*wave);
 }else if(k===5){
  // A sharp pupil and red glints on the four blade edges.
  for(let n=0;n<4;n++){
   const a=n*turn/4-.55+.35*wave;
   shine(g,64+47*Math.cos(a),64+47*Math.sin(a),accent,2+1.8*Math.sin(t+n));
  }
  shine(g,64,64,'#ff963e',5+3*wave);
 }else if(k===6){
  shine(g,64+24*Math.cos(t),23+5*Math.sin(t),'#ffcf80',4);
  shine(g,64,111,'#ffc5fa',3+2.5*wave);
  shine(g,64,59,accent,4-3*wave);
 }else{
  // Aether's black center stays dark as the foreground disk rotates.
  for(let i=0;i<8;i++){
   const a=t*(i%2?1:2)+i*turn/8;
   const x=53*Math.cos(a),y=7*Math.sin(a);
   if(y<0&&Math.abs(x)<32)continue;
   shine(g,64+x,79+y-.13*x,'#ffeeb0',2.7+.9*Math.sin(t+i));
  }
  for(let i=0;i<12;i++){
   const phase=(t/turn+i/12)%1;
   const a=i*2.4+phase*2.7,r=55-19*phase;
   pixel(g,64+Math.cos(a)*r,64+Math.sin(a)*r,i%3?'#c3b15d':'#fffde4',i%4?1:2);
  }
 }
}

function minify(sheet,side){
 const output=surface(side*sheet.width/sheet.height,side);
 const g=output.getContext('2d');
 g.imageSmoothingEnabled=true;
 g.imageSmoothingQuality='medium';
 g.drawImage(sheet,0,0,output.width,side);
 return output;
}

export function buildCore(image,index){
 const base=tile(image,index);
 const preview=strip(base.height,(g,i,t)=>coreFrame(g,base,index,t),coreFrames);
 const body=minify(preview,48);
 const sprite=minify(base,40);
 const portrait=surface(base.width,base.height);
 drawFrame(portrait.getContext('2d'),preview,0,0,0,portrait.width);
 return {sprite,portrait,body,preview};
}

// Centers of the bright leading facets in the eight 80px projectile tiles.
// Movement bends only the wakes. The leading point stays on the hit position.
const heads=[66,66,65,67,64,65,61,66];
// Separate each impact into eight transparent sectors at load time. Combat
// animates them independently around the contact point, without per-frame clips.
function splitImpact(impact){
 return strip(80,(g,i,angle)=>{
  g.beginPath();
  g.moveTo(40,40);
  g.arc(40,40,58,angle-turn/16,angle+turn/16);
  g.clip();
  g.drawImage(impact,0,0);
 },8);
}

export function buildEffects(image,index,signature=false){
 const projectile=tile(image,index),impact=tile(image,index+8);
 const color=colors[index],head=heads[index];
 const wake=strip(80,(g,i,t)=>{
  const hinge=head-12;
  for(let x=0;x<hinge;x+=3){
   const bend=(hinge-x)/hinge;
   const dy=Math.round(bend*(index===1?1:4)*Math.sin(t+x*.11));
   const width=Math.min(3,hinge-x);
   g.drawImage(projectile,x,0,width,80,x,dy,width,80);
  }
  g.drawImage(projectile,hinge,0,80-hinge,80,hinge,0,80-hinge,80);
  for(let n=0;n<3;n++){
   const u=(i/effectFrames+n/3)%1;
   const y=40+(n%2?-1:1)*(4+u*8+Math.cos(t+n)*3);
   shine(g,head-u*51,y,color,2*Math.sin(u*Math.PI));
  }
  if(index===7)shine(g,head+7*Math.cos(t),40+7*Math.sin(t),color,2.3);
  else shine(g,head,40,'#fffade',1.7+1.6*Math.sin(t));
 },effectFrames);
 if(signature)return {shot:minify(wake,48),pieces:splitImpact(impact),anchor:head/80};
 const hit=strip(80,(g,i)=>{
  const u=i/(effectFrames-1);
  // Open quickly and let individual fragments outlive the bright center.
  const size=2*Math.round(7+33*(1-(1-u)**3));
  const offset=40-size/2;
  g.imageSmoothingEnabled=true;
  g.drawImage(impact,offset,offset,size,size);
  if(i<4&&index!==7)shine(g,40,40,'#fff6cb',8-i);
  if(i>=3){
   const edge=(u-.2)*53;
   const fade=g.createRadialGradient(40,40,0,40,40,edge+6);
   fade.addColorStop(0,'#000');
   fade.addColorStop(Math.max(0,(edge-6)/(edge+6)),'#000');
   fade.addColorStop(1,'transparent');
   g.globalCompositeOperation='destination-out';
   g.fillStyle=fade;
   g.fillRect(0,0,80,80);
   g.globalCompositeOperation='source-over';
  }
  for(let n=0;n<7;n++){
   const a=n*turn/7+index*.45+u*(index===5?.72:.18);
   const r=7+(31-n%3*3)*Math.sqrt(u);
   shine(g,40+Math.cos(a)*r,40+Math.sin(a)*r,color,(1.5+n%3*.5)*Math.sin((.8*u+.075*(n%3))*Math.PI));
  }
 },effectFrames);
 return {shot:minify(wake,48),hit,anchor:head/80};
}

export const droneRoles=['chaser','runner','shooter','tank','hunter','artillery','rammer','warden'];
export function buildDrones(image){
 return new Map(droneRoles.map((role,k)=>{
  const base=tile(image,k);
  const body=strip(32,(g,i,t)=>{
   // Cycle engine exhaust and articulate the outer armor independently.
   const lift=Math.round(Math.sin(t)*(k===4?3:1));
   for(const x of [9,21]){
    const len=2+(i+x)%4;
    g.fillStyle='#ff4459';g.fillRect(x,22,2,len+2);
    g.fillStyle='#ffdc81';g.fillRect(x,22,1,len);
   }
   g.drawImage(base,0,0,8,32,0,lift,8,32);
   g.drawImage(base,8,0,16,32,8,0,16,32);
   g.drawImage(base,24,0,8,32,24,lift,8,32);
   if(i===4||i===5)spark(g,16,k===7?15:14,'#ff405a',1);
  });
  return [role,body];
 }));
}

// Top row contains champions, bottom row contains the same worlds' final bosses.
// Keep the head and hit center fixed. Wings lift progressively toward the tips.
export function buildBosses(image){
 const lights=['#ffbc54','#8cffff','#c2ff67','#ff8efe'];
 return Array.from({length:8},(_,index)=>{
  const base=tile(image,index),final=index>=4,accent=lights[index%4];
  return strip(64,(g,i,t)=>{
   for(let x=0;x<64;x+=2){
    const distance=Math.max(0,Math.abs(x-31)-11)/20;
    const lift=Math.round(distance*(final?5:3)*Math.sin(t-distance*.75));
    g.drawImage(base,x,0,2,64,x,lift,2,64);
   }
   if(final){
    // Each eye has a pulsing pupil and counter-orbiting motes.
    spark(g,32,31,accent,2+Math.round(Math.sin(t)));
    for(const side of [-1,1]){
     pixel(g,31+side*5*Math.cos(t),31+side*5*Math.sin(t),accent,2);
    }
   }else{
    for(const side of [-1,1]){
     const age=(i+(side===1?4:0))%8;
     const x=31+side*(24+Math.round(Math.sin(t)*3));
     spark(g,x,44-age*4,accent,age<3?2:1);
    }
   }
  });
 });
}

// Draw the well at low resolution. Far arcs pass behind the disk and the
// nearer stream crosses in front, leaving the collision center clearly visible.
export function buildWell(accent){
 return strip(64,(g,i,t)=>{
  function disk(front){
   for(let layer=0;layer<3;layer++){
    const rx=21+layer*4,ry=5+layer*1.5;
    for(let p=0;p<106;p++){
     const a=p*turn/106, x=rx*Math.cos(a),y=ry*Math.sin(a);
     if((y>=0)!==front)continue;
     const glint=(p+106-i*2+layer*5)%27;
     if(glint>22&&layer===2)continue;
     const color=glint<4?'#fff9d5':layer===2?'#7460c0':accent;
     pixel(g,31+x,31+y-x*.25,color,layer===1?2:1);
    }
   }
  }
  disk(false);
  for(let y=-14;y<=14;y++){
   const w=Math.round(Math.sqrt(196-y*y));
   g.fillStyle='#06041a';
   g.fillRect(32-w,32+y,w*2+1,1);
  }
  for(let p=0;p<140;p++){
   const a=turn*p/140;
   const x=14*Math.cos(a),y=14*Math.sin(a);
   pixel(g,31+x,31+y,Math.sin(a*3+t)>.2?'#fffada':accent,2);
   if((p+i*3)%35<18)pixel(g,32+x*1.22,32+y*1.22,accent);
  }
  disk(true);
 });
}
