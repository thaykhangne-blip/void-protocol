// Build small horizontal filmstrips once, while the loader is visible.
// The game loop only selects source rectangles. All art uses nearest-neighbor sampling.
export const frames = 8;
const turn = Math.PI*2;
const colors = ['#ff7628','#65edff','#ffdf38','#73f251','#ff7bd9','#ff304b','#ffc1ea','#ffd472'];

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

function strip(size,paint){
 const sheet=surface(size*frames,size),g=sheet.getContext('2d');
 for(let i=0;i<frames;i++){
  g.save();
  g.translate(size*i,0);
  g.beginPath();
  g.rect(0,0,size,size);
  g.clip();
  paint(g,i,turn*i/frames);
  g.restore();
 }
 return sheet;
}

export function frameNumber(time,rate,reduced=false){
 return reduced ? 0 : Math.floor(time*rate)%frames;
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

function coreFrame(g,base,k,i,t){
 const accent=colors[k],wave=Math.sin(t);
 // Reserve a narrow border for moving pixels outside the armor.
 g.drawImage(base,4,4,56,56);
 if(k===0){
  // Unequal tongues of flame shed rising embers in alternating columns.
  for(let n=0;n<3;n++){
   const x=32+(n-1)*12,y=n===1?15:23;
   for(let j=0;j<8+Math.round(3*Math.sin(t+n));j++){
    const width=Math.ceil((11-j)/3);
    g.fillStyle=j<5?'#fff47b':accent;
    g.fillRect(x+Math.round(2*Math.sin(t+j*.45+n))-width,y-j,width*2,2);
   }
   pixel(g,x+3,y-10-((i+n*3)%8),'#ffb947',2);
  }
 }else if(k===1){
  for(let n=0;n<6;n++){
   const a=n*turn/6;
   const r=25+Math.round(3*Math.sin(t+n));
   spark(g,32+Math.round(Math.sin(a)*r),32-Math.round(Math.cos(a)*r),accent,n%2===i%2?1:2);
  }
 }else if(k===2){
  for(const side of [-1,1]){
   const x=32+side*(23+(i%3));
   for(let j=0;j<14;j++)pixel(g,x+Math.round(3*Math.sin(j+i*2)),19+j*2,j%4?'#fffaa1':accent,2);
  }
 }else if(k===3){
  for(let n=0;n<3;n++){
   const a=t+n*turn/3,x=31+Math.cos(a)*26,y=31+Math.sin(a)*22;
   pixel(g,x,y,'#0a915c',4);
   pixel(g,x+2,y-1,'#aaff4d',3);
   pixel(g,x+4,y-2,'#d9ff8a',2);
  }
 }else if(k===4){
  // The four crystal corners light up in sequence.
  const a=Math.floor(i/2)*turn/4;
  spark(g,32+Math.round(Math.cos(a)*21),32+Math.round(Math.sin(a)*21),'#fff5c3',i%2?2:4);
 }else if(k===5){
  // The pupil contracts and reopens as the blades turn.
  g.fillStyle='#32072a';
  g.fillRect(30,24+Math.round(wave*3),4,16-Math.round(wave*6));
  pixel(g,29,25+wave*3,'#ffed91',2);
 }else if(k===6){
  for(const side of [-1,1]){
   for(let j=0;j<3;j++){
    const x=32+side*(16+j*4),y=29+j*3+Math.round(wave*(j+2));
    g.fillStyle=j===2?'#ff8fbf':'#fff6ff';
    g.fillRect(x-2,y,4,6-j);
   }
   spark(g,32+side*23,21+Math.round(4*wave),accent,2);
  }
 }else{
  for(const side of [-1,1]){
   const x=Math.round(23*Math.cos(t)),y=Math.round(10*Math.sin(t));
   spark(g,32+side*x,32+side*y,'#ffc46c',2);
  }
 }
 // Specular sweep clipped to opaque pixels.
 g.save();
 g.globalCompositeOperation='source-atop';
 g.globalAlpha=.23;
 g.fillStyle='#fff';
 for(let y=0;y<64;y+=2)g.fillRect(i*11-Math.floor(y/2),y,5,2);
 g.restore();
}

export function buildCore(image,index){
 const sprite=tile(image,index);
 const body=strip(64,(g,i,t)=>coreFrame(g,sprite,index,i,t));
 const portrait=surface(64,64);
 drawFrame(portrait.getContext('2d'),body,0,0,0,64);
 return {sprite,portrait,body};
}

export function buildEffects(image,index){
 const projectile=tile(image,index),impact=tile(image,index+8);
 const color=colors[index];
 const shot=strip(48,(g,i,t)=>{
  // Keep the head fixed at x=36. Each two-pixel section of the wake
  // oscillates independently, with sparks traveling toward the tail.
  g.drawImage(projectile,28,0,20,48,28,0,20,48);
  for(let x=0;x<28;x+=2){
   const dy=Math.round((28-x)*.13*Math.sin(t+x*.28));
   g.drawImage(projectile,x,0,2,48,x,dy,2,48);
  }
  for(let n=0;n<3;n++){
   const age=(i+3*n)%8;
   pixel(g,25-age*3,24+(n%2?-1:1)*(5+age),age<3?'#fff':color,age<5?2:1);
  }
  if(i===1||i===5)spark(g,35,22,color,3);
 });
 const hit=strip(48,(g,i,t)=>{
  // A flash, expanding shell and fragments with an increasingly hollow center.
  const size=[12,24,34,39,43,46,48,48][i];
  const half=Math.floor(size/2);
  g.drawImage(impact,24-half,24-half,size,size);
  if(i<2)spark(g,24,24,'#fff6cd',4+i*2);
  if(i>2){
   const hole=(i-2)*4;
   for(let y=-hole;y<=hole;y++){
    const dx=Math.round(Math.sqrt(hole*hole-y*y));
    g.clearRect(24-dx,24+y,2*dx,1);
   }
  }
  for(let n=0;n<10;n++){
   const a=n*turn/10+index*.45+t*.025;
   const r=4+i*2.6+(n%3);
   pixel(g,23+Math.cos(a)*r,23+Math.sin(a)*r,n%3?color:'#fff',i<5?2:1);
  }
 });
 return {shot,hit};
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
