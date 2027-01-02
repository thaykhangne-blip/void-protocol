// The three faces are 64px instrument displays over the comms atlas.
// Frame zero holds the authored expression. No clocks run on the portrait.
function pixels(g,color,x,y,w,h){
 g.fillStyle=color;
 g.fillRect(x,y,w,h);
}

function eyes(g,x,y,gap,mood,frame,color){
 const blink=frame>0&&frame%23===11;
 const lift=frame>0&&frame%8===2?-1:0;
 for(const side of [-1,1]){
  const cx=side<0?x:x+gap;
  if(blink){
   pixels(g,color,cx-3,y,6,1);
  }else if(mood==='warm'){
   pixels(g,color,cx-2,y-2+lift,4,2);
   for(const d of [-3,1])pixels(g,color,cx+d,y+lift,2,3);
  }else if(mood==='dry'){
   pixels(g,color,cx-3,y+(side===-1?-2:1),6,2);
   if(side===-1)pixels(g,color,cx-1,y,2,2);
  }else if(mood==='alarmed'){
   pixels(g,color,cx-3,y-4,6,8);
   pixels(g,color,cx-2,y-5,4,10);
   pixels(g,'#07102a',cx-1,y-2,2,4);
  }else if(mood==='worried'||mood==='angry'){
   const slant=mood==='worried'?1:-1;
   for(let i=-1;i<=1;i++)pixels(g,color,cx+2*i-1,y-3+side*i*slant+lift,2,2);
   pixels(g,color,cx-1,y+lift,2,3);
  }else{
   pixels(g,color,cx-2,y-4+lift,4,8);
   pixels(g,'#e1ffff',cx-1,y-4+lift,2,2);
  }
 }
}

function assistant(g,mood,frame,level){
 const color=mood==='alarmed'?'#ffb45e':mood==='angry'?'#ff808c':'#45ffe4';
 pixels(g,'#060a20',13,25,21,13);
 pixels(g,'#060a20',16,37,13,6);
 eyes(g,16,32,14,mood,frame,color);
 if(level){
  const w=level===3?6:8;
  pixels(g,color,23-w/2,40-Math.floor(level/2),w,level+1);
  if(level>1)pixels(g,'#065b77',24-w/2,40,w-2,level-1);
 }else if(mood==='warm'||mood==='worried'){
  const dy=mood==='warm'?-1:1;
  pixels(g,color,20,40,5,1);
  for(const x of [19,25])pixels(g,color,x,40+dy,1,1);
 }else if(mood==='alarmed'){
  pixels(g,color,21,39,3,3);
 }else pixels(g,color,20,40,6,1);
 if(level>=2){
  pixels(g,'#d9ffff',51,3,4,3);
  pixels(g,color,47,4,3,1);
  pixels(g,color,56,4,3,1);
 }
}

function explorer(g,mood,frame,level){
 const color=mood==='angry'?'#ff9255':mood==='alarmed'?'#fff1a3':'#69faff';
 // The helmet stays sealed. Recess the eye display inside the curved glass.
 pixels(g,'#05132b',30,22,21,14);
 pixels(g,'#071f40',32,20,18,2);
 pixels(g,'#071f40',36,18,11,2);
 pixels(g,'#0b345c',31,22,4,1);
 for(let i=0;i<4;i++)pixels(g,'#167295',32-i,23+i,2,1);
 eyes(g,36,29,11,mood,frame,color);
 for(let i=0;i<5;i++){
  const h=level?1+(level*3+frame+i*2)%3:1;
  pixels(g,level?color:'#267595',36+i*2,38-h,1,h);
 }
 if(level){
  pixels(g,'#f5fffa',12,20,3,1);
  pixels(g,color,12,23,4,1);
  pixels(g,'#ffab49',9,9-level,2,level);
 }
}

function corporate(g,mood,frame,level){
 // V-Corp speaks through the red chevron. The entire mask stays faceless.
 const depth={calm:10,dry:4,angry:14,warm:7,worried:8,alarmed:12}[mood]??10;
 const red=mood==='warm'?'#ff755e':'#ff183a';
 for(let i=0;i<15;i++){
  const t=i/14;
  for(const side of [-1,1]){
   const x=side<0?31-i:32+i;
   const skew=mood==='dry'?side*2:mood==='worried'?-side:0;
   const y=28-Math.round((depth+skew)*t)+Math.round(level*(1-t));
   const h=(mood==='angry'?6:4)-Math.floor(t*3);
   const top=25-Math.round(9*t);
   pixels(g,'#0c0614',x,top,1,10);
   pixels(g,'#74112b',x,y-1,1,h+2);
   pixels(g,red,x,y,1,h);
   if(frame&&i===(frame*2)%15)pixels(g,'#ffe8dc',x,y,1,h);
   if(mood==='alarmed')pixels(g,'#ff8d64',x,y-4,1,1);
  }
 }
 if(level)for(let i=-2;i<=2;i++){
  const h=1+(level+Math.abs(i)+frame)%4;
  pixels(g,red,31+2*i,39-h,1,h);
 }
}

export function paintSpeaker(g,line,frame){
 g.clearRect(0,0,64,64);
 const char=line.text[(frame-1)*4]||'';
 const level=frame&&/[\p{L}\p{N}]/u.test(char)?[2,1,3,1,2,3,1][frame%7]:0;
 const draw=line.speaker==='I.D.G.A.F.'?assistant:line.speaker==='CLEANER'?explorer:corporate;
 draw(g,line.expression,frame,level);
}
