// Each form describes the first and third distinct exclusives. Keep the same
// words on offers, in the Codex and in Orbital Build.
export const dashForms={
 ember:{name:'Firebrand',color:'#ff9454',radius:140,
  base:'Ignite up to 3 enemies for 3s.',boost:'Burning targets erupt for 55% ATK in 60 px.'},
 frost:{name:'Icebound',color:'#8cebff',radius:112,
  base:'Apply 2 Chill stacks near your landing.',boost:'Freeze chilled targets for 1.2s and prime Rime Plating if owned.'},
 flash:{name:'Arc Step',color:'#ffea78',radius:180,
  base:'Chain lightning through 2 targets for 65% ATK each.',boost:'Chain to 4 targets and stun each for 0.5s.'},
 nature:{name:'Briar Gate',color:'#90f29a',radius:158,
  base:'Bind the 2 nearest enemies in vines for 2s.',boost:'Root them and heal each living drone by 10% per target.'},
 elemental:{name:'Split Spectrum',color:'#ff99ea',radius:195,
  base:'Hit the nearest foe for 60% ATK, favoring a missing element.',boost:'Strike again with a different element.'},
 vengeance:{name:'Bloodletting',color:'#ff567e',radius:118,
  base:'Cut nearby enemies for 50% ATK and apply Bleed.',boost:'Gain 4 Blood Shield per bleeding target, up to 12.'},
 remielle:{name:'Dawn Chorus',color:'#ffb9e7',radius:210,
  base:'Send 1 Lumine stack to the 2 nearest targets.',boost:'Send 2 stacks to up to 3 targets. Can trigger Lumox.'},
 nova:{name:'Periapsis',color:'#ffedb0',radius:146,
  base:'Pull nearby ships inward and apply 1 Rend.',boost:'Apply a second Rend and slow ships for 1.5s.'}
};

// Pixel strokes and moving facets stay in world space. A link is stored as
// an offset so camera panning never detaches a bolt from its point of origin.
export function drawDashEffect(g,fx,reduced){
 const {id,color,radius,dx,dy,boost}=fx;
 const u=1-fx.life/fx.max,t=reduced ? .65 : u;
 const tau=Math.PI*2,n=boost?10:7;
 g.save();
 g.translate(Math.round(fx.x),Math.round(fx.y));
 g.globalAlpha=Math.max(0,Math.min(1,(1-u)*2));
 function dot(x,y,w,h,ink){
  g.fillStyle=ink;g.fillRect(Math.round(x-w/2),Math.round(y-h/2),w,h);
 }
 function line(x,y,a,b,ink,w=2){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))/w));
  for(let i=0;i<=steps;i++)dot(x+(a-x)*i/steps,y+(b-y)*i/steps,w,w,ink);
 }
 if(dx||dy){
  const count=Math.ceil(Math.hypot(dx,dy)/4);
  for(let i=0;i<=count;i++){
   const f=i/count;
   if(f<t*.8)continue;
   const wave=id==='nature'?Math.sin(f*12+t*3)*5:id==='remielle'?Math.sin(f*Math.PI)*12:0;
   dot(dx*f,dy*f+wave,3,3,i%3?color:'#fff8ee');
  }
 }
 const r=radius*(.32+.68*(1-(1-t)**3));
 for(let i=0;i<n;i++){
  const a=tau*i/n;
  g.save();g.rotate(a);
  if(id==='ember'){
   const len=6+(i%3)*4;
   dot(r,-t*7,8,5,'#ff5429');dot(r+4,-t*7,5,3,'#ffe7a0');
   dot(r-len,-t*7,3,3,color);
  }else if(id==='frost'){
   line(r-13,0,r+3,0,color);
   for(const s of [-1,1])line(r-5,0,r-10,5*s,'#f0ffff');
  }else if(id==='flash'){
   line(r-16,-2,r-5,3,color);line(r-5,3,r-8,-2,'#fffceb');line(r-8,-2,r+2,0,color);
  }else if(id==='nature'){
   line(r-10,0,r,0,'#77e27d');line(r-7,0,r-3,4,'#b4ff7a');dot(r,0,3,3,'#fff7a3');
  }else if(id==='elemental'){
   const hue=['#ff6377','#69efff','#ffed76','#85ffb4'][i%4];
   for(const s of [-1,1]){line(r-6,0,r,4*s,hue);line(r,4*s,r+6,0,hue);}
  }else if(id==='vengeance'){
   g.rotate(t*.8);
   for(let j=0;j<6;j++)dot(r-j*j*.24,3*j-j*j*.12,4-j*.45,3,j===0?'#ffe2ec':color);
  }else if(id==='remielle'){
   line(r-9,0,r+5,0,'#fffde0');
   for(let j=0;j<4;j++)line(r-j*2,1,r-j*3-2,4,color);
  }else if(id==='nova'){
   const inward=radius*(1-t*.8);
   for(let j=0;j<7;j++){
    const q=.075*j+t;
    dot(Math.cos(q)*inward,Math.sin(q)*inward,3,3,j===0?'#fffce6':j>4?'#b684fa':color);
   }
  }else{
   // Intercept: a split white-gold spark, independent of the equipped core.
   dot(r,0,5,2,color);dot(r*.7,0,2,2,'#ffffff');
  }
  g.restore();
 }
 g.restore();
}
