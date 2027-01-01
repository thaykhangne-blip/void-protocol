function drawEnemyCreatureBody(e,target,spriteMode=false){
  const ctx=target;
  const color=e.slow>0?'#8cecff':(e.color||'#93a8ff'),role=e.role||'chaser',worldIndex=Math.max(0,currentWorld),now=performance.now()*.001;
  const dark=['#5c1c2b','#174565','#174b36','#28123f'][worldIndex]||'#17152b';
  const light=['#ffd08a','#d4fbff','#d5ff9d','#ffd2ff'][worldIndex]||'#dce7ff';
  const px=Math.max(2,Math.round(e.r/4)),r=e.r;
  ctx.save();
  ctx.translate(spriteMode?target.canvas.width/2:Math.round(e.x),spriteMode?target.canvas.height/2:Math.round(e.y));
  ctx.rotate((role==='runner'||role==='hunter'?Math.sin(now*4+(e.x||0))*.08:0));
  ctx.shadowColor=color;
  ctx.shadowBlur=e.isMiniBoss?12:5;
  ctx.fillStyle=color;
  ctx.strokeStyle=light;
  ctx.lineWidth=Math.max(1,px*.55);
  ctx.lineJoin='miter';
  const poly=pts=>{
    ctx.beginPath();
    ctx.moveTo(pts[0][0]*r,pts[0][1]*r);
    for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]*r,pts[i][1]*r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  const spike=(x1,y1,x2,y2,x3,y3)=>poly([[x1,y1],[x2,y2],[x3,y3]]);
  if(e.isMiniBoss){
    const pulse=.5+.5*Math.sin(now*3.2),wing=1+pulse*.12;
    ctx.shadowBlur=22;
    ctx.shadowColor=color;
    if(worldIndex===0){ // Cinder Juggernaut: unmistakable fire-dragon silhouette
      poly([[-.42,-.48],[-1.25,-1.15],[-1.05,-.35],[-1.42,.18],[-.72,.04],[-.45,.58],[0,.82],[.45,.58],[.72,.04],[1.42,.18],[1.05,-.35],[1.25,-1.15],[.42,-.48],[.18,-.9],[-.18,-.9]]);
      poly([[-.34,-.5],[-.48,-1.28],[-.12,-.95],[0,-1.48],[.22,-.98],[.52,-1.2],[.36,-.48],[.55,-.05],[.22,.35],[-.22,.35],[-.55,-.05]]);
      ctx.fillStyle='#ffdf87';
      ctx.beginPath();
      ctx.moveTo(-r*.12,-r*.48);
      ctx.lineTo(0,-r*.08);
      ctx.lineTo(r*.12,-r*.48);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#fff3bc';
      ctx.fillRect(-r*.34,-r*.22,r*.16,r*.11);
      ctx.fillRect(r*.18,-r*.22,r*.16,r*.11);
      ctx.strokeStyle='#ffdb72';
      ctx.lineWidth=px*1.3;
      ctx.beginPath();
      ctx.moveTo(-r*.25,r*.45);
      ctx.lineTo(-r*.7,r*.95);
      ctx.lineTo(-r*.22,r*.72);
      ctx.moveTo(r*.25,r*.45);
      ctx.lineTo(r*.7,r*.95);
      ctx.lineTo(r*.22,r*.72);
      ctx.stroke();
    }else if(worldIndex===1){ // Cryo Warden: armoured ice leviathan with crystal crown
      poly([[-.28,-.45],[-.7,-1.28],[-.16,-.88],[0,-1.52],[.2,-.88],[.7,-1.28],[.3,-.42],[.95,-.1],[.65,.7],[.22,.95],[0,.6],[-.22,.95],[-.65,.7],[-.95,-.1]]);
      for(let k=-1;k<=1;k++){ctx.fillStyle=k===0?'#f2ffff':'#a5f4ff';poly([[k*.34,-.45],[k*.62,-.98],[k*.48,-.22]]);}
      ctx.strokeStyle='#efffff';
      ctx.lineWidth=px;
      ctx.beginPath();
      ctx.moveTo(-r*.75,0);
      ctx.lineTo(-r*1.35,-r*.25);
      ctx.lineTo(-r*.95,r*.48);
      ctx.moveTo(r*.75,0);
      ctx.lineTo(r*1.35,-r*.25);
      ctx.lineTo(r*.95,r*.48);
      ctx.stroke();
      ctx.fillStyle='#eaffff';
      ctx.fillRect(-r*.3,-r*.12,r*.18,r*.13);
      ctx.fillRect(r*.12,-r*.12,r*.18,r*.13);
    }else if(worldIndex===2){ // Verdant Executioner: antlered thorn titan
      poly([[-.48,-.4],[-1.05,-1.2],[-.88,-.52],[-1.35,-.72],[-.92,-.12],[-1.1,.55],[-.5,.35],[-.2,.88],[0,.55],[.2,.88],[.5,.35],[1.1,.55],[.92,-.12],[1.35,-.72],[.88,-.52],[1.05,-1.2],[.48,-.4]]);
      ctx.strokeStyle='#baff9f';
      ctx.lineWidth=px*1.5;
      ctx.beginPath();
      ctx.moveTo(-r*.3,-r*.5);
      ctx.lineTo(-r*.7,-r*1.2);
      ctx.lineTo(-r*.72,-r*.85);
      ctx.moveTo(r*.3,-r*.5);
      ctx.lineTo(r*.7,-r*1.2);
      ctx.lineTo(r*.72,-r*.85);
      ctx.moveTo(-r*.5,r*.18);
      ctx.quadraticCurveTo(-r*1.35,r*.35,-r*1.12,r*.92);
      ctx.moveTo(r*.5,r*.18);
      ctx.quadraticCurveTo(r*1.35,r*.35,r*1.12,r*.92);
      ctx.stroke();
      ctx.fillStyle='#d5ff9d';
      ctx.beginPath();
      ctx.ellipse(0,0,r*.24,r*.38,0,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle='#efffd0';
      ctx.fillRect(-r*.3,-r*.2,r*.16,r*.1);
      ctx.fillRect(r*.14,-r*.2,r*.16,r*.1);
    }else{ // Rift Colossus: fractured eldritch crown and floating void shards
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2+now*.18;
        ctx.save();
        ctx.rotate(a);
        poly([[-.32,-.42],[-.82,-1.25],[-.48,-1.08],[-.12,-1.48],[.1,-.72],[.5,-.35],[.42,.38],[0,.62],[-.42,.38]]);
        ctx.restore();
      }
      ctx.strokeStyle='#ff9bdd';
      ctx.lineWidth=px;
      for(let k=0;k<4;k++){
        const a=k*Math.PI/2-now*.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);
        ctx.lineTo(Math.cos(a)*r*1.42,Math.sin(a)*r*1.42);
        ctx.lineTo(Math.cos(a+.3)*r*1.15,Math.sin(a+.3)*r*1.15);
        ctx.stroke();
      }
      ctx.fillStyle='#fff0ff';
      ctx.beginPath();
      ctx.moveTo(0,-r*.42);
      ctx.lineTo(r*.2,0);
      ctx.lineTo(0,r*.4);
      ctx.lineTo(-r*.2,0);
      ctx.closePath();
      ctx.fill();
    }
    // Animated appendages make minibosses read as living, dangerous creatures rather than a core with a label.
    ctx.save();
    ctx.shadowBlur=14;
    ctx.shadowColor=color;
    ctx.strokeStyle=color;
    ctx.lineCap='round';
    ctx.lineJoin='round';
    const tendrils=worldIndex===0?4:worldIndex===1?3:worldIndex===2?5:6;
    for(let t=0;t<tendrils;t++){
      const side=t%2===0?-1:1,slot=Math.floor(t/2),baseX=side*r*(.42+slot*.12),baseY=r*(.05+slot*.22);
      const sway=Math.sin(now*3.5+t*1.7)*r*.28,reach=r*(.62+(slot%3)*.18);
      ctx.lineWidth=Math.max(1.5,px*(worldIndex===3?1.05:.8));
      ctx.beginPath();
      ctx.moveTo(baseX,baseY);
      ctx.bezierCurveTo(baseX+side*reach*.4,baseY+sway,baseX+side*reach*.65,baseY-sway-reach*.25,baseX+side*(reach+sway*.35),baseY+side*Math.cos(now*2+t)*r*.45);
      ctx.stroke();
      const tipX=baseX+side*(reach+sway*.35),tipY=baseY+side*Math.cos(now*2+t)*r*.45;
      ctx.fillStyle=worldIndex===0?'#ffe18b':worldIndex===1?'#eaffff':worldIndex===2?'#caff9d':'#ffb5f1';
      ctx.beginPath();
      ctx.moveTo(tipX,tipY);
      ctx.lineTo(tipX-side*px*1.8,tipY-px*2);
      ctx.lineTo(tipX-side*px*.5,tipY+px*2.2);
      ctx.closePath();
      ctx.fill();
    }
    // World-specific face/core glow, plus a pulsing outer threat ring.
    ctx.globalAlpha=.72+.2*Math.sin(now*4);
    ctx.lineWidth=px;
    ctx.strokeStyle=worldIndex===0?'#ff9b58':worldIndex===1?'#a5f4ff':worldIndex===2?'#aaff7b':'#f28cff';
    ctx.beginPath();
    ctx.arc(0,0,r*(1.18+.05*Math.sin(now*3)),0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
    // Shared boss markings, glowing eyes and a clear elite silhouette.
    ctx.shadowBlur=0;
    ctx.strokeStyle=light;
    ctx.lineWidth=px*1.2;
    ctx.beginPath();
    ctx.arc(0,0,r*.56,0,Math.PI*2);
    ctx.stroke();
  }else if(role==='tank'){
    poly([[-.72,-.48],[-.42,-.92],[.42,-.92],[.72,-.48],[.86,.35],[.4,.85],[-.4,.85],[-.86,.35]]);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.48,-r*.25,r*.96,r*.5);
    ctx.fillStyle=light;
    ctx.fillRect(-r*.32,-r*.12,r*.18,r*.12);
    ctx.fillRect(r*.14,-r*.12,r*.18,r*.12);
    ctx.strokeStyle=dark;
    ctx.lineWidth=px;
    ctx.strokeRect(-r*.62,-r*.58,r*1.24,r*1.16);
    for(let k=-1;k<=1;k++)spike(k*.38,-.72,k*.38,-1.18,k*.18,-.76);
  }else if(role==='shooter'){
    poly([[-.15,-1],[.72,-.48],[.72,.48],[-.15,1],[-.7,.45],[-.7,-.45]]);
    ctx.fillStyle=dark;
    ctx.beginPath();
    ctx.arc(0,0,r*.48,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle=light;
    ctx.stroke();
    ctx.fillStyle=light;
    ctx.fillRect(-r*.12,-r*.18,r*.58,r*.36);
    ctx.fillStyle=dark;
    ctx.fillRect(r*.1,-r*.08,r*.42,r*.16);
    for(let k=0;k<3;k++){ctx.globalAlpha=.75;ctx.fillStyle=light;ctx.fillRect(-r*.8,(k-1)*r*.34,px*1.5,px*1.5);}
    ctx.globalAlpha=1;
  }else if(role==='artillery'){
    poly([[0,-1], [.48,-.45],[.9,-.2],[.62,.18],[.65,.72],[0,.48],[-.65,.72],[-.62,.18],[-.9,-.2],[-.48,-.45]]);
    ctx.fillStyle=dark;
    ctx.beginPath();
    ctx.arc(0,-r*.1,r*.38,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle=light;
    ctx.stroke();
    ctx.strokeStyle=light;
    ctx.lineWidth=px*1.3;
    ctx.beginPath();
    ctx.moveTo(0,-r*.18);
    ctx.lineTo(r*.8,-r*.82);
    ctx.stroke();
    ctx.fillStyle=light;
    ctx.fillRect(r*.58,-r*.96,r*.38,px*1.5);
  }else if(role==='runner'||role==='hunter'){
    poly([[-.15,-1],[.42,-.32],[.92,-.12],[.35,.18],[.7,.82],[0,.55],[-.7,.95],[-.42,.2],[-.88,-.2],[-.35,-.32]]);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.22,-r*.22,r*.68,r*.25);
    ctx.fillStyle=light;
    ctx.fillRect(r*.12,-r*.18,r*.24,r*.12);
    spike(-.3,.35,-.85,.8,-.32,.58);
    spike(.25,.15,.85,.58,.3,.45);
  }else if(role==='rammer'){
    poly([[-.95,-.45],[-.48,-.75],[.2,-.7],[.68,-.38],[1,0],[.68,.38],[.2,.7],[-.48,.75],[-.95,.45],[-.68,0]]);
    spike(.35,-.45,1.2,-.75,.72,-.12);
    spike(.35,.45,1.2,.75,.72,.12);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.35,-r*.2,r*.68,r*.4);
    ctx.fillStyle=light;
    ctx.fillRect(-r*.2,-r*.08,r*.45,px*1.5);
  }else if(role==='warden'){
    poly([[0,-1],[.62,-.62],[.82,0],[.62,.62],[0,1],[-.62,.62],[-.82,0],[-.62,-.62]]);
    ctx.fillStyle=dark;
    ctx.beginPath();
    ctx.arc(0,0,r*.53,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle=light;
    ctx.stroke();
    ctx.strokeStyle=light;
    ctx.lineWidth=px;
    ctx.beginPath();
    ctx.moveTo(-r*.32,0);
    ctx.lineTo(0,-r*.3);
    ctx.lineTo(r*.32,0);
    ctx.lineTo(0,r*.3);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle=light;
    ctx.fillRect(-px,-r*.15,px*2,px*2);
  }else{
    poly([[0,-1],[.34,-.42],[.95,-.35],[.52,.12],[.68,.78],[0,.48],[-.68,.78],[-.52,.12],[-.95,-.35],[-.34,-.42]]);
    ctx.fillStyle=dark;
    ctx.fillRect(-r*.43,-r*.2,r*.86,r*.42);
    ctx.fillStyle=light;
    ctx.fillRect(-r*.3,-r*.08,r*.2,px*1.4);
    ctx.fillRect(r*.1,-r*.08,r*.2,px*1.4);
  }
  // Each world gets a different visual signature, not just a palette swap.
  ctx.shadowBlur=0;
  ctx.strokeStyle=light;
  ctx.lineWidth=px;
  if(worldIndex===0){ // scorched: magma seams and horned crown
    ctx.strokeStyle='#ffcf79';
    ctx.beginPath();
    ctx.moveTo(-r*.22,-r*.45);
    ctx.lineTo(-r*.02,-r*.08);
    ctx.lineTo(-r*.22,r*.22);
    ctx.moveTo(r*.2,-r*.3);
    ctx.lineTo(r*.02,r*.08);
    ctx.stroke();
    if(role!=='artillery') {spike(-.35,-.58,-.58,-1.12,-.18,-.7);spike(.35,-.58,.58,-1.12,.18,-.7);}
  }else if(worldIndex===1){ // cryo: crystalline fins
    ctx.strokeStyle='#d4fbff';
    ctx.fillStyle='#83eaff';
    spike(-.5,-.35,-1.05,-.88,-.55,-.08);
    spike(.5,-.35,1.05,-.88,.55,-.08);
    ctx.fillStyle='#efffff';
    ctx.fillRect(-px,-r*.55,px*2,px*2);
  }else if(worldIndex===2){ // verdant: thorns and a glowing seed-core
    ctx.strokeStyle='#b8ff9d';
    ctx.fillStyle='#9df0b1';
    spike(-.35,-.5,-.85,-.95,-.2,-.66);
    spike(.35,.5,.85,.95,.2,.66);
    ctx.fillStyle='#163e2d';
    ctx.beginPath();
    ctx.ellipse(0,0,r*.22,r*.34,-.35,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle='#d5ff9d';
    ctx.stroke();
  }else{ // event horizon: fractured void halo
    ctx.strokeStyle='#ff9bdd';
    ctx.beginPath();
    ctx.arc(0,0,r+px*2,now,-now+Math.PI*1.4);
    ctx.stroke();
    ctx.strokeStyle='#d6a6ff';
    ctx.beginPath();
    ctx.moveTo(-r*.7,-r*.7);
    ctx.lineTo(r*.7,r*.7);
    ctx.moveTo(r*.7,-r*.7);
    ctx.lineTo(-r*.7,r*.7);
    ctx.stroke();
  }
  ctx.restore();
}
// Cache static standard-enemy bodies; animated overlays and special enemies stay live.

function drawEnemyCreature(e,flash=0){
  const role=e.role||'chaser',worldIndex=Math.max(0,currentWorld);
  const strip=e.pale?paleHull(fleetArt[e.pattern]):e.titan?fleetArt[e.pattern]:e.isMiniBoss?coreMedia.bosses?.[e.art??worldIndex]:
  fleetArt.ships.get(e.type)||coreMedia.drones?.get(role);
  if(spriteLost(strip)){
    drawEnemyCreatureBody(e,ctx,false);
    return;
  }
  if(strip){
    const size=e.span??Math.round(e.r*(e.titan?4.1:e.pattern?2.85:e.isMiniBoss?2.45:3.1));
    const x=Math.round(e.x-size/2),y=Math.round(e.y-size/2);
    const still=reducedMotion.matches||e.frozen>0;
    const frame=frameNumber(combatVisuals.time,e.span?11:e.titan?16:10,still,e.titan?strip.width/strip.height:8);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    drawFrame(ctx,strip,frame,x,y,size);
    flashHull(ctx,strip,frame,x,y,size,flash);
    ctx.restore();
    return;
  }
  if(e.isMiniBoss||role==='runner'||role==='hunter'||worldIndex===3){
    drawEnemyCreatureBody(e,ctx,false);
    return;
  }
  const radius=Math.max(2,Math.round(e.r||8));
  const color=e.slow>0?'#8cecff':(e.color||'#93a8ff');
  const key=[worldIndex,role,radius,color].join('|');
  let sprite=enemyBodySpriteCache.get(key);
  if(!sprite){
    const size=Math.ceil(radius*4.2),canvas=document.createElement('canvas');
    canvas.width=size;
    canvas.height=size;
    const spriteCtx=canvas.getContext('2d');
    if(!spriteCtx){drawEnemyCreatureBody(e,ctx,false);return;}
    drawEnemyCreatureBody(e,spriteCtx,true);
    sprite=canvas;
    enemyBodySpriteCache.set(key,sprite);
    if(enemyBodySpriteCache.size>160)enemyBodySpriteCache.delete(enemyBodySpriteCache.keys().next().value);
  }
  ctx.drawImage(sprite,Math.round(e.x)-sprite.width/2,Math.round(e.y)-sprite.height/2);
}

function paintStunStar(g,scale){
  g.strokeStyle='#ffe7a0';
  g.fillStyle='#fff3bd';
  g.shadowColor='#ffe7a0';
  g.shadowBlur=8*scale;
  g.beginPath();
  g.moveTo(0,-4.5);
  g.lineTo(1.4,-1.4);
  g.lineTo(4.5,0);
  g.lineTo(1.4,1.4);
  g.lineTo(0,4.5);
  g.lineTo(-1.4,1.4);
  g.lineTo(-4.5,0);
  g.lineTo(-1.4,-1.4);
  g.closePath();
  g.fill();
  g.stroke();
}

// A short local charge cue. No ordinary hostile projects a lane across the room.
function drawPatrolCue(g,e){
  const radius=Math.round(e.r)+4;
  const color=e.husk?'#ccff69':e.stolen?'#ff79c8':e.wardTime>0?'#c0a2ff':e.telegraph>0?'#ffd16a':'#ff647b';
  g.save();
  g.translate(Math.round(e.x),Math.round(e.y));
  for(const side of [-1,1]){
    g.fillStyle='#101327';
    g.fillRect(side*radius-3,-5,6,10);
    g.fillStyle=color;
    g.fillRect(side*radius-2,-4,4,8);
    g.fillStyle='#fff8de';
    g.fillRect(side*radius-1,-3,2,4);
  }
  g.restore();
}

function drawFirstAid(g,x,y,falseKit){
  g.save();g.translate(Math.round(x),Math.round(y));
  g.fillStyle='#082331';g.fillRect(-11,-8,22,17);g.fillRect(-5,-11,10,4);
  g.fillStyle='#68efd0';g.fillRect(-9,-7,18,14);g.fillRect(-4,-10,8,2);
  g.fillStyle='#127477';g.fillRect(-8,-6,16,12);
  g.fillStyle='#e3ffef';g.fillRect(-2,-5,4,10);g.fillRect(-5,-2,10,4);
  g.fillStyle=falseKit?'#ff4580':'#9dffe4';g.fillRect(6,4,2,2);
  g.restore();
}

// Delusion stays behind the hull. Bake the soft light and the two pixel
// crescents together once, even when a rift turns an entire group.
function paintDelusionGlow(g){
  const light=g.createRadialGradient(32,32,0,32,32,32);
  light.addColorStop(0,'#83ffffc9');
  light.addColorStop(.34,'#29ffeeba');
  light.addColorStop(.51,'#03dff479');
  light.addColorStop(.76,'#3777f43d');
  light.addColorStop(1,'#106aff00');
  g.fillStyle=light;
  g.fillRect(0,0,64,64);
  for(const side of [-1,1]){
    for(let dy=-11;dy<=11;dy++){
      const dx=Math.round(Math.sqrt(16*16-dy*dy));
      g.fillStyle='#0c689c';
      g.fillRect(31+side*(dx+1),32+dy,3,1);
      g.fillStyle=Math.abs(dy)>7?'#4ee7ff':'#bcffff';
      g.fillRect(31+side*dx,32+dy,2,1);
    }
    const x=32+side*20;
    g.fillStyle='#ff59ce';
    g.fillRect(x-1,28,2,9);
    g.fillRect(x-3,31,6,3);
    g.fillStyle='#fff4ff';
    g.fillRect(x-1,31,2,3);
  }
}

function drawEnemyFleet(){
  let star,spin,hexGlow,deluded;
  for(const e of enemies){
    if(e.inactive)continue;
    if(e.delusion>0&&e.hp>0&&!e.dead&&!e.husk&&
       e.x>=-e.r&&e.x<=W+e.r&&e.y>=-e.r&&e.y<=H+e.r){
      (deluded??=[]).push(e);
      hexGlow??=getRenderSprite('siren-delusion',64,64,paintDelusionGlow);
      if(hexGlow&&!spriteLost(hexGlow)){
        const radius=2*(e.r+(e.isElite||e.elite?10:7));
        ctx.save();
        ctx.globalAlpha*=combatVisuals.reduced?1:.88+.12*Math.sin(combatVisuals.time*5);
        ctx.imageSmoothingEnabled=false;
        ctx.drawImage(hexGlow,Math.round(e.x)-radius,Math.round(e.y)-radius,radius*2,radius*2);
        ctx.restore();
      }
    }
    if(e.hp>0&&(e.stunned||0)>0){
      if(core?.id==='flash'){drawShockCage(ctx,e,combatVisuals);continue;}
      // Share one glowing star across the whole group. Only its orbit changes.
      if(spin===undefined){
        spin=performance.now()*.006;
        star=getRenderSprite('stun-star',80,80,g=>{
          g.translate(40,40);
          g.scale(2,2);
          paintStunStar(g,2);
        });
        if(spriteLost(star))star=null;
      }
      for(let si=0;si<3;si++){
        const a=spin+si*Math.PI*2/3,sx=e.x+Math.cos(a)*12,sy=e.y-e.r-13+Math.sin(a)*4;
        ctx.save();
        ctx.translate(sx,sy);
        ctx.rotate(a+spin*.5);
        if(star){
          ctx.imageSmoothingEnabled=true;
          ctx.drawImage(star,-20,-20,40,40);
        }else paintStunStar(ctx,1);
        ctx.restore();
      }
    }
    if(e.isElite&&e.hp>0){
      ctx.save();
      const pulse=.5+.5*Math.sin(performance.now()*.009+(e.x+e.y)*.01);
      ctx.strokeStyle='#ffb45f';
      ctx.shadowColor='#ff6b45';
      ctx.shadowBlur=9+pulse*8;
      ctx.lineWidth=2.5;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+5+pulse*2,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    if(e.role==='warden'&&e.hp>0){
      ctx.save();
      ctx.strokeStyle='#b8a0ff';
      ctx.globalAlpha=.45;
      ctx.lineWidth=1.5;
      ctx.setLineDash([4,4]);
      ctx.beginPath();
      ctx.arc(e.x,e.y,112,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
    if(e.shieldHp>0){
      ctx.save();
      ctx.strokeStyle='#b8a0ff';
      ctx.shadowColor='#b8a0ff';
      ctx.shadowBlur=8;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+4,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
  }
  for(let e of enemies){
    const extent=e.span?e.span/2+24:96;
    if(!e.salvo&&(e.x < -extent||e.x>W+extent||e.y < -extent||e.y>H+extent))continue;
    if(e.inactive){
      if(e.role==='mimic')drawFirstAid(ctx,e.x,e.y,true);
      continue;
    }
    drawElementalEffectIcons(e);
    if((e.vineBound||0)>0&&e.hp>0){
      ctx.save();
      const pulse=.5+.18*Math.sin(performance.now()*.012);
      ctx.strokeStyle='#70e58a';
      ctx.shadowColor='#70e58a';
      ctx.shadowBlur=10;
      ctx.lineWidth=2.2;
      ctx.globalAlpha=.88;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+7+pulse*2,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=.42;
      ctx.lineWidth=1;
      ctx.setLineDash([3,3]);
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+12+pulse*2,0,Math.PI*2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if((e.lumineStacks||0)>0){
      ctx.save();
      ctx.strokeStyle='#f2aecb';
      ctx.lineWidth=1.5;
      ctx.shadowColor='#e4a4c9';
      ctx.shadowBlur=5;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+4+(e.lumineStacks||0)*2,0,Math.PI*2);
      ctx.stroke();
      ctx.fillStyle='#fff0fa';
      ctx.font='bold 9px monospace';
      ctx.textAlign='center';
      ctx.fillText('✧'+e.lumineStacks,e.x,e.y-e.r-14);
      ctx.restore()
    }
    if(e.novaVuln>0){
      ctx.save();
      ctx.strokeStyle='#fff7cf';
      ctx.lineWidth=2;
      ctx.shadowColor='#fff0a6';
      ctx.shadowBlur=10;
      ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);
      ctx.restore()
    }
    combatVisuals.drawContact(ctx,e,drawEnemyCreature);
    if(e.huntMark){
      ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y)+e.r+9);
      ctx.fillStyle='#160f24';ctx.fillRect(-6,-4,12,9);
      ctx.fillStyle='#ffe46e';ctx.fillRect(-4,-1,8,3);ctx.fillRect(-2,-3,4,7);
      ctx.restore();
    }
    if(e.telegraph>0||e.chargeWindup>0||e.stolen||e.husk||e.wardTime>0)drawPatrolCue(ctx,e);
    ctx.fillStyle='#dce7ff';
    ctx.font=e.isMiniBoss?'12px Relay,monospace':'10px Relay,monospace';
    ctx.textAlign='center';
    if(e.titan&&e.hp>0){
      // Keep the lanes visible over wings and align them to the actual hit
      // circle, independently of the short body recoil on incoming hits.
      drawBossWarning(ctx,e,combatVisuals);
      if(e.salvo)drawTitanCharge(ctx,e,combatVisuals);
      drawTitanPlate(ctx,e,H);
    }else if(survival&&e.isMiniBoss){
      const y=e.y+e.r+29;
      ctx.fillStyle='#090d21d9';
      ctx.fillRect(e.x-47,y-12,94,16);
      ctx.fillStyle=e.hp<=e.maxHp*.5?'#ff97a9':e.color;
      ctx.fillText(e.type,e.x,y,90);
    }else if(!e.hideLabel&&(!survival||e.isElite)&&!(e.delusion>0)){
      // Siren's timer occupies this slot until the enemy becomes hostile again.
      ctx.fillText(e.type.toUpperCase(),e.x,e.y-e.r-(e.isMiniBoss?15:9));
    }
    if(!e.titan){
      ctx.fillStyle='#111629';
      ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,e.isMiniBoss?68:e.r*2, e.isMiniBoss?5:2);
      ctx.fillStyle=e.isMiniBoss?'#ffbd67':'#ff759b';
      ctx.fillRect(e.x-(e.isMiniBoss?34:e.r),e.y-e.r-5,(e.isMiniBoss?68:e.r*2)*Math.max(0,e.hp/e.maxHp),e.isMiniBoss?5:2);
    }
    if((e.shieldHp||0)>0){
      ctx.fillStyle=e.isMiniBoss?'#a8f6ff':'#b8a0ff';
      ctx.fillRect(e.x-e.r,e.y-e.r-8,e.r*2*Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1)),2);
      ctx.save();
      ctx.strokeStyle='rgba(255,255,255,.18)';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+17,0,Math.PI*2);
      ctx.stroke();
      ctx.strokeStyle='#ffffff';
      ctx.shadowColor='#ffffff';
      ctx.shadowBlur=7;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(e.x,e.y,e.r+17,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,e.shieldHp/Math.max(1,e.shieldMax||1))));
      ctx.stroke();
      ctx.restore();
      if(e.isMiniBoss){
        ctx.save();
        const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(e.shieldPulse||0));
        ctx.globalAlpha=.65+shieldPulse*.3;
        ctx.strokeStyle='#a8f6ff';
        ctx.fillStyle='rgba(168,246,255,.07)';
        ctx.shadowColor='#72dfff';
        ctx.shadowBlur=16+shieldPulse*10;
        ctx.lineWidth=2.5;
        ctx.beginPath();
        ctx.arc(e.x,e.y,e.r+8+shieldPulse*3,0,Math.PI*2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([3,4]);
        ctx.beginPath();
        ctx.arc(e.x,e.y,e.r+14+shieldPulse*3,-performance.now()*.001,Math.PI*1.25-performance.now()*.001);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawRend(ctx,e);
    if(e.ravenBrandTime>0)drawRavenBrand(ctx,e);
    if(e.slow>0||e.frozen>0)drawIceStatus(ctx,e,combatVisuals);
    if(e.bleedDuration>0)drawBleed(ctx,e,combatVisuals);
    if(e.burn>0){
      let flick=Math.floor(performance.now()/85)%2;
      ctx.strokeStyle=flick?'#ff4d2e':'#ff9c65';
      ctx.lineWidth=2;
      ctx.strokeRect(e.x-e.r-3,e.y-e.r-3,e.r*2+6,e.r*2+6);
      ctx.fillStyle='#4b1720';
      ctx.fillRect(e.x-20,e.y-e.r-20,40,10);
      ctx.fillStyle='#d72638';
      ctx.fillRect(e.x-19,e.y-e.r-19,38,8);
      ctx.fillStyle='#fff2bd';
      ctx.font='9px monospace';
      ctx.textAlign='center';
      ctx.fillText(`BURN ${e.burn.toFixed(1)}s`,e.x,e.y-e.r-13);
      ctx.fillStyle=flick?'#ff4d2e':'#ff9c65';
      ctx.fillRect(e.x-3,e.y-e.r-8,3,4);
      ctx.fillRect(e.x+2,e.y-e.r-10,3,5)
    }
  }
  return deluded;
}
