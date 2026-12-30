function drawRouteGates(){
  // Draw gates in world space over the cleared sector and behind the pilot.
  if(portals.length&&['portal','portalTransition','paused'].includes(state)){
    const fork=player.routeFork;
    drawRoutePortals(ctx,W,H,portals,portalTransition?.route||selectedPortal,player,{
      fork,
      shards,
      touch:touchPrompts.matches,
      reduced:reducedMotion.matches,
      threat:fork?threatNames[routeTier(fork.step)]:'',
      course:movement.course,
      warp:portalTransition?portalTransition.elapsed/portalTransition.duration:0
    },reducedMotion.matches?0:combatVisuals.time,drawIcon);
  }
}

function drawForeground(visualRadius){
  if(state==='collapse'&&blackHole){
    ctx.save();
    ctx.textAlign='center';
    if(blackHole.hollowSun){drawSunCollapse(ctx,blackHole,collapseAge,W,H,reducedMotion.matches);}else if(blackHole.isObjectiveClear){
      const t=Math.max(0,Math.min(1,Number.isFinite(collapseAge)?collapseAge/1.15:0)),ease=1-Math.pow(1-t,3),pulse=Math.max(24,24+ease*Math.max(1,Number.isFinite(W)?W:1,Number.isFinite(H)?H:1)*.62);
      let accent='#72f6ff',headline='OBJECTIVE COMPLETE',subline='ROUTE STABILIZED';
      if(clearFxType==='defense'){accent='#83ffc5';headline='DEFENSE SUCCESSFUL';subline='VESSEL SECURED'}else if(clearFxType==='cargo'){accent='#ffe38a';headline='CARGO DELIVERED';subline='TRANSFER COMPLETE'}else if(clearFxType==='survival'){accent='#72f6ff';headline='SURVIVAL CONFIRMED';subline='THREAT WINDOW CLOSED'}else if(clearFxType==='horde'||clearFxType==='ambush'){accent='#ff9ed8';headline='HOSTILES ELIMINATED';subline='COMBAT ZONE SECURE'}
      ctx.globalAlpha=.10+(1-t)*.16;
      ctx.fillStyle=accent;
      ctx.fillRect(0,0,W,H);
      ctx.globalAlpha=1;
      ctx.strokeStyle=accent;
      ctx.lineWidth=2;
      for(let i=0;i<3;i++){
        ctx.globalAlpha=Math.max(.08,.72-t*.62-i*.14);
        ctx.beginPath();
        ctx.arc(W/2,H/2,Math.max(1,pulse-i*34),0,Math.PI*2);
        ctx.stroke()
      }
      ctx.globalAlpha=1;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(W/2,H/2,Math.max(8,54-t*18),-Math.PI*.8,-Math.PI*.8+Math.PI*2*t);
      ctx.stroke();
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=5;
      ctx.beginPath();
      ctx.moveTo(W/2-15,H/2);
      ctx.lineTo(W/2-4,H/2+12);
      ctx.lineTo(W/2+20,H/2-17);
      ctx.stroke();
      ctx.fillStyle='#fff';
      ctx.font='bold 16px monospace';
      ctx.fillText(headline,W/2,36);
      ctx.fillStyle=accent;
      ctx.font='bold 10px monospace';
      ctx.fillText(subline,W/2,H-20)
    }else{
      const t=Math.max(0,Math.min(1,collapseAge/2.45)),ease=1-Math.pow(1-t,3),coreR=Math.max(1,blackHole.r||1),cx=blackHole.x,cy=blackHole.y;
      ctx.globalAlpha=.025+(1-t)*.13;
      ctx.fillStyle='#b28cff';
      ctx.fillRect(0,0,W,H);
      ctx.globalAlpha=1;
      const flash=Math.max(0,1-t*4.5);
      if(flash>0){
        const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(8,coreR+ease*100));
        glow.addColorStop(0,`rgba(255,255,255,${flash*.9})`);
        glow.addColorStop(.16,`rgba(210,190,255,${flash*.55})`);
        glow.addColorStop(1,'rgba(150,100,255,0)');
        ctx.fillStyle=glow;
        ctx.beginPath();
        ctx.arc(cx,cy,Math.max(8,coreR+ease*100),0,Math.PI*2);
        ctx.fill()
      }
      ctx.save();
      ctx.translate(cx,cy);
      ctx.rotate(collapseAge*1.7);
      ctx.globalAlpha=Math.max(0,1-t*.9);
      const debrisCount=18;
      for(let i=0;i<debrisCount;i++){
        const a=i*Math.PI*2/debrisCount,travel=coreR+ease*(45+(i%5)*17),x=Math.cos(a)*travel,y=Math.sin(a)*travel*.72;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(a+collapseAge*(i%2?2:-2));
        ctx.fillStyle=['#ffffff','#d9c2ff','#9b82ff','#72f6ff'][i%4];
        ctx.shadowColor=ctx.fillStyle;
        ctx.shadowBlur=12;
        ctx.beginPath();
        ctx.moveTo(-2,-5-(i%4));
        ctx.lineTo(3,0);
        ctx.lineTo(-1,6+(i%3));
        ctx.closePath();
        ctx.fill();
        ctx.restore()
      }
      ctx.restore();
      ctx.globalAlpha=Math.max(0,1-t*1.6);
      ctx.strokeStyle='#f4eaff';
      ctx.shadowColor='#c9a7ff';
      ctx.shadowBlur=22;
      ctx.lineWidth=2.5*(1-t)+.5;
      ctx.beginPath();
      ctx.arc(cx,cy,Math.max(1,coreR+ease*115),0,Math.PI*2);
      ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='#fff';
      ctx.font='bold 16px monospace';
      ctx.fillText('SINGULARITY COLLAPSING',W/2,36)
    }
    ctx.restore()
  }
  if(state==='start'){
    ctx.fillStyle='#fff';
    ctx.font='12px monospace';
    ctx.textAlign='center';
    ctx.fillText(state==='start'?'VOID PROTOCOL · CAMPAIGN READY':'CHOOSE A CORE TO BEGIN',W/2,H-24)
  }else if(state==='collapse'){
    ctx.fillStyle=blackHole?.isObjectiveClear?'#72f6ff':'#d8c5ff';
    ctx.font='12px monospace';
    ctx.textAlign='center';
    ctx.fillText(blackHole?.isObjectiveClear?(clearFxType==='defense'?'DEFENSE COMPLETE · ROUTE STABILIZING':clearFxType==='cargo'?'CARGO DELIVERED · ROUTE STABILIZING':clearFxType==='survival'?'SURVIVAL COMPLETE · ROUTE STABILIZING':(clearFxType==='horde'||clearFxType==='ambush')?'HOSTILES ELIMINATED · ROUTE STABILIZING':'OBJECTIVE COMPLETE · ROUTE STABILIZING'):'SINGULARITY DESTROYED · STABILIZING WORMHOLES…',W/2,H-20)
  }else if(state==='portal'){/* Portal guidance is already shown in the notification box. */}
  // Nature vine attack visuals and binding coils.
  for(const fx of skillFx){
    if(fx.type==='lightLance'){drawPrismFlight(ctx,fx,combatVisuals);continue;}
    if(fx.type==='natureRay'||fx.type==='natureVine'){
      drawSkillBeam(fx,'nature',fx.x,fx.y,fx.tx,fx.ty);
    }else if(fx.type==='vineLeaf'){
      ctx.save();
      ctx.globalAlpha=Math.min(1,fx.life/fx.max);
      ctx.translate(fx.x,fx.y);
      ctx.rotate(performance.now()*.006);
      ctx.fillStyle='#70e58a';
      ctx.shadowColor='#70e58a';
      ctx.shadowBlur=7;
      ctx.beginPath();
      ctx.ellipse(0,0,3,7,.6,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }
  // Side Cannons are represented visually as small companion stars matching the selected core.
  if(player&&core&&(player.sideCannons||0)>0&&['playing','paused','portal','collapse','levelup','upgrade'].includes(state)){
    ctx.save();
    const count=Math.min(4,Math.max(2,(player.sideCannons||0)*2));
    const color=core.color||({ember:'#ff9c65',frost:'#8cecff',nova:'#fff0a6',remielle:'#ff9ed8',nature:'#70e58a',flash:'#ffe875',elemental:'#ff71cd',vengeance:'#ff304f'}[core.id]||'#72f6ff');
    const time=performance.now()*.001;
    for(let i=0;i<count;i++){
      const a=time*1.25+i*Math.PI*2/count;
      const orbit=Math.max(player.r+11,visualRadius+5)+Math.sin(time*2+i)*1.5;
      const x=player.x+Math.cos(a)*orbit,y=player.y+Math.sin(a)*orbit;
      const size=2.8+Math.sin(time*4+i*1.7)*.45;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(time*1.8+i);
      ctx.globalAlpha=.78+Math.sin(time*3+i)*.18;
      ctx.shadowColor=color;
      ctx.shadowBlur=10;
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.moveTo(0,-size*1.8);
      ctx.lineTo(size*.55,-size*.35);
      ctx.lineTo(size*1.55,0);
      ctx.lineTo(size*.45,size*.35);
      ctx.lineTo(0,size*1.8);
      ctx.lineTo(-size*.45,size*.35);
      ctx.lineTo(-size*1.55,0);
      ctx.lineTo(-size*.55,-size*.35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle='#ffffff';
      ctx.globalAlpha*=.8;
      ctx.beginPath();
      ctx.arc(0,0,.8,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  // Elemental Q mini-cores persist between rooms and orbit the player while firing at nearby threats.
  if(core?.id==='elemental'&&elementalSummons.length&&player&&state==='playing')drawPrismAllies(ctx,elementalSummons,player,coreMedia.art,combatVisuals);
  // Nature's E summons sit above the attacks.
  if(core?.id==='nature'&&player&&state==='playing'){
    drawNatureSummons(ctx,natureSummonSprites,natureDrones,player,combatVisuals);
  }
  if(portalTransition){
    const t=portalTransition.elapsed/portalTransition.duration;
    ctx.save();
    ctx.fillStyle='#030916';
    ctx.globalAlpha=t**4;
    ctx.fillRect(0,0,W,H);
    ctx.restore();
  }
  if(roomTransition){
    const fade=roomTransition.phase==='out'?Math.min(1,roomTransition.elapsed/roomTransition.fadeOut):1-Math.min(1,roomTransition.elapsed/roomTransition.fadeIn);
    if(fade>0){ctx.save();ctx.globalAlpha=fade;ctx.fillStyle='#020207';ctx.fillRect(0,0,W,H);ctx.restore();}
  }
}
