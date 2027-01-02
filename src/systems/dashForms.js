import {lumineColor,spectrumColor} from '../data/elementColors.js?v=2';
// Each form describes the first and third distinct exclusives. Keep the same
// words on offers, in the Codex and in Orbital Build.
export const dashForms={
 corvus:{name:'Riftstep',color:'#c794ff',radius:86,
  base:'For 1.2s, each enemy crossing your dash path takes 65% ATK once.',boost:'Gain 1 viper when you dash through an enemy, once per dash.'},
 ember:{name:'Firebrand',color:'#ff9454',radius:140,
  base:'Burn up to 3 enemies for 8 DMG (≈59.3% of base ATK) per second for 3s.',boost:'Burning targets erupt for 55% ATK in a small radius.'},
 frost:{name:'Icebound',color:'#8cebff',radius:112,
  base:'Apply 2 Chill stacks nearby, slowing enemies by 45% for 1.6s. At 5 stacks, freeze for 1.2s.',boost:'Freeze chilled targets for 1.2s and prime Rime Plating if owned.'},
 flash:{name:'Arc Step',color:'#ffea78',radius:180,
  base:'Chain lightning through 2 targets for 65% ATK each.',boost:'Chain to 4 targets and stun each for 0.5s.'},
 nature:{name:'Briar Gate',color:'#90f29a',radius:158,
  base:'Bind the 2 nearest enemies in vines for 2s.',boost:'Root them and heal each living drone for 10% of its Max HP per target.'},
 elemental:{name:'Split Spectrum',color:spectrumColor,radius:195,
  base:'Hit the nearest foe for 60% ATK, favoring a missing element.',boost:'Hit again for 60% ATK with a different element.'},
 vengeance:{name:'Bloodletting',color:'#ff567e',radius:118,
  base:'Hit nearby enemies for 50% ATK and apply Bleed for 26% ATK per second for 3s.',boost:'Gain 4 Blood Shield per target already bleeding, up to 12.'},
 remielle:{name:'Dawn Chorus',color:lumineColor,radius:210,
  base:'Apply 1 Lumine stack to the 2 nearest targets. At 4 stacks, Lumox deals 155% ATK plus 12% ATK per stored Void Burst.',boost:'Apply 2 stacks to up to 3 targets.'},
 nova:{name:'Periapsis',color:'#ffedb0',radius:146,
  base:'Pull nearby enemies inward and apply 1 Rend stack (−5% enemy ATK, +5% DMG taken).',boost:'Apply a second Rend and slow enemies for 1.5s.'}
};

// Each higher tier adds to the previous one. The UI reads these same
// thresholds when showing the next unlock and the full Codex.
const castForms={
 corvus:[
  ['Veil of Mourning','Extend Serpent’s Veil by 0.6s.','Perfect Reversal grants 1 more viper and doubles the counter to 400% ATK.'],
  ['Endless Night','Extend Nevermore by 2s.','The Last Omen calls a second wave of 5 vipers for 100% ATK each after the final sweep.']
 ],
 ember:[
  ['Firestarter','Apply 3 Heat and Burn to 3 targets for 8 DMG per second for 2.4s.','Detonate Heat for 92% ATK plus 22% ATK per stack.'],
  ['Afterburn','After 1s, a second solar wave deals 110% ATK.','The wave reignites up to 5 survivors and erupts their Heat.']
 ],
 frost:[
  ['Ice Lance','Freeze 3 targets for 2s.','Shatter for 45% ATK plus 16% ATK per Fracture stack, adding 3 stacks. Fire 4 shards for 42% ATK each.'],
  ['Whiteout','Slow 6 targets by 45% for 3s and add 2 Fracture stacks.','Freeze all 6 for 2s and shatter for 45% ATK plus 16% ATK per Fracture stack.']
 ],
 flash:[
  ['Live Current','Fully charge the next bolt.','Plant a conductor for 4s. Discharge and relay for 95% ATK each.'],
  ['Thunderhead','Call 3 lightning strikes for 165% ATK each.','Strike 6 times and stun each target for 0.6s.']
 ],
 nature:[
  ['Seedbed','Bind nearby targets for 2s.','Order an immediate drone volley and healing pulse.'],
  ['Wild Garden','Plant a turret for 6s. It deals 50% ATK every 0.85s.','Plant a second turret and repair drones by 30%.']
 ],
 elemental:[
  ['Twin Prism','Apply 2 marks, prioritizing missing elements.','Complete all 4 marks. Cataclysm deals 240% ATK to the target and 285% ATK nearby.'],
  ['Refraction','Apply Fire and Ice to 5 targets. Thermal Shock deals 110% ATK nearby.','Add Lightning and Nature. Cataclysm deals 240% ATK on hit and 285% ATK nearby.']
 ],
 vengeance:[
  ['Blood Price','Slash 4 targets for 150% ATK each and apply 2 Bleed stacks.','Slash again for 150% ATK and gain 15 Blood Debt.'],
  ['Reaping Moon','Summon 2 hunting blades for 6s. Each deals 85% ATK per second.','Summon 4 blades and slash nearby foes for 160% ATK plus 2 Bleed stacks.']
 ],
 remielle:[
  ['First Rays','Send 2 Lumine to 3 targets.','Fire 2 seeking feathers per target for 80% ATK each.'],
  ['Starfall','Launch 5 seeking feathers for 80% ATK each.','Double the volley and mark 5 targets with Lumine.']
 ],
 nova:[
  ['Tidal Surge','Apply 4 Rend to 4 targets.','Strike the nearest target and nearby enemies for 250% ATK.'],
  ['Eclipse','Mark the nearest 6 targets with 5 Rend.','Max out Rend and deal 220% ATK to each after 2s.']
 ]
};
for(const [id,form] of Object.entries(dashForms)){
 const [skill,ultimate]=castForms[id];
 form.tiers=[
  {key:'DASH',at:1,enhance:3,name:form.name,base:form.base,boost:form.boost},
  {key:'E',at:4,enhance:7,name:skill[0],base:skill[1],boost:skill[2]},
  {key:'Q',at:8,enhance:11,name:ultimate[0],base:ultimate[1],boost:ultimate[2]}
 ];
}

// Pixel strokes and moving facets stay in world space. A link is stored as
// an offset so camera panning never detaches a bolt from its point of origin.
export function drawDashEffect(g,fx,reduced,tier=0){
 const {id,color,radius,dx,dy,boost}=fx;
 const u=1-fx.life/fx.max,t=reduced ? .65 : u;
 // Only the pilot's own burst grows. Guard flashes and target links
 // retain their small footprint, and enhanced forms keep their extra rays.
 const level=dashForms[id]&&radius>32?tier:0;
 const tau=Math.PI*2,n=(boost?10:7)+level;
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
  if(level>=2){
   const scale=1+(level-1)*.12;
   g.translate(r,0);g.scale(scale,scale);g.translate(-r,0);
   if(level===4)dot(r-18,0,3,3,'#fffce2');
  }
  if(id==='corvus'){
   g.rotate(.33*t);
   const len=boost?18:14;
   line(r-len,0,r-6,-4,color);
   line(r-6,-4,r,0,'#ffdaa2');
   line(r,0,r-8,4,'#d13e9c');
   line(r-8,4,r-len,0,'#7730d8');
   dot(r-6,-3,3,3,'#fff6fa');
  }else if(id==='ember'){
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
