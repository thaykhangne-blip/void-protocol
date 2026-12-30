const tau=Math.PI*2;
export const clamp=v=>Math.max(0,Math.min(1,v));
export const ease=v=>1-(1-clamp(v))**3;
export const goldenAngle=2.399963;

// The same draw path supports both the full-color sheet and the small baked
// masks. Local coordinates let each cast follow its own center in world space.
export function stamp(g,s,detail,x,y,size,angle,alpha){
 if(alpha<=0||size<1)return;
 g.save();
 g.translate(x,y);
 if(angle)g.rotate(angle);
 g.globalAlpha*=clamp(alpha);
 const half=size*.5;
 if(s.sx===undefined)g.drawImage(s.image,0,0,16,16,-half,-half,size,size);
 else g.drawImage(s.image,s.sx,s.sy+(detail?128:0),128,128,-half,-half,size,size);
 g.restore();
}

export function rim(g,r,color,width,alpha){
 g.save();
 g.globalAlpha*=alpha;
 g.strokeStyle=color;
 g.lineWidth=width;
 g.beginPath();
 g.arc(0,0,r,0,tau);
 g.stroke();
 g.restore();
}

export function glint(g,x,y,n,color){
 g.fillStyle=color;
 g.fillRect(Math.round(x-n),Math.round(y-1),2*n,2);
 g.fillRect(Math.round(x-1),Math.round(y-n*1.5),2,n*3);
 g.fillStyle='#fffdf0';
 g.fillRect(Math.round(x-1),Math.round(y-1),2,2);
}

// Bright leading tips, short segmented tails. All phases use simulated time,
// so pausing a cast also pauses the motes already in flight.
export function sparks(g,s,u,r,count,inward){
 g.save();
 for(let i=0;i<count;i++){
  const age=inward?(u*2.4+i*.163)%1:clamp((u-(i%5)*.032)*1.24);
  const a=i*goldenAngle+(inward?age*1.1:0);
  const length=r*(.56+.44*(i%7)/6);
  const d=(inward?1-age*age:ease(age))*length;
  const x=Math.cos(a),y=Math.sin(a);
  const stride=(inward?1:-1)*(.012*length+1);
  g.globalAlpha=clamp(Math.sin(age*Math.PI))*.83;
  g.fillStyle=i%3?s.color:'#ffdfaf';
  for(let j=3;j>0;j--){
   g.fillRect(Math.round(x*(d+stride*j)),Math.round(y*(d+stride*j)),2,2);
  }
  if(i%4===0)glint(g,x*d,y*d,4,s.color);
  else{
   g.fillStyle='#fff';
   g.fillRect(Math.round(x*d),Math.round(y*d),2,2);
  }
 }
 g.restore();
}
