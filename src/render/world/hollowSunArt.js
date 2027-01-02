const tau=Math.PI*2;
let sunImage;
export function releaseSun(){
 if(!sunImage)return;
 sunImage.onload=null;
 sunImage.removeAttribute('src');
 sunImage=null;
}
export function loadSun(invalidate){
 if(!sunImage){
  sunImage=new Image();
  sunImage.decoding='async';
  sunImage.onload=invalidate;
  sunImage.src=new URL('../../../assets/pixel/hollow-sun.webp?v=2',import.meta.url).href;
 }
 return sunImage;
}

// Match the physical radius of the shadow, including during collapse.
// Faster inner orbits shear past the slower material on the outer edge.
export function drawHollowSun(g,image,x,y,r,t,phase=1){
 g.save();
 g.translate(Math.round(x),Math.round(y));
 g.scale(r/72,r/72);
 g.imageSmoothingEnabled=false;
 if(image?.naturalWidth&&image.complete){
  g.drawImage(image,-240,-152,480,304);
 }else{
  g.fillStyle='#03030a';g.strokeStyle='#ffefba';g.lineWidth=3;
  g.beginPath();g.arc(0,0,72,0,tau);g.fill();g.stroke();
  g.strokeStyle='#f5c56b';g.lineWidth=6;
  g.beginPath();g.ellipse(0,0,168,18,-.29,0,tau);g.stroke();
 }
 g.rotate(-.29);
 const opacity=g.globalAlpha;
 for(let i=0;i<56+phase*8;i++){
  const orbit=83+(i*47%131),a=i*2.4+t*1.32*(88/orbit)**1.5;
  const sx=Math.round(orbit*Math.cos(a)),sy=Math.sin(a);
  const py=sy<0?sy*orbit*.18:13-sx*sx*.00034+sy*(i%19-9);
  if(sy<0&&sx*sx+py*py<76*76)continue;
  g.globalAlpha=opacity*(.17+.53*Math.abs(sy));
  g.fillStyle=i%4?'#ffdb88':'#fffef1';
  g.fillRect(sx,Math.round(py),1+Math.floor(Math.abs(sy)*(2+i%9)),1);
 }
 for(let i=0;i<8+phase*2;i++){
  const a=t*(.41+i*.046)+i*2.4;
  g.globalAlpha=opacity*(.24+.23*Math.cos(a*2));
  g.strokeStyle=i%3?'#ffeead':'#fff';
  g.lineWidth=i%3===0?1.7:1;
  g.beginPath();
  g.ellipse(0,0,82+i%5*3,97+i%5*3,0,Math.PI+Math.acos(Math.cos(a))*.86,Math.PI+.26+Math.acos(Math.cos(a))*.86);
  g.stroke();
 }
 g.restore();
}

// One geometry for the projected lanes, the live beams and collision.
export function drawJets(g,j,reduced=false){
 if(!j)return;
 const firing=j.age>=j.warning;
 g.save();
 g.rotate(j.angle);
 for(let side=0;side<2;side++){
  g.rotate(Math.PI);
  if(!firing){
   g.fillStyle='rgba(243,205,69,.15)';
   g.beginPath();g.moveTo(0,0);g.arc(0,0,j.reach,0,j.sweep,j.sweep<0);g.closePath();g.fill();
   g.strokeStyle='#f7df6b';g.lineWidth=1.5;g.setLineDash([9,6]);
   g.stroke();g.setLineDash([]);
   g.fillStyle='rgba(255,227,91,.22)';
   g.fillRect(0,-j.halfWidth,j.reach,2*j.halfWidth);
   g.fillStyle='#fff2a2';
   g.fillRect(0,-1,j.reach*j.age/j.warning,2);
  }else{
   g.shadowColor='#ffd43b';g.shadowBlur=14;
   g.fillStyle='#eabf42';g.fillRect(0,-j.halfWidth,j.reach,j.halfWidth*2);
   g.shadowBlur=0;
   g.fillStyle='#fff5b9';g.fillRect(0,-j.halfWidth*.65,j.reach,j.halfWidth*1.3);
   g.fillStyle='#fff';g.fillRect(0,-3,j.reach,6);
   // Luminous ripples are confined to the live collision band.
   const drift=reduced?0:Math.floor((j.age-j.warning)*260)%48;
   for(let x=drift;x+26<j.reach;x+=48){
    for(const side of [-1,1]){
     const edge=side*(j.halfWidth-2);
     g.fillStyle='#fff8b3';g.fillRect(x,edge,17,1);
     g.fillStyle='#ffbd21';g.fillRect(x+8,Math.round(edge*.67),18,2);
     g.fillStyle='#ffffff';g.fillRect(x+15,Math.round(edge*.45),7,2);
    }
   }
  }
 }
 g.restore();
}

export function drawSunCollapse(g,sun,age,w,h,quiet){
 const progress=Math.min(1,age/2.45);
 if(!quiet){
  g.globalAlpha=1-progress;
  g.strokeStyle='#fff3ac';g.lineWidth=3;
  g.beginPath();g.arc(sun.x,sun.y,sun.baseR+progress*progress*Math.hypot(w,h),0,tau);g.stroke();
  g.fillStyle='#fff9bc';g.fillRect(sun.x-w,sun.y-2,2*w,4);
 }
 g.globalAlpha=1;
 g.fillStyle='#fff2ae';g.font='bold 16px Relay,monospace';
 g.fillText('HOLLOW SUN DESTROYED',w/2,h*.27);
}
