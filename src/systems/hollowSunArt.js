const tau=Math.PI*2;
let sunImage;
export function loadSun(invalidate){
 if(!sunImage){
  sunImage=new Image();
  sunImage.decoding='async';
  sunImage.onload=invalidate;
  sunImage.src=new URL('../../assets/pixel/hollow-sun.webp',import.meta.url).href;
 }
 return sunImage;
}

// The dark disk in the atlas has a 54 px radius. Keep its bright edge
// aligned with the target at every scale, including the final collapse.
export function drawHollowSun(g,image,x,y,r,t,phase=1){
 g.save();
 g.translate(Math.round(x),Math.round(y));
 g.scale(r/54,r/54);
 g.imageSmoothingEnabled=false;
 if(image?.naturalWidth&&image.complete){
  g.drawImage(image,-160,-100);
 }else{
  g.strokeStyle='#c6ae59';g.lineWidth=7;
  g.beginPath();g.ellipse(0,0,121,23,-.125,0,tau);g.stroke();
  g.fillStyle='#020201';g.strokeStyle='#ffef99';g.lineWidth=3;
  g.beginPath();g.arc(0,0,54,0,tau);g.fill();g.stroke();
 }
 g.rotate(-.125);
 const opacity=g.globalAlpha;
 for(let i=0;i<32+12*phase;i++){
  const orbit=63+(i*73%76),a=i*2.4+t*62/orbit;
  const sx=Math.round(orbit*Math.cos(a)),sy=Math.round(orbit*.202*Math.sin(a));
  if(sy<0&&sx*sx+sy*sy<56*56)continue;
  g.fillStyle=i%5?'#ffed95':'#fffee4';
  g.globalAlpha=opacity*(.4+.34*Math.sin(a*3+i));
  g.fillRect(sx,sy,1+i%5,1);
 }
 g.globalAlpha=opacity;
 for(let i=0;i<phase+1;i++){
  const a=t*(.64+i*.21)+i*2.5;
  g.lineWidth=1;g.strokeStyle=i?'#e2cd6d':'#fffbd3';
  g.beginPath();g.arc(0,0,55+i*3,a,a+.48);g.stroke();
 }
 g.restore();
}

// One geometry for the projected lanes, the live beams and collision.
export function drawJets(g,j){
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
