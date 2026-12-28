// Aether's 128px filmstrip is painted at load time. Keep the horizon opaque
// and draw the near and far halves of the disk in depth order.
const tau=Math.PI*2;

function star(g,x,y,length,color){
 const r=Math.max(1,Math.round(length));
 x=Math.round(x);y=Math.round(y);
 const w=Math.ceil(r*.62);
 g.fillStyle=color;
 g.fillRect(x,y-r,1,2*r+1);
 g.fillRect(x-w,y,2*w+1,1);
 if(r>=4)g.fillRect(x-1,y-1,3,3);
 g.fillStyle='#fffef6';
 g.fillRect(x,y,1,1);
}

function arc(g,rx,ry,start,end,tint,weight){
 g.beginPath();
 g.ellipse(0,0,rx,ry,0,start,end);
 g.strokeStyle=tint;
 g.lineWidth=weight;
 g.stroke();
}

function disk(g,t,near,evolved){
 const start=near?0:Math.PI,end=start+Math.PI;
 const light=g.createLinearGradient(-58,0,58,0);
 light.addColorStop(0,'#c48b46');
 light.addColorStop(.16,'#fff9ce');
 light.addColorStop(.37,'#ffe7a3');
 light.addColorStop(.72,'#e8b458');
 light.addColorStop(1,'#fffbe2');
 // Each strand has its own orbital velocity. At the rear, the central
 // shadow will cover everything inside the photon ring.
 arc(g,56,11,start,end,'#ffbb5036',6);
 arc(g,61,14,start,end,'#f3c66dbd',.95);
 arc(g,56,11,start,end,light,2.6);
 arc(g,55,10.5,start,end,'#fffce6',1.15);
 arc(g,48,7,start,end,'#ffecc696',1);
 if(evolved)arc(g,58,17,start,end,'#fff1c0b0',.9);
 for(let i=0;i<8;i++){
  const a=(t*(1+i%2)+i*tau/8)%tau;
  if((a<Math.PI)!==near)continue;
  const rx=i%2?49:57,ry=i%2?7:11;
  arc(g,rx,ry,Math.max(start,a-.31),a,'#fffde3',1.4);
  if(i%2===0)star(g,rx*Math.cos(a),ry*Math.sin(a),2,'#fff4bc');
 }
}

export function drawAetherFrame(g,t,evolved){
 g.save();
 g.translate(64,64);
 const opacity=g.globalAlpha,r=evolved?33:31;
 const halo=g.createRadialGradient(0,0,r-2,0,0,54);
 halo.addColorStop(0,'#fff4bfa8');
 halo.addColorStop(.21,'#e9b64d53');
 halo.addColorStop(.58,'#cea04d14');
 halo.addColorStop(1,'#ffc78e00');
 g.fillStyle=halo;
 g.fillRect(-54,-54,108,108);
 // Two fine polar glints and sparse dust leave the silhouette open.
 for(let i=0;i<18;i++){
  const a=i*2.4,d=42+i%5*4;
  g.fillStyle=i%3?'#ffe5a3':'#fffef4';
  g.globalAlpha=opacity*(.46+.34*Math.sin(i+t));
  g.fillRect(Math.round(Math.cos(a)*d),Math.round(Math.sin(a)*d),1,1);
 }
 g.globalAlpha=opacity;
 for(const side of [-1,1]){
  const y=side*(r+10);
  g.fillStyle='#f9e0a18c';
  g.fillRect(0,y-9,1,19);
  star(g,0,y,4+side*Math.sin(t),'#ffe2a1');
 }
 if(evolved){
  // A second, inclined orbit is visible behind the evolved eclipse.
  g.save();
  g.rotate(.87);
  arc(g,58,18,0,tau,'#c59250aa',1.2);
  for(let i=0;i<2;i++){
   const a=t+i*Math.PI;
   arc(g,58,18,a-.72,a,'#ffedbb',1.5);
   star(g,58*Math.cos(a),18*Math.sin(a),3,'#fff2c2');
  }
  g.restore();
 }
 g.rotate(-.26+.035*Math.sin(t));
 disk(g,t,false,evolved);
 // Narrow asymmetric corona, with the brightest segment on the upper left.
 g.fillStyle='#04030b';
 g.beginPath();g.arc(0,0,r,0,tau);g.fill();
 arc(g,r,r,0,tau,'#ba833d',4);
 arc(g,r,r,0,tau,'#fff1c2',2);
 arc(g,r-1,r-1,3.05,5.1,'#fffdf1',1.8);
 arc(g,r+3,r+3,3.26,5.68,'#ffde85d6',1.1);
 arc(g,r+3,r+3,.22,2.6,'#fff0ae9c',.9);
 const flare=4.04+.26*Math.sin(t);
 star(g,Math.cos(flare)*r,Math.sin(flare)*r,4,'#fff6cd');
 disk(g,t,true,evolved);
 g.restore();
}
