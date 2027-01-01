function drawPlayerAttacks(ctx){
  for(const arc of lightningArcs){
    if(arc.kind){drawFlashArc(ctx,arc,combatVisuals);continue;}
    const fade=Math.max(0,arc.life/arc.maxLife);
    for(let i=1;i<arc.pts.length;i++){
      const a=arc.pts[i-1],b=arc.pts[i];
      if(combatVisuals.beam(ctx,'flash',a.x,a.y,b.x,b.y,fade))continue;
      ctx.save();
      ctx.strokeStyle='#ffe875';
      ctx.globalAlpha=fade;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
      ctx.stroke();
      ctx.restore();
    }
    const first=arc.pts[0],end=arc.pts[arc.pts.length-1];
    combatVisuals.streak(ctx,'flash',first.x,first.y,end.x,end.y,fade);
  }
  for(const beam of lasers){
    const fade=Math.max(0,beam.life/beam.maxLife);
    const x2=beam.x+beam.vx*beam.length,y2=beam.y+beam.vy*beam.length;
    if(!combatVisuals.beam(ctx,'nova',beam.x,beam.y,x2,y2,fade,!beam.isSideCannon)){
      ctx.save();
      ctx.globalAlpha=fade;
      ctx.strokeStyle='#efe39b';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.moveTo(beam.x,beam.y);
      ctx.lineTo(x2,y2);
      ctx.stroke();
      ctx.restore();
    }
    combatVisuals.streak(ctx,'nova',beam.x,beam.y,x2,y2,fade);
  }
  for(const trail of dashTrails){
    drawDash(ctx,core?.id,trail,combatVisuals);
  }
  for(let b of bullets){
    if(signatures.projectile(ctx,player,core?.id,b,camera))continue;
    if(combatVisuals.projectile(ctx,b,player?.elementalCubeSizeBonus,player))continue;
    ctx.save();
    if(b.type!=='ray'&&b.type!=='lumine'&&!b.natureDroneShot){
      const ang=Math.atan2(b.vy,b.vx),len=b.type==='prism'?13:11;
      ctx.save();
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.globalAlpha=.28;
      ctx.strokeStyle=b.color||'#8cecff';
      ctx.lineWidth=2.4;
      ctx.lineCap='round';
      ctx.shadowColor=b.color||'#8cecff';
      ctx.shadowBlur=8;
      ctx.beginPath();
      ctx.moveTo(-len,0);
      ctx.lineTo(-2,0);
      ctx.stroke();
      ctx.globalAlpha=.58;
      ctx.lineWidth=.8;
      ctx.beginPath();
      ctx.moveTo(-len*.75,0);
      ctx.lineTo(-1,0);
      ctx.stroke();
      ctx.restore();
    }
    if(b.type==='ray'){
      const ang=Math.atan2(b.vy,b.vx),len=34;
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.globalAlpha=.3;
      ctx.strokeStyle='#a95cff';
      ctx.lineWidth=8;
      ctx.beginPath();
      ctx.moveTo(-len,0);
      ctx.lineTo(4,0);
      ctx.stroke();
      ctx.globalAlpha=.95;
      ctx.strokeStyle='#ffb84d';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.moveTo(-len,0);
      ctx.lineTo(4,0);
      ctx.stroke();
      ctx.strokeStyle='#fff1ff';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(-len+2,0);
      ctx.lineTo(3,0);
      ctx.stroke();
      ctx.fillStyle='#f5dfff';
      ctx.fillRect(-2,-2,5,4)
    }else if(b.type==='lumine'){
      const t=performance.now(),ang=Math.atan2(b.vy,b.vx),blink=.62+.38*(.5+.5*Math.sin(t*.024+(b.x+b.y)*.025)),lifeFade=Math.max(.45,Math.min(1,(b.life||1)/1.6));
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.globalAlpha=blink*lifeFade;/* Auralis: blinking four-point star with glittering stardust */
      ctx.save();
      ctx.globalAlpha=lifeFade*.38;
      ctx.strokeStyle='#ff9ed8';
      ctx.lineWidth=2.4;
      ctx.lineCap='round';
      ctx.shadowColor='#ff9ed8';
      ctx.shadowBlur=13;
      ctx.beginPath();
      ctx.moveTo(-19,0);
      ctx.quadraticCurveTo(-11,-2,-5,0);
      ctx.stroke();
      ctx.restore();
      for(let s=0;s<4;s++){
        const phase=t*.0035+s*2.399+(b.x-b.y)*.018,orbit=7+(s%2)*2,sx=Math.cos(phase)*orbit-2,sy=Math.sin(phase)*orbit*.72;
        ctx.save();
        ctx.globalAlpha=lifeFade*(.18+.22*(.5+.5*Math.sin(t*.018+s*1.7)));
        ctx.fillStyle=s%2?'#fff4fc':'#ffb8e4';
        ctx.shadowColor='#ff9ed8';
        ctx.shadowBlur=3;
        ctx.beginPath();
        ctx.arc(sx,sy,s%3===0?1:.65,0,Math.PI*2);
        ctx.fill();
        ctx.restore()
      }
      const pulse=.88+.12*Math.sin(t*.022+(b.x+b.y)*.04),r=9.2*pulse;
      ctx.save();
      ctx.scale(1,pulse);
      ctx.shadowColor='#ff9ed8';
      ctx.shadowBlur=18+blink*13;
      ctx.fillStyle='#ff9ed8';
      ctx.beginPath();
      ctx.moveTo(0,-r);
      ctx.lineTo(r*.22,-r*.22);
      ctx.lineTo(r,0);
      ctx.lineTo(r*.22,r*.22);
      ctx.lineTo(0,r);
      ctx.lineTo(-r*.22,r*.22);
      ctx.lineTo(-r,0);
      ctx.lineTo(-r*.22,-r*.22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#fff1fa';
      ctx.shadowColor='#ffffff';
      ctx.shadowBlur=11;
      ctx.beginPath();
      ctx.moveTo(0,-r*.68);
      ctx.lineTo(r*.15,0);
      ctx.lineTo(0,r*.68);
      ctx.lineTo(-r*.15,0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();
      continue;
    }else if(b.natureDroneShot){
      const ang=Math.atan2(b.vy,b.vx);
      ctx.translate(b.x,b.y);
      ctx.rotate(ang);
      ctx.shadowColor='#39ff79';
      ctx.shadowBlur=18;
      ctx.strokeStyle='#baffca';
      ctx.lineWidth=2.2;
      ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(-15,0);
      ctx.quadraticCurveTo(-8,-4,0,0);
      ctx.quadraticCurveTo(4,3,8,0);
      ctx.stroke();
      ctx.strokeStyle='#39ff79';
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.moveTo(-7,-1);
      ctx.quadraticCurveTo(-5,-7,0,-4);
      ctx.moveTo(0,2);
      ctx.quadraticCurveTo(4,7,7,3);
      ctx.stroke();
      ctx.fillStyle='#39ff79';
      ctx.beginPath();
      ctx.moveTo(10,0);
      ctx.lineTo(2,-4);
      ctx.lineTo(-3,0);
      ctx.lineTo(2,4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#edfff0';
      ctx.beginPath();
      ctx.arc(3,0,1.8,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
      continue;
    }else if(b.type==='aether'){
      const t=performance.now()*.001,ang=Math.atan2(b.vy,b.vx),pulse=.85+.15*Math.sin(t*16+b.x*.04),r=b.isSideCannon?4.1:6.2;
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(ang);
      ctx.globalAlpha=b.aetherOverclocked ? .98 : .9;
      ctx.shadowColor=b.aetherOverclocked?'#ffffff':'#fff0a6';
      ctx.shadowBlur=b.aetherOverclocked?22:15;
      ctx.strokeStyle=b.aetherOverclocked?'rgba(255,255,255,.9)':'rgba(255,240,166,.78)';
      ctx.lineWidth=b.isSideCannon ? .8 : 1.15;
      ctx.beginPath();
      ctx.ellipse(0,0,r*1.7,r*.48,t*2.8,.15,Math.PI*1.85);
      ctx.stroke();
      ctx.fillStyle='#07070b';
      ctx.beginPath();
      ctx.arc(0,0,r*.63,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle=b.aetherOverclocked?'#ffffff':'#fff0a6';
      ctx.beginPath();
      ctx.moveTo(r*1.15,0);
      ctx.lineTo(0,-r*.72);
      ctx.lineTo(-r*.62,0);
      ctx.lineTo(0,r*.72);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#ffffff';
      ctx.beginPath();
      ctx.moveTo(r*.55,0);
      ctx.lineTo(0,-r*.42);
      ctx.lineTo(-r*.32,0);
      ctx.lineTo(0,r*.42);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha=.8;
      ctx.fillStyle='#fff7cf';
      ctx.beginPath();
      ctx.arc(-r*.85,Math.sin(t*10+b.y*.03)*r*.28,r*.16*pulse,0,Math.PI*2);
      ctx.fill();
    }else if(core?.id==='ember'&&b.type!=='ray'){
      const t=performance.now(),blink=.58+.42*(.5+.5*Math.sin(t*.026+(b.x+b.y)*.035)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.15):4;
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.globalAlpha=blink*fade;
      const g=ctx.createRadialGradient(-r*.25,-r*.25,1,0,0,r*2.5);
      g.addColorStop(0,'#fff8ce');
      g.addColorStop(.25,'#ffe36b');
      g.addColorStop(.62,'#ff7a2f');
      g.addColorStop(1,'#ff3b18');
      ctx.shadowColor='#ff692d';
      ctx.shadowBlur=13+blink*10;
      ctx.fillStyle=g;
      ctx.beginPath();
      ctx.arc(0,0,r*(1+.08*Math.sin(t*.03)),0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha*=.85;
      ctx.strokeStyle='#fff1b0';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(0,0,r*1.35,0,Math.PI*2);
      ctx.stroke();
    }else if(core?.id==='frost'&&b.type!=='ray'){
      const t=performance.now(),blink=.55+.45*(.5+.5*Math.sin(t*.024+(b.x-b.y)*.03)),fade=Math.max(.5,Math.min(1,(b.life||1)/.2)),r=b.r?Math.max(3,b.r*1.35):4;
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.globalAlpha=blink*fade;
      ctx.shadowColor='#80eaff';
      ctx.shadowBlur=14+blink*11;
      ctx.strokeStyle='#6fe5ff';
      ctx.lineWidth=1.6;
      ctx.lineCap='round';
      for(let a=0;a<6;a++){
        const ang=a*Math.PI/3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang)*r*.18,Math.sin(ang)*r*.18);
        ctx.lineTo(Math.cos(ang)*r*1.35,Math.sin(ang)*r*1.35);
        ctx.stroke();
        const tipX=Math.cos(ang)*r*1.35,tipY=Math.sin(ang)*r*1.35;
        for(const side of [-1,1]){
          ctx.beginPath();
          ctx.moveTo(tipX,tipY);
          ctx.lineTo(tipX-Math.cos(ang-.58*side)*r*.48,tipY-Math.sin(ang-.58*side)*r*.48);
          ctx.stroke();
        }
      }
      ctx.fillStyle='#eaffff';
      ctx.beginPath();
      ctx.arc(0,0,r*.32,0,Math.PI*2);
      ctx.fill();
      ctx.strokeStyle='#fff';
      ctx.lineWidth=.7;
      ctx.beginPath();
      ctx.arc(0,0,r*1.48,0,Math.PI*2);
      ctx.stroke();
    }else if(b.type==='ice'){
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(Math.atan2(b.vy,b.vx));
      const s=b.frostEmpowered?1.9:1.35;
      const pulse=.88+.12*Math.sin(performance.now()*.012+(b.x+b.y)*.025);
      ctx.globalAlpha=.94;
      ctx.shadowColor='#9beeff';
      ctx.shadowBlur=b.frostEmpowered?22:13;
      ctx.fillStyle=b.frostEmpowered?'rgba(220,251,255,.96)':'rgba(150,232,250,.92)';
      ctx.strokeStyle='#f7ffff';
      ctx.lineWidth=1.05;
      ctx.beginPath();
      ctx.moveTo(0,-11*s*pulse);
      ctx.lineTo(4.2*s,-3.1*s);
      ctx.lineTo(3.2*s,5.5*s);
      ctx.lineTo(0,10*s);
      ctx.lineTo(-3.2*s,5.5*s);
      ctx.lineTo(-4.2*s,-3.1*s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,.88)';
      ctx.beginPath();
      ctx.moveTo(0,-9*s);
      ctx.lineTo(2.1*s,-2.7*s);
      ctx.lineTo(.55*s,5.9*s);
      ctx.lineTo(0,8*s);
      ctx.lineTo(-.7*s,1*s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.82)';
      ctx.lineWidth=.7;
      ctx.beginPath();
      ctx.moveTo(0,-8*s);
      ctx.lineTo(0,8*s);
      ctx.moveTo(-3.1*s,-2.5*s);
      ctx.lineTo(0,1*s);
      ctx.lineTo(3.1*s,-2.5*s);
      ctx.stroke();
    }else if(b.type==='prism'){
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(Math.atan2(b.vy,b.vx));
      const sz=(b.fromSideCannon?4.3:5.6)*(1+Math.min(.25,(player?.elementalCubeSizeBonus||0)));
      ctx.shadowColor=b.color||'#ff71cd';
      ctx.shadowBlur=18;
      ctx.fillStyle=b.color||'#ff71cd';
      ctx.beginPath();
      ctx.moveTo(-sz*.88,-sz*.35);
      ctx.lineTo(0,-sz);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(0,sz*.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#fff';
      ctx.globalAlpha=.95;
      ctx.beginPath();
      ctx.moveTo(0,-sz);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(0,sz*.3);
      ctx.lineTo(-sz*.88,-sz*.35);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha=1;
      ctx.fillStyle=b.color||'#ff71cd';
      ctx.beginPath();
      ctx.moveTo(-sz*.88,-sz*.35);
      ctx.lineTo(0,sz*.3);
      ctx.lineTo(0,sz);
      ctx.lineTo(-sz*.88,sz*.25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.88)';
      ctx.beginPath();
      ctx.moveTo(0,sz*.3);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(sz*.88,sz*.25);
      ctx.lineTo(0,sz);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(-sz*.88,-sz*.35);
      ctx.lineTo(0,-sz);
      ctx.lineTo(sz*.88,-sz*.35);
      ctx.lineTo(sz*.88,sz*.25);
      ctx.lineTo(0,sz);
      ctx.lineTo(-sz*.88,sz*.25);
      ctx.closePath();
      ctx.stroke();
    }else{
      ctx.translate(Math.round(b.x),Math.round(b.y));
      ctx.rotate(Math.atan2(b.vy,b.vx));
      ctx.shadowColor='#ff4d25';
      ctx.shadowBlur=10;
      ctx.fillStyle='#ff4b25';
      ctx.beginPath();
      ctx.moveTo(6,0);
      ctx.lineTo(1,-3);
      ctx.lineTo(-4,-2);
      ctx.lineTo(-2,0);
      ctx.lineTo(-4,2);
      ctx.lineTo(1,3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#ffd15c';
      ctx.fillRect(-1,-2,4,4);
      ctx.fillStyle='#fff5d5';
      ctx.fillRect(1,-1,2,2)
    }
    ctx.restore()
  }
  combatVisuals.drawHits(ctx,player);
  combatVisuals.drawSparks(ctx);
  signatures.draw(ctx);
  for(const m of skillMissiles){
    if(signatures.projectile(ctx,player,core?.id,m,camera))continue;
    const id=m.lightFeather?'remielle':m.autoSalvo?'nova':'nature';
    const fade=m.coasting?Math.min(1,m.life*3):1;
    if(combatVisuals.drawShot(ctx,id,m.x,m.y,m.vx,m.vy,38,fade))continue;
    ctx.save();
    ctx.globalAlpha*=fade;
    ctx.translate(m.x,m.y);
    ctx.rotate(Math.atan2(m.vy,m.vx));
    ctx.fillStyle=m.color||'#ffb84d';
    ctx.shadowColor=m.color||'#ffb84d';
    ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.moveTo(8,0);
    ctx.lineTo(-5,-3);
    ctx.lineTo(-2,0);
    ctx.lineTo(-5,3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  drawSkillEffects(ctx);
  drawEvolutionSignals(ctx);
}

// Long arcs, homing ribbons and chain links can span the arena. Ordinary
// hits, dash trails and short volleys only need the area they occupy.
function includeAttackEffects(){
  if(player?.ascension>=5||player?.voidWeaponRefinementLevel===5){
    combatPixels.include(player.x,player.y,135);
    if(core.id==='ember'||core.id==='frost'){
      for(const e of enemies)if(e.heat||e.fracture)combatPixels.include(e.x,e.y,(e.r||10)+22);
      if(blackHole&&(blackHole.heat||blackHole.fracture))combatPixels.include(blackHole.x,blackHole.y,blackHole.r+22);
    }
  }
  if(lightningArcs.length||lasers.length||ultFx.length||signatures.count||
     (player?.voidWeaponPassive&&(bullets.length||skillMissiles.length))){
    combatPixels.include(0,0,Infinity);
    return;
  }
  for(const fx of skillFx){
    if(fx.type==='companionSirenRift'){combatPixels.include(fx.x,fx.y,160);continue;}
    if(fx.type==='companionSirenTransit'){combatPixels.include(fx.x,fx.y,48);continue;}
    if(fx.type?.startsWith('companionSiren'))continue; // Drawn with the companion in arena coordinates.
    if(fx.corvus){
      if(fx.type==='featherstep')continue;
      combatPixels.include(fx.x,fx.y,fx.radius+72);
      if(fx.target)combatPixels.include(fx.target.x,fx.target.y,72);
      else if(fx.type==='crowDive'&&fx.tx!==undefined)combatPixels.include(fx.tx,fx.ty,72);
      continue;
    }
    if(fx.ascended&&fx.type!=='bladeSlash'){combatPixels.include(fx.x,fx.y,fx.radius+26);continue;}
    switch(fx.type){
      // Gravity fields and the last freeze are already in the cast pass.
      case 'aetherBlackSun':case 'aetherStasis':case 'aetherCollapse':
      case 'aetherWell':case 'aetherUltWell':case 'frostShatter':break;
      case 'aetherTwinBeam':break;
      case 'frostEmergencyWard':combatPixels.include(player.x,player.y,(fx.radius||40)+12);break;
      case 'glacialDetonation':case 'frostEmpoweredBurst':case 'frostPulse':
        combatPixels.include(fx.x,fx.y,(fx.radius||36)+24);
        break;
      default:combatPixels.include(0,0,Infinity);return;
    }
  }
  for(const b of bullets)combatPixels.include(b.x,b.y,100+(b.r||0)*4);
  for(const m of skillMissiles)combatPixels.include(m.x,m.y,84);
  for(const d of dashTrails)combatPixels.include(d.x,d.y,160);
  for(let i=0;i<combatVisuals.count;i++){
    const hit=combatVisuals.pool[i];
    const center=hit.followCore&&player?player:hit;
    combatPixels.include(center.x,center.y,hit.size);
  }
  for(let i=0;i<combatVisuals.sparkCount;i++){
    const spark=combatVisuals.sparks[i];
    combatPixels.include(spark.x,spark.y,48);
  }
}

function drawProjectiles(){
  for(const h of environmentHazards)drawHazard(ctx,coreMedia.hazards,h,currentWorld,combatVisuals.time,reducedMotion.matches);
  for(const o of xpDrops){
    if(o.medkit){drawFirstAid(ctx,o.x,o.y,false);continue;}
    const reach=o.r*1.5+1;
    if(o.x < -reach||o.x>W+reach||o.y < -reach||o.y>H+reach)continue;
    ctx.save();
    ctx.globalAlpha=Math.min(1,o.life);
    const size=o.r*3+(reducedMotion.matches?0:Math.sin(o.pulse)*1.2);
    if(!drawIcon(ctx,'cube',o.x,o.y,size)){
      ctx.translate(o.x,o.y);
      ctx.rotate(o.pulse*.25);
      ctx.fillStyle='#ff79b8';
      ctx.fillRect(-o.r,-o.r,o.r*2,o.r*2);
      ctx.fillStyle='#fff0fa';
      ctx.fillRect(-1,-1,2,2);
    }
    ctx.restore();
  }
  // Batch friendly effects on one grid. Hostile shots, pickups and
  // damage labels keep their native resolution and warning outlines.
  includeAttackEffects();
  combatPixels.draw(ctx,W,H,drawPlayerAttacks);
  // Portal mouths and lances already use a nearest-sampled pixel strip.
  // Preserve its fine bevels and avoid copying the span between distant gates.
  for(const fx of skillFx){
    if(fx.type==='aetherTwinBeam')drawPortalBeam(ctx,abilitySprites.get('nova')?.rifts,fx,combatVisuals.reduced);
  }
  if(enemyShots.length){
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    for(const b of enemyShots){
      if(b.life<=0)continue;
      if(incomingShot(b,player)){
        const r=Math.ceil(b.r)+3,x=Math.round(b.x),y=Math.round(b.y);
        ctx.fillStyle='#210c24';
        ctx.fillRect(x-r-1,y-r-1,2*r+2,2*r+2);
        ctx.fillStyle='#ffdb9a';
        for(const side of [-1,1]){
          ctx.fillRect(x-2,y+side*r-1,4,2);
          ctx.fillRect(x+side*r-1,y-2,2,4);
        }
      }
      if(b.titan){
        drawTitanShot(ctx,b,combatVisuals);
        continue;
      }
      ctx.fillStyle=b.color;
      if(!reducedMotion.matches){
        const length=Math.hypot(b.vx,b.vy)||1;
        const phase=Math.floor(combatVisuals.time*16)%3;
        for(let i=0;i<3;i++){
          const dist=b.r*(1+i)+phase;
          ctx.globalAlpha=.65-i*.2;
          ctx.fillRect(Math.round(b.x-b.vx/length*dist)-1,Math.round(b.y-b.vy/length*dist)-1,3-i,3-i);
        }
        ctx.globalAlpha=1;
      }
      ctx.fillRect(b.x-b.r,b.y-b.r,2*b.r,2*b.r);
      const extent=b.r*1.6;
      if(hostileRim)ctx.drawImage(hostileRim,b.x-extent,b.y-extent,extent*2,extent*2);
    }
    ctx.restore();
  }
}
