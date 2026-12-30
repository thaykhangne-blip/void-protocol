function drawSkillBeam(fx,id,x,y,tx,ty){
  const fade=Math.max(0,fx.life/fx.max);
  if(!combatVisuals.beam(ctx,id,x,y,tx,ty,fade,fx.type!=='natureVine')){
    ctx.save();
    ctx.strokeStyle=fx.color;
    ctx.globalAlpha=fade;
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(tx,ty);
    ctx.stroke();
    ctx.restore();
  }
  combatVisuals.streak(ctx,id,x,y,tx,ty,fade);
}

function drawCombatEffects(){
  drawParticleBatches(ctx,particles);
  for(const fx of skillFx){
    // Keep the player visible when firing from the far side of the core.
    if(fx.type==='aetherTwinBeam'){drawPortalBeam(ctx,abilitySprites.get('nova')?.rifts,fx,combatVisuals.reduced);continue;}
    if(fx.type==='dashEffect'){drawDashEffect(ctx,fx,reducedMotion.matches);continue;}
    if(fx.type==='natureHeal'||fx.type==='aetherShockwave'){
      const u=1-fx.life/fx.max;
      ctx.save();
      ctx.strokeStyle=fx.color;
      ctx.globalAlpha=(1-u)*(reducedMotion.matches ? .35 : .85);
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,fx.radius*(reducedMotion.matches?1:.4+u*.75),0,Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }else if(fx.type==='eventideHealPulse'){
      const p=1-fx.life/fx.max,r=(fx.radius||28)+p*34;
      ctx.save();
      ctx.globalAlpha=Math.max(0,1-p)*.8;
      ctx.strokeStyle='#fff7cf';
      ctx.shadowColor='#fff0a6';
      ctx.shadowBlur=18;
      ctx.lineWidth=2.5*(1-p)+.7;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,r,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=Math.max(0,1-p)*.28;
      ctx.fillStyle='#f5eba6';
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(2,player?.r||8)+p*12,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }else if(fx.type==='autoProjectileFade'){
      const angle=fx.angle||0;
      if(combatVisuals.drawShot(ctx,core?.id,fx.x,fx.y,Math.cos(angle),Math.sin(angle),30,fx.life/fx.max))continue;
      ctx.save();
      const p=1-fx.life/fx.max;
      ctx.translate(fx.x,fx.y);
      ctx.rotate(fx.angle||0);
      ctx.globalAlpha=Math.max(0,1-p);
      ctx.strokeStyle=fx.color||'#8cecff';
      ctx.shadowColor=fx.color||'#8cecff';
      ctx.shadowBlur=10;
      ctx.lineWidth=1.8*(1-p);
      ctx.beginPath();
      ctx.moveTo(-7,-4);
      ctx.lineTo(2,0);
      ctx.lineTo(-7,4);
      ctx.moveTo(-3,-6);
      ctx.lineTo(5,0);
      ctx.lineTo(-3,6);
      ctx.stroke();
      ctx.restore();
    }else if(fx.type==='autoAttackImpact'&&!coreMedia.effects){
      ctx.save();
      const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max),fade=1-p,r=(fx.radius||14)*(.35+p*.9);
      ctx.globalAlpha=fade*.9;
      ctx.strokeStyle=fx.color||'#8cecff';
      ctx.shadowColor=fx.color||'#8cecff';
      ctx.shadowBlur=12;
      ctx.lineWidth=2.2*fade;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,r,0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=fade*.75;
      for(let n=0;n<6;n++){
        const a=n*Math.PI/3+p*.5;
        ctx.beginPath();
        ctx.moveTo(fx.x+Math.cos(a)*r*.45,fx.y+Math.sin(a)*r*.45);
        ctx.lineTo(fx.x+Math.cos(a)*(r+5),fx.y+Math.sin(a)*(r+5));
        ctx.stroke();
      }
      ctx.restore();
    }else if(fx.type==='vengeanceCrescentImpact'){
      drawCrimsonImpact(ctx,fx,combatVisuals);
    }else if(fx.type==='prismDetonation'){
      ctx.save();
      const p=1-Math.max(0,fx.life)/Math.max(.001,fx.max);
      ctx.globalAlpha=1-p;
      ctx.strokeStyle='#ff71cd';
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,(fx.radius||82)*p,0,Math.PI*2);
      ctx.stroke();
      ctx.strokeStyle='#69eaff';
      ctx.lineWidth=1;
      for(const target of (fx.targets||[]).slice(0,6)){
        ctx.beginPath();
        ctx.moveTo(fx.x,fx.y);
        ctx.lineTo(target.x,target.y);
        ctx.stroke();
        ctx.fillStyle='#ffe66d';
        ctx.beginPath();
        ctx.moveTo(target.x,target.y-3);
        ctx.lineTo(target.x+3,target.y);
        ctx.lineTo(target.x,target.y+3);
        ctx.lineTo(target.x-3,target.y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }else if(fx.type==='pulseReactor'){
      ctx.save();
      const progress=1-Math.max(0,fx.life)/Math.max(.001,fx.max);
      ctx.globalAlpha=.85*(1-progress);
      ctx.strokeStyle=fx.color||'#72f6ff';
      ctx.shadowColor=fx.color||'#72f6ff';
      ctx.shadowBlur=18;
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=.45*(1-progress);
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(1,(fx.radius||90)*progress*.76),0,Math.PI*2);
      ctx.stroke();
      ctx.globalAlpha=.07*(1-progress);
      ctx.fillStyle=fx.color||'#72f6ff';
      ctx.beginPath();
      ctx.arc(fx.x,fx.y,Math.max(2,(fx.radius||90)*progress),0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }else if(fx.type==='flashLinkPulse'){
      ctx.save();
      ctx.globalAlpha=.9;
      ctx.strokeStyle='#ffe875';
      ctx.shadowColor='#ffe875';
      ctx.shadowBlur=12;
      ctx.lineWidth=1.5;
      for(const e of enemies){
        if(e.hp>0&&e.flashLinkedUntil>0){ctx.beginPath();ctx.arc(e.x,e.y,e.r+6+Math.sin(performance.now()*.01)*2,0,Math.PI*2);ctx.stroke();}
      }
      ctx.restore();
    }else if(fx.type==='frostEmergencyWard'){
      ctx.save();
      const fade=Math.max(0,fx.life/Math.max(.001,fx.max)),t=performance.now()*.001;
      ctx.globalAlpha=.65*fade;
      ctx.strokeStyle='#e8fdff';
      ctx.shadowColor=ctx.strokeStyle;
      ctx.shadowBlur=18;
      ctx.lineWidth=2.5;
      const pulse=1+Math.sin(t*4)*.06;
      ctx.beginPath();
      ctx.arc(player.x,player.y,(fx.radius||40)*pulse,0,Math.PI*2);
      ctx.stroke();
      for(let k=0;k<8;k++){
        const a=t*(-.45)+k*Math.PI/4,r=(fx.radius||40)*1.35;
        const x=player.x+Math.cos(a)*r,y=player.y+Math.sin(a)*r;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(a);
        ctx.fillStyle='#e8fdff';
        ctx.beginPath();
        ctx.moveTo(0,-7);
        ctx.lineTo(3,0);
        ctx.lineTo(0,7);
        ctx.lineTo(-3,0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }else if(fx.type==='frostIcicle'){
      ctx.save();
      ctx.translate(fx.x,fx.y);
      ctx.rotate(fx.angle||0);
      ctx.globalAlpha=Math.max(0,fx.life/fx.max);
      ctx.shadowColor='#9af0ff';
      ctx.shadowBlur=18;
      ctx.fillStyle='#c9f8ff';
      ctx.strokeStyle='#fff';
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.moveTo(0,-17);
      ctx.lineTo(6,2);
      ctx.lineTo(0,12);
      ctx.lineTo(-6,2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }else if(fx.type==='glacialDetonation'||fx.type==='frostEmpoweredBurst'||fx.type==='frostPulse'){
      drawIceBurst(ctx,fx,combatVisuals);
    }else if(fx.type==='prismDetonation'){
      ctx.save();
      const progress=1-Math.max(0,fx.life/fx.max),fade=Math.max(0,fx.life/fx.max);
      ctx.globalCompositeOperation='source-over';
      ctx.strokeStyle='#69eaff';
      ctx.lineWidth=1;
      for(const dest of (fx.targets||[]).slice(0,6)){ctx.globalAlpha=.42*fade;ctx.beginPath();ctx.moveTo(fx.x,fx.y);ctx.lineTo(dest.x,dest.y);ctx.stroke();}
      const crystalColors=['#ff9b45','#69eaff','#ffe66d','#75f0a5'];
      for(let i=0;i<3;i++){
        const a=progress*1.8+i*Math.PI*2/3,r=fx.radius*(.2+.48*progress),cx=fx.x+Math.cos(a)*r,cy=fx.y+Math.sin(a)*r,size=4+Math.sin(progress*Math.PI)*2;
        ctx.save();
        ctx.translate(cx,cy);
        ctx.rotate(a+Math.PI/4);
        ctx.globalAlpha=.9*fade;
        ctx.fillStyle=crystalColors[i];
        ctx.beginPath();
        ctx.moveTo(0,-size*1.8);
        ctx.lineTo(size*.72,-size*.25);
        ctx.lineTo(size*.48,size*1.25);
        ctx.lineTo(0,size*1.65);
        ctx.lineTo(-size*.48,size*1.25);
        ctx.lineTo(-size*.72,-size*.25);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha=.9*fade;
        ctx.strokeStyle='#f7ffff';
        ctx.lineWidth=.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0,-size*1.8);
        ctx.lineTo(0,size*1.65);
        ctx.lineTo(size*.72,-size*.25);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }else if(fx.type==='prismDetonationHit'){
      ctx.save();
      const progress=1-Math.max(0,fx.life/fx.max);
      ctx.globalAlpha=Math.max(0,fx.life/fx.max);
      ctx.strokeStyle='#69eaff';
      ctx.shadowBlur=0;
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(fx.x-5,fx.y);
      ctx.lineTo(fx.x+5,fx.y);
      ctx.moveTo(fx.x,fx.y-5);
      ctx.lineTo(fx.x,fx.y+5);
      ctx.stroke();
      for(let i=0;i<3;i++){
        const a=i*Math.PI*2/3+progress*2,r=5+progress*5;
        ctx.save();
        ctx.translate(fx.x+Math.cos(a)*r,fx.y+Math.sin(a)*r);
        ctx.rotate(a);
        ctx.fillStyle=['#ff9b45','#69eaff','#75f0a5'][i];
        ctx.globalAlpha=Math.max(0,fx.life/fx.max);
        ctx.beginPath();
        ctx.moveTo(0,-3.5);
        ctx.lineTo(2,0);
        ctx.lineTo(0,3.5);
        ctx.lineTo(-2,0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }
  for(const fx of ultFx){
    const k=Math.max(0,Math.min(1,1-(fx.life/Math.max(.001,fx.max)))),fade=Math.max(0,Math.min(1,fx.life/Math.max(.001,fx.max)));
    const radius=Math.max(0,Number.isFinite(fx.maxR)?fx.maxR*k:(Number.isFinite(fx.r)?fx.r*k:0));
    ctx.save();
    ctx.globalAlpha=fade;
    ctx.strokeStyle=fx.color||'#ff9ed8';
    ctx.shadowColor=fx.color||'#ff9ed8';
    ctx.shadowBlur=fx.type==='shockwave'?18:0;
    ctx.lineWidth=fx.type==='shockwave'?Math.max(1,5*(1-k)):4;
    ctx.beginPath();
    ctx.arc(fx.x,fx.y,radius,0,Math.PI*2);
    ctx.stroke();
    ctx.lineWidth=fx.type==='shockwave'?1.5:1;
    ctx.beginPath();
    ctx.arc(fx.x,fx.y,Math.max(0,radius*.72),0,Math.PI*2);
    ctx.stroke();
    ctx.restore()
  }
  for(const d of damageTexts){
    ctx.save();
    ctx.globalAlpha=Math.min(1,d.life/d.max);
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font=d.crit?'18px Relay,monospace':'13px Relay,monospace';
    ctx.lineWidth=d.crit?3:2;
    ctx.strokeStyle='#070914';
    ctx.strokeText(d.text,d.x,d.y);
    ctx.fillStyle=d.color;
    ctx.shadowColor=d.color;
    ctx.shadowBlur=d.crit?8:0;
    ctx.fillText(d.text,d.x,d.y);
    ctx.restore()
  }
  ctx.globalAlpha=1;
}
