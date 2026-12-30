function drawPilot(){
  const tier=evolutionTier(core?.id,player);
  const orbSize=(core?.id==='ember'||core?.id==='remielle'?10:core?.id==='frost'||core?.id==='nova'?6:7)+tier*1.25;
  // Aether's milestones and Ember's Solar Flare change the artwork
  // and bar clearance without changing the collision radius.
  let bodyRadius=core?.id==='nova'?20*aetherScale(tier):orbSize+8;
  if(core?.id==='ember'&&!combatVisuals.reduced){
    if(ultimateCinematic){
      const charge=1-ultimateCinematic.timer/ultimateCinematic.duration;
      bodyRadius+=35*Math.sin(charge*Math.PI*.5)**2;
    }else if(combatVisuals.ultimateCast){
      const elapsed=combatVisuals.time-combatVisuals.ultimateCast.start;
      bodyRadius+=27*Math.max(0,1-elapsed/.18)**2;
    }
  }
  const aether=core?.id==='nova'&&state==='playing';
  const sun=aether&&skillFx.find(f=>f.type==='aetherBlackSun'&&f.life>0);
  const stasis=aether&&skillFx.some(f=>f.life>0&&f.type==='aetherStasis'&&f.phase==='stasis');
  const enlarged=aether&&(ultimateCinematic||sun||stasis);
  const visualRadius=sun?drawSunFace(ctx,abilitySprites.get('nova'),sun,combatVisuals)+22:
  aether&&ultimateCinematic?70:stasis?32:bodyRadius*CORE_ART_SCALE*(tier&&core?.id!=='nova'?1.3:1);
  const playerArt=(tier>=3&&coreMedia.evolved?.get(core?.id))||coreMedia.art?.get(core?.id);
  const playerSprite=combatStrip(playerArt,bodyRadius*2*CORE_ART_SCALE*c.width/W);
  if(!playerSprite&&player&&core?.id==='elemental'&&state==='playing'){
    const t=performance.now()*.001;
    ctx.save();
    ctx.translate(player.x,player.y);
    ctx.scale(CORE_ART_SCALE,CORE_ART_SCALE);
    ctx.globalAlpha=.8;
    const prismColors=['#ff754f','#69eaff','#ffe66d','#70ed8b'];
    for(let i=0;i<4;i++){
      const a=t*.65+i*Math.PI/2,r=player.r+7;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(r,0);
      ctx.rotate(Math.PI/4);
      ctx.fillStyle=prismColors[i];
      ctx.fillRect(-2,-2,4,4);
      ctx.restore();
    }
    ctx.strokeStyle='#ffb9ed';
    ctx.globalAlpha=.45;
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.arc(0,0,player.r+4,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }
  if(player&&core){
    if(saveData.showSignatureOrbit===true)signatures.orbit(ctx,player,core.id,drawIcon,tier,enlarged?visualRadius:0);
    if(state==='playing'){
      const manual=saveData.attackMode==='lmb';
      const pointer=manual?movement.cursor:null;
      if(!sun&&(!manual||pointer))drawPrimaryTargetIndicator(getPrimaryAttackTarget(pointer));
    }
    if((player.lightField||0)>0){
      ctx.save();
      const rank=player.lightField,rad=82+rank*20,t=performance.now()*.0015;
      ctx.globalAlpha=.12+Math.sin(t*2)*.025;
      ctx.fillStyle='#fff0a8';
      ctx.beginPath();
      ctx.arc(player.x,player.y,rad,0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha=.5;
      ctx.strokeStyle='#fff4c2';
      ctx.lineWidth=1.2;
      ctx.setLineDash([3,7]);
      ctx.lineDashOffset=-t*12;
      ctx.beginPath();
      ctx.arc(player.x,player.y,rad,0,Math.PI*2);
      ctx.stroke();
      ctx.setLineDash([]);
      for(let i=0;i<8+rank*3;i++){
        const a=t*(.35+(i%3)*.1)+i*Math.PI*2/(8+rank*3),rr=rad*(.72+.2*Math.sin(t+i));
        ctx.globalAlpha=.35+.35*Math.sin(t*2+i);
        ctx.fillStyle='#fff9df';
        ctx.beginPath();
        ctx.arc(player.x+Math.cos(a)*rr,player.y+Math.sin(a)*rr,1+(i%2)*.4,0,Math.PI*2);
        ctx.fill()
      }
      ctx.restore();
    }
    if(core.id==='frost'&&(player.skillShield||0)>0){
      ctx.save();
      const fieldRadius=92+(player.skillLevel||0)*10+(player.frostSkillRelic||0)*8;
      const fieldPulse=.5+.5*Math.sin(performance.now()*.004);
      const fieldGrad=ctx.createRadialGradient(player.x,player.y,player.r+5,player.x,player.y,fieldRadius);
      fieldGrad.addColorStop(0,'rgba(100,220,255,0.025)');
      fieldGrad.addColorStop(.62,'rgba(100,220,255,0.09)');
      fieldGrad.addColorStop(1,'rgba(100,220,255,0.19)');
      ctx.fillStyle=fieldGrad;
      ctx.beginPath();
      ctx.arc(player.x,player.y,fieldRadius,0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha=.68+fieldPulse*.2;
      ctx.strokeStyle='#8cecff';
      ctx.lineWidth=2.2;
      ctx.shadowColor='#8cecff';
      ctx.shadowBlur=14;
      ctx.setLineDash([7,5]);
      ctx.lineDashOffset=-performance.now()*.018;
      ctx.beginPath();
      ctx.arc(player.x,player.y,fieldRadius,0,Math.PI*2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha=.22+fieldPulse*.12;
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(player.x,player.y,fieldRadius*.82,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle='#8cecff';
      ctx.lineWidth=3;
      ctx.globalAlpha=.65+.25*Math.sin(performance.now()*.015);
      ctx.shadowColor='#8cecff';
      ctx.shadowBlur=17;
      ctx.beginPath();
      ctx.arc(player.x,player.y,player.r+23+(player.skillLevel||0)*3,0,Math.PI*2);
      ctx.stroke();
      ctx.strokeStyle='#e1ffff';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(player.x,player.y,player.r+12,0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
  }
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
  if(player){
    const target=portals.length?null:saveData.attackMode==='lmb'?movement.cursor:nearestTarget(['nature','flash','remielle','nova','elemental'].includes(core?.id)?CORE_TARGET_RANGE:Infinity);
    let aim=target?Math.atan2(target.y-player.y,target.x-player.x):Math.atan2(movement.headingY,movement.headingX),pulse=.5+.5*Math.sin(performance.now()*.009);
    ctx.save();
    ctx.translate(player.x,player.y);
    if(state==='portalTransition'&&portalTransition){
      const flight=Math.max(0,Math.min(1,portalTransition.elapsed/portalTransition.travelDuration)),ease=flight*flight*(3-2*flight),scale=1-.86*ease;
      ctx.scale(scale,scale);
    }
    const hpRatio=Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp))),shieldNow=currentShieldHp(),shieldRatio=Math.max(0,Math.min(1,shieldNow/Math.max(1,core?.id==='vengeance'?player.maxHp*1.5:(player.skillShieldMax||player.maxHp))));
    if(core?.id==='vengeance')drawBloodGuard(ctx,player,combatVisuals,visualRadius);
    else if(shieldNow>0&&core?.id!=='remielle'){
      ctx.save();
      ctx.globalAlpha=core?.id==='nova' ? .3 : .3+.12*Math.sin(performance.now()*.009);
      ctx.strokeStyle='#8cecff';
      ctx.fillStyle='rgba(140,236,255,.08)';
      ctx.shadowColor='#72dfff';
      ctx.shadowBlur=20;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(0,0,player.r+12,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // This transform ends before the health bars, dash charges and portal UI.
    ctx.scale(CORE_ART_SCALE,CORE_ART_SCALE);
    if(!playerSprite&&core?.id!=='nova'){
      ctx.strokeStyle=core?.color||'#72f6ff';
      ctx.lineWidth=1;
      ctx.globalAlpha*=.45+pulse*.35;
      ctx.beginPath();
      ctx.arc(0,0,player.r+4+pulse*2,0,Math.PI*2);
      ctx.stroke();
    }
    ctx.globalAlpha=!portals.length&&player.inv>0&&Math.floor(performance.now()/75)%2===0?.4:1;
    if(!playerSprite&&core?.id==='frost'){
      ctx.strokeStyle='#8cecff';
      ctx.globalAlpha=.8;
      for(let i=0;i<4;i++){
        let a=performance.now()*.001+i*Math.PI/2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a)*11,Math.sin(a)*11);
        ctx.lineTo(Math.cos(a)*15,Math.sin(a)*15);
        ctx.stroke()
      }
      ctx.globalAlpha=1;
    }
    // Ensure Frost and Nature have a solid, colored core beneath their detail effects.
    if(!playerSprite&&(core?.id==='frost'||core?.id==='nature')){
      const frost=core.id==='frost';
      const fill=ctx.createRadialGradient(-orbSize*.28,-orbSize*.32,orbSize*.08,0,0,orbSize*1.08);
      if(frost){
        fill.addColorStop(0,'#ffffff');
        fill.addColorStop(.28,'#e5fdff');
        fill.addColorStop(.58,'#8deaff');
        fill.addColorStop(.82,'#42b9e2');
        fill.addColorStop(1,'#145b91');
      }
      else{
        fill.addColorStop(0,'#e7ffd9');
        fill.addColorStop(.38,'#8bed9a');
        fill.addColorStop(.78,'#35b866');
        fill.addColorStop(1,'#176c48');
      }
      ctx.save();
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=1;
      ctx.shadowBlur=0;
      ctx.fillStyle=fill;
      ctx.beginPath();
      ctx.arc(0,0,orbSize,0,Math.PI*2);
      ctx.fill();
      ctx.strokeStyle=frost?'#d7fbff':'#baffad';
      ctx.lineWidth=1.15;
      ctx.stroke();
      ctx.restore();
    }
    // Keep the portrait upright as aim changes. Preserve the surrounding
    // evolution, shield and ability effects and the original collision radius.
    const useSprite=playerSprite;
    // Stasis and Black Sun enlarge the pilot's own horizon. Do not put
    // another full-size sprite inside the dark center.
    if(core?.id==='flash'){
      const halo=bodyRadius*3.6;
      combatVisuals.glow(ctx,'flash',0,0,halo,halo,combatVisuals.reduced ? .33 : .32+.07*Math.sin(combatVisuals.time*6));
    }
    if(!enlarged)drawCrest(ctx,core?.id,tier,bodyRadius,combatVisuals.reduced?0:combatVisuals.time);
    if(useSprite&&!enlarged)combatVisuals.drawBody(ctx,playerSprite,core,bodyRadius,dash>0);
    ctx.rotate(aim);
    if(!useSprite&&core?.id==='elemental'){
      const grad=ctx.createLinearGradient(-orbSize,-orbSize,orbSize,orbSize);
      ELEMENTAL_CORE_ELEMENTS.forEach((prism,i)=>grad.addColorStop(i/(ELEMENTAL_CORE_ELEMENTS.length-1),prism.color));
      ctx.fillStyle=grad;
      ctx.shadowColor='#ff71cd';
      ctx.shadowBlur=14;
      ctx.beginPath();
      ctx.moveTo(0,-orbSize-2);
      ctx.lineTo(orbSize*.92,orbSize*.72);
      ctx.lineTo(-orbSize*.92,orbSize*.72);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur=0;
      ctx.globalAlpha=.8;
      ctx.fillStyle='#ffffff';
      ctx.beginPath();
      ctx.arc(0,0,1.4,0,Math.PI*2);
      ctx.fill();
      ctx.globalAlpha=1;
    }else if(core?.id==='remielle'){
      const t=performance.now()*.001;
      const evo=Math.max(0,player.evoTier||0),starCount=Math.min(12,2+evo*2),starSize=2.2+Math.min(4,evo*.45),shard=orbSize*(1+Math.min(1.1,evo*.09));
      if(!useSprite){
        ctx.save();
        ctx.rotate(t*.32);
        ctx.shadowColor='#ff9ed8';
        ctx.shadowBlur=18;
        ctx.fillStyle='#fff0fb';
        ctx.strokeStyle='#ff9ed8';
        ctx.lineWidth=1;
        ctx.beginPath();
        ctx.moveTo(0,-shard*1.25);
        ctx.lineTo(shard*.42,-shard*.24);
        ctx.lineTo(shard,0);
        ctx.lineTo(shard*.28,shard*.25);
        ctx.lineTo(0,shard*1.05);
        ctx.lineTo(-shard*.3,shard*.28);
        ctx.lineTo(-shard,0);
        ctx.lineTo(-shard*.35,-shard*.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      for(let si=0;si<starCount;si++){
        const a=t*(1.05+si%3*.22)+si*Math.PI*2/starCount;
        const orbit=orbSize*(1.75+((si%2)*.5)+evo*.08);
        const sx=Math.cos(a)*orbit,sy=Math.sin(a)*orbit*.78;
        const pulse=.75+.25*Math.sin(t*5+si);
        ctx.save();
        ctx.translate(sx,sy);
        ctx.rotate(-a+t*.4);
        ctx.globalAlpha=.65+.35*pulse;
        ctx.fillStyle=si%3===0?'#fff':'#ffd8f0';
        ctx.shadowColor='#ff9ed8';
        ctx.shadowBlur=7+evo;
        ctx.beginPath();
        ctx.moveTo(0,-starSize*1.7*pulse);
        ctx.lineTo(starSize*.42,0);
        ctx.lineTo(0,starSize*1.7*pulse);
        ctx.lineTo(-starSize*.42,0);
        ctx.lineTo(0,-starSize*1.7*pulse);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-starSize*1.25*pulse,0);
        ctx.lineTo(0,-starSize*.38);
        ctx.lineTo(starSize*1.25*pulse,0);
        ctx.lineTo(0,starSize*.38);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }else if(core?.id==='ember'){
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      if(!useSprite){
        const pulse=.5+.5*Math.sin(performance.now()*.004);
        const glow=ctx.createRadialGradient(0,0,orbSize*.12,0,0,orbSize*2.15);
        glow.addColorStop(0,'rgba(255,255,220,1)');
        glow.addColorStop(.22,'rgba(255,194,91,.78)');
        glow.addColorStop(.52,'rgba(255,126,43,.28)');
        glow.addColorStop(1,'rgba(255,90,24,0)');
        ctx.fillStyle=glow;
        ctx.beginPath();
        ctx.arc(0,0,orbSize*2.15,0,Math.PI*2);
        ctx.fill();
        ctx.globalAlpha=.75+pulse*.2;
        ctx.strokeStyle='#ff9c65';
        ctx.lineWidth=1.5;
        ctx.beginPath();
        ctx.arc(0,0,orbSize*(1.22+pulse*.04),0,Math.PI*2);
        ctx.stroke();
        ctx.globalAlpha=1;
        ctx.fillStyle='#ff9c65';
        ctx.beginPath();
        ctx.arc(0,0,orbSize,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle='#ffe2a0';
        ctx.beginPath();
        ctx.arc(-orbSize*.12,-orbSize*.12,orbSize*.72,0,Math.PI*2);
        ctx.fill();
        ctx.fillStyle='#fffdf0';
        ctx.beginPath();
        ctx.arc(-orbSize*.16,-orbSize*.16,orbSize*.4,0,Math.PI*2);
        ctx.fill();
      }
      // Lightweight cinders: fewer particles, no per-particle canvas shadow blur.
      const emberTime=combatVisuals.time;
      for(let i=0;i<(reducedMotion.matches?0:useSprite?3:7);i++){
        const drift=(emberTime*(.18+(i%3)*.045)+i*.173)%1;
        const angle=i*2.399963+emberTime*(i%2?.18:-.13);
        const radius=orbSize*(1.3+drift*1.05);
        const px=Math.cos(angle)*radius;
        const py=Math.sin(angle)*radius*.82-drift*orbSize*.4;
        const size=(i%3===0?1.55:1)*(1-drift*.3);
        ctx.globalAlpha=.62*(1-drift)*(.8+.2*Math.sin(emberTime*6+i));
        ctx.fillStyle=i%3===0?'#fff0ad':i%3===1?'#ffb34b':'#ff7433';
        ctx.beginPath();
        ctx.arc(px,py,size,0,Math.PI*2);
        ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.restore();
    }
    const aimStarColor=core?.id==='ember'?'#ffcf78':core?.id==='frost'?'#aaf3ff':core?.id==='nova'?'#f2e6a8':core?.id==='nature'?'#a7ffb4':core?.id==='elemental'?'#ffffff':core?.id==='vengeance'?'#ff9aaa':core?.id==='flash'?'#fff2a8':'#ffbde9';
    const tip=useSprite||core?.id==='nova'?bodyRadius+(tier?7:1):orbSize+5,p=.8+.2*Math.sin(performance.now()*.012);
    ctx.save();
    ctx.translate(tip,0);
    ctx.rotate(performance.now()*.003);
    ctx.globalAlpha=.85+.15*p;
    ctx.fillStyle='#fff';
    ctx.strokeStyle=aimStarColor;
    ctx.lineWidth=.8;
    ctx.shadowColor=aimStarColor;
    ctx.shadowBlur=10;
    ctx.beginPath();
    ctx.moveTo(0,-3.8*p);
    ctx.lineTo(1.25,0);
    ctx.lineTo(0,3.8*p);
    ctx.lineTo(-1.25,0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2.5,0);
    ctx.lineTo(2.5,0);
    ctx.moveTo(0,-2.5);
    ctx.lineTo(0,2.5);
    ctx.stroke();
    ctx.restore();
    ctx.shadowBlur=0;
    ctx.restore();
    if(!playerSprite&&core?.id!=='nova'){
      ctx.strokeStyle=(core?.color||'#5ce9ff')+'77';
      ctx.beginPath();
      ctx.arc(player.x,player.y,(player.r+5)*CORE_ART_SCALE,0,Math.PI*2);
      ctx.stroke();
    }
    // The companion can pass in front of a wide crest. Keep the gauges above it.
    drawCompanionCombat(ctx);
    // Compact health/shield bars float above the player; no numbers and no circular health indicator.
    const barW=34,barH=4,barX=Math.round(player.x-barW/2),barY=Math.round(player.y-Math.max(player.r+15,visualRadius+9));
    ctx.save();
    ctx.shadowBlur=0;
    ctx.fillStyle='rgba(5,8,18,.9)';
    ctx.fillRect(barX-1,barY-1,barW+2,barH+5);
    ctx.fillStyle='#283044';
    ctx.fillRect(barX,barY,barW,barH);
    ctx.fillStyle=hpRatio<.3?'#ff405f':'#ff709d';
    ctx.fillRect(barX,barY,barW*hpRatio,barH);
    ctx.fillStyle='#283044';
    ctx.fillRect(barX,barY+barH+1,barW,2);
    if(shieldNow>0){
      ctx.fillStyle='#ffffff';
      ctx.fillRect(barX,barY+barH+1,barW*shieldRatio,2);
      if(core?.id==='vengeance'){
        ctx.save();
        ctx.font='bold 7px monospace';
        ctx.textAlign='center';
        ctx.textBaseline='bottom';
        ctx.fillStyle='#ffd4dc';
        ctx.shadowColor='#ff304f';
        ctx.shadowBlur=4;
        ctx.fillText('+'+Math.ceil(shieldNow),player.x,barY-2);
        ctx.restore();
      }
    }
    ctx.restore();
    drawReadyMark(barX,barY+3,-1,readyAt.skill,'#63f6ed');
    drawReadyMark(barX+barW,barY+3,1,readyAt.ultimate,'#ffda76');
    drawDashChargeDiamonds(visualRadius,barY);
  }
  return visualRadius;
}
