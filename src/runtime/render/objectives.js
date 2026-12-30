function drawObjectives(wc){
  if(blackHole&&!blackHole.inactive&&(blackHole.hollowSun||blackHole.x>-320&&blackHole.x<W+320&&blackHole.y>-320&&blackHole.y<H+320)){
    let b=blackHole;
    ctx.save();
    const gravPulse=.5+.5*Math.sin(performance.now()*.004);
    ctx.strokeStyle=wc===terminus?wc.accent:b.isFinalBoss?'#ff5da8':b.elite?'#ff72bd':'#a77aff';
    ctx.globalAlpha=b.hollowSun ? .7 : .12+gravPulse*.12;
    ctx.lineWidth=1.5;
    ctx.setLineDash([5,7]);
    ctx.beginPath();
    ctx.arc(b.x,b.y,(b.dangerRadius||(b.elite?190:172))+(b.hollowSun?0:gravPulse*5),0,Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha=1;
    ctx.translate(b.x,b.y);
    const well=wellSprites.get(wc.id);
    const boss=b.isFinalBoss&&wc.id>=0&&coreMedia.bosses?.[4+wc.id];
    if(wc===terminus){
      drawHollowSun(ctx,sunTexture(),0,0,b.r,reducedMotion.matches?0:combatVisuals.time,b.bossPhase);
      if(b.hollowSun&&b.hp>0)drawJets(ctx,b.jet);
    }else if(boss){
      const size=Math.round(b.r*3.1);
      drawFrame(ctx,boss,frameNumber(combatVisuals.time,9,reducedMotion.matches),-size/2,-size/2,size);
      // The tips of the wings extend past the damage zone.
      ctx.strokeStyle='#ff91b9';
      ctx.lineWidth=1.5;
      ctx.setLineDash([4,4]);
      ctx.beginPath();
      ctx.arc(0,0,b.r,0,Math.PI*2);
      ctx.stroke();
      ctx.setLineDash([]);
    }else if(well&&!b.isFinalBoss){
      const size=(b.r+1)*64/14;
      drawFrame(ctx,well,frameNumber(combatVisuals.time,10,reducedMotion.matches),-size/2,-size/2,size);
    }else{
      ctx.rotate(b.spin*.3);
      for(let i=0;i<3;i++){
        ctx.strokeStyle=i===0?wc.accent:i===1?wc.secondary:'#40266f';
        ctx.lineWidth=2+i;
        ctx.beginPath();
        ctx.ellipse(0,0,b.r+10+i*8,b.r*.55+4+i*3,.35,0,Math.PI*2);
        ctx.stroke()
      }
      if(b.isFinalBoss){
        const rr=b.r,phase=b.bossPhase||1,p=.5+.5*Math.sin(performance.now()*.004);
        ctx.shadowBlur=22;
        ctx.shadowColor=wc.accent;
        ctx.fillStyle=wc.secondary;
        ctx.strokeStyle=wc.accent;
        ctx.lineWidth=3;
        if(currentWorld===0){ // ASHEN TYRANT: vast draconic wings and horns surrounding the singularity
          ctx.beginPath();
          ctx.moveTo(-rr*.45,-rr*.15);
          ctx.lineTo(-rr*1.95,-rr*1.3*(1+p*.08));
          ctx.lineTo(-rr*1.55,-rr*.28);
          ctx.lineTo(-rr*1.85,rr*.65);
          ctx.lineTo(-rr*.72,rr*.42);
          ctx.lineTo(-rr*.35,rr*.72);
          ctx.lineTo(0,rr*.48);
          ctx.lineTo(rr*.35,rr*.72);
          ctx.lineTo(rr*.72,rr*.42);
          ctx.lineTo(rr*1.85,rr*.65);
          ctx.lineTo(rr*1.55,-rr*.28);
          ctx.lineTo(rr*1.95,-rr*1.3*(1+p*.08));
          ctx.lineTo(rr*.45,-rr*.15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle='#ff5a36';
          ctx.beginPath();
          ctx.moveTo(-rr*.42,-rr*.35);
          ctx.lineTo(-rr*.62,-rr*1.18);
          ctx.lineTo(-rr*.12,-rr*.75);
          ctx.lineTo(0,-rr*1.42);
          ctx.lineTo(rr*.12,-rr*.75);
          ctx.lineTo(rr*.62,-rr*1.18);
          ctx.lineTo(rr*.42,-rr*.35);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle='#ffe18b';
          ctx.lineWidth=rr*.09;
          ctx.beginPath();
          ctx.moveTo(-rr*.55,rr*.45);
          ctx.lineTo(-rr*.9,rr*1.05);
          ctx.lineTo(-rr*.3,rr*.78);
          ctx.moveTo(rr*.55,rr*.45);
          ctx.lineTo(rr*.9,rr*1.05);
          ctx.lineTo(rr*.3,rr*.78);
          ctx.stroke();
        }else if(currentWorld===1){ // GLACIAL LEVIATHAN: crystal fins and a crown of ice blades
          ctx.beginPath();
          ctx.moveTo(-rr*.35,-rr*.2);
          ctx.lineTo(-rr*1.7,-rr*1.25);
          ctx.lineTo(-rr*1.35,-rr*.25);
          ctx.lineTo(-rr*1.8,rr*.25);
          ctx.lineTo(-rr*.6,rr*.55);
          ctx.lineTo(-rr*.28,rr*.9);
          ctx.lineTo(0,rr*.55);
          ctx.lineTo(rr*.28,rr*.9);
          ctx.lineTo(rr*.6,rr*.55);
          ctx.lineTo(rr*1.8,rr*.25);
          ctx.lineTo(rr*1.35,-rr*.25);
          ctx.lineTo(rr*1.7,-rr*1.25);
          ctx.lineTo(rr*.35,-rr*.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle='#eaffff';
          for(let k=-2;k<=2;k++){
            ctx.beginPath();
            ctx.moveTo(k*rr*.25,-rr*.55);
            ctx.lineTo(k*rr*.25-rr*.14,-rr*1.25-Math.abs(k)*rr*.05);
            ctx.lineTo(k*rr*.25+rr*.14,-rr*.55);
            ctx.closePath();
            ctx.fill();
          }
        }else if(currentWorld===2){ // WORLDROOT COLOSSUS: branching antlers, vines and leaf-blades
          ctx.beginPath();
          ctx.moveTo(-rr*.4,-rr*.25);
          ctx.lineTo(-rr*1.75,-rr*1.1);
          ctx.lineTo(-rr*1.35,-rr*.25);
          ctx.lineTo(-rr*1.55,rr*.55);
          ctx.lineTo(-rr*.62,rr*.35);
          ctx.lineTo(-rr*.3,rr*.85);
          ctx.lineTo(0,rr*.5);
          ctx.lineTo(rr*.3,rr*.85);
          ctx.lineTo(rr*.62,rr*.35);
          ctx.lineTo(rr*1.55,rr*.55);
          ctx.lineTo(rr*1.35,-rr*.25);
          ctx.lineTo(rr*1.75,-rr*1.1);
          ctx.lineTo(rr*.4,-rr*.25);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle='#baff9f';
          ctx.lineWidth=rr*.055;
          ctx.beginPath();
          ctx.moveTo(-rr*.38,-rr*.2);
          ctx.lineTo(-rr*.8,-rr*1.25);
          ctx.lineTo(-rr*.78,-rr*.82);
          ctx.moveTo(-rr*.8,-rr*1.25);
          ctx.lineTo(-rr*1.12,-rr*1.1);
          ctx.moveTo(rr*.38,-rr*.2);
          ctx.lineTo(rr*.8,-rr*1.25);
          ctx.lineTo(rr*.78,-rr*.82);
          ctx.moveTo(rr*.8,-rr*1.25);
          ctx.lineTo(rr*1.12,-rr*1.1);
          ctx.stroke();
        }else{ // EVENT EATER: fractured wings, orbiting shards and void tendrils
          for(let k=0;k<4;k++){
            const a=k*Math.PI/2+performance.now()*.00025;
            ctx.save();
            ctx.rotate(a);
            ctx.beginPath();
            ctx.moveTo(-rr*.3,-rr*.2);
            ctx.lineTo(-rr*.9,-rr*1.55);
            ctx.lineTo(-rr*.48,-rr*1.25);
            ctx.lineTo(0,-rr*1.75);
            ctx.lineTo(rr*.22,-rr*.6);
            ctx.lineTo(rr*.55,-rr*.2);
            ctx.lineTo(rr*.3,rr*.42);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.shadowBlur=0;
      }
      ctx.rotate(-b.spin*.7);
      ctx.fillStyle=b.isFinalBoss?'#180515':'#020208';
      ctx.beginPath();
      ctx.arc(0,0,b.r,0,Math.PI*2);
      ctx.fill();
      if(b.isFinalBoss){
        ctx.strokeStyle='#ff5da8';
        ctx.lineWidth=4;
        ctx.beginPath();
        ctx.arc(0,0,b.r*.68,0,Math.PI*2);
        ctx.stroke();
        ctx.fillStyle='#ffb6df';
        ctx.beginPath();
        ctx.arc(0,0,b.r*.22,0,Math.PI*2);
        ctx.fill();
      }
      ctx.strokeStyle=wc.accent;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(0,0,b.r+2,0,Math.PI*2);
      ctx.stroke();
    }
    if((b.shieldHp||0)>0){
      const shieldPulse=.5+.5*Math.sin(performance.now()*.012+(b.shieldPulse||0));
      ctx.globalAlpha=.72+shieldPulse*.25;
      ctx.strokeStyle=b.isFinalBoss?'#ff79c6':'#a8f6ff';
      ctx.fillStyle=b.isFinalBoss?'rgba(255,121,198,.08)':'rgba(168,246,255,.08)';
      ctx.lineWidth=3;
      ctx.shadowColor=ctx.strokeStyle;
      ctx.shadowBlur=18+shieldPulse*12;
      ctx.beginPath();
      ctx.arc(0,0,b.r+12+shieldPulse*3,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([4,5]);
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.arc(0,0,b.r+19+shieldPulse*3,performance.now()*.001,performance.now()*.001+Math.PI*1.65);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha=1;
      ctx.shadowBlur=8;
      ctx.strokeStyle='rgba(255,255,255,.18)';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(0,0,b.r+27,-Math.PI/2,Math.PI*1.5);
      ctx.stroke();
      ctx.strokeStyle='#ffffff';
      ctx.shadowColor='#ffffff';
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.arc(0,0,b.r+27,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,Math.min(1,b.shieldHp/Math.max(1,b.shieldMax||1))));
      ctx.stroke();
    }
    ctx.restore();
    drawElementalEffectIcons(b);
    let bw=b.isFinalBoss?150:b.elite?110:90;
    ctx.fillStyle='#25213c';
    ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw,5);
    ctx.fillStyle=wc.accent;
    ctx.fillRect(b.x-bw/2,b.y-b.r-27,bw*Math.max(0,b.hp/b.maxHp),5);
    if((b.aetherRendStacks||0)>0){
      ctx.save();
      ctx.font='bold 10px monospace';
      ctx.textAlign='center';
      ctx.fillStyle='#fff7cf';
      ctx.shadowColor='#fff0a6';
      ctx.shadowBlur=8;
      ctx.fillText(`◉ REND ${b.aetherRendStacks}/10`,b.x,b.y-b.r-53);
      ctx.restore();
    }
    if(b.isFinalBoss&&!b.hollowSun&&(b.bossPhase||1)===2){
      const breakW=bw,breakY=b.y-b.r-19,breakRatio=Math.max(0,Math.min(1,(b.breakHp??b.breakMaxHp)/Math.max(1,b.breakMaxHp)));
      ctx.fillStyle='#262b39';
      ctx.fillRect(b.x-breakW/2,breakY,breakW,5);
      ctx.fillStyle='#ffffff';
      ctx.fillRect(b.x-breakW/2,breakY,breakW*breakRatio,5);
      if((b.breakStun||0)>0){
        ctx.save();
        ctx.strokeStyle='#ffffff';
        ctx.shadowColor='#ffffff';
        ctx.shadowBlur=18;
        ctx.lineWidth=2;
        ctx.beginPath();
        ctx.arc(b.x,b.y,b.r+26+Math.sin(performance.now()*.02)*3,0,Math.PI*2);
        ctx.stroke();
        ctx.fillStyle='#ffffff';
        ctx.font='bold 10px monospace';
        ctx.textAlign='center';
        ctx.fillText('CORE BROKEN · '+b.breakStun.toFixed(1)+'s',b.x,b.y-b.r-47);
        ctx.restore();
      }
    }
    ctx.fillStyle=wc===terminus?'#fff3ac':'#b9a8d9';
    ctx.font='11px Relay,monospace';
    ctx.textAlign='center';
    ctx.fillText(b.isFinalBoss?'FINAL BOSS · '+world().boss:b.elite?world().name+' ELITE WELL':world().name+' WELL',b.x,b.y-b.r-34);
    ctx.fillStyle=wc===terminus?'#e2d17c':b.elite?'#ff9acb':'#c7adff';
    ctx.font='10px Relay,monospace';
    ctx.fillText(b.hollowSun?'PHASE '+b.bossPhase+' · '+(b.jet?'TWIN JETS':'GRAVITY WELL'):b.isFinalBoss?'FINAL ENCOUNTER · DEFEAT TO ADVANCE':'EXPANDING · '+Math.round(b.dangerRadius||172)+' DANGER',b.x,b.y-b.r-48)
  }
  if(state==='playing'&&['defense','escort'].includes(roomType)&&defenseShip){
    const sh=defenseShip;
    ctx.save();
    ctx.translate(sh.x,sh.y);
    ctx.shadowColor='#72f6ff';
    ctx.shadowBlur=14;
    ctx.fillStyle='#162d45';
    ctx.strokeStyle='#8cecff';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(0,-22);
    ctx.lineTo(27,0);
    ctx.lineTo(14,18);
    ctx.lineTo(-14,18);
    ctx.lineTo(-27,0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle='#d9fbff';
    ctx.fillRect(-7,-5,14,12);
    ctx.restore();
    ctx.fillStyle='#22283d';
    ctx.fillRect(sh.x-32,sh.y-36,64,5);
    ctx.fillStyle=sh.hp/sh.maxHp>.5?'#72f6ff':'#ff709d';
    ctx.fillRect(sh.x-32,sh.y-36,64*Math.max(0,sh.hp/sh.maxHp),5);
    ctx.fillStyle='#d8f8ff';
    ctx.font='bold 10px monospace';
    ctx.textAlign='center';
    ctx.fillText(roomType==='escort'?'EVACUATION SHIP':'DEFENSE SHIP',sh.x,sh.y-43);
    if(roomType==='escort'&&escortRoute){
      const next=escortRoute.points[escortRoute.index];
      if(next){
        ctx.save();
        ctx.strokeStyle='#83ffc5';
        ctx.setLineDash([5,7]);
        ctx.beginPath();
        ctx.moveTo(sh.x,sh.y);
        ctx.lineTo(next.x,next.y);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle='#83ffc5';
        ctx.textAlign='center';
        ctx.font='bold 10px monospace';
        ctx.fillText(`WAYPOINT ${escortRoute.index+1}/${escortRoute.points.length}`,W/2,40);
      }
    }
  }
  if(state==='playing'&&roomType==='multiObjective'){
    for(const node of objectiveNodes){
      ctx.save();
      ctx.translate(node.x,node.y);
      ctx.strokeStyle=node.captured?'#83ffc5':node.color;
      ctx.fillStyle=node.captured?'#83ffc533':node.color+'22';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(0,0,node.r+5,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0,0,node.r, -Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,node.progress/9));
      ctx.strokeStyle='#ffffff';
      ctx.lineWidth=4;
      ctx.stroke();
      ctx.fillStyle=node.captured?'#83ffc5':'#e9f3ff';
      ctx.font='bold 13px monospace';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(node.captured?'✓':node.label,0,0);
      ctx.restore();
    }
  }
  if(state==='playing'&&roomType==='lockdown'&&keyMaze){
    ctx.save();
    ctx.fillStyle='rgba(7,12,30,.96)';
    ctx.strokeStyle='#6578a8';
    ctx.lineWidth=1.5;
    ctx.shadowColor='#7d91cb';
    ctx.shadowBlur=7;
    for(const wall of keyMaze.walls){
      ctx.fillRect(wall.x,wall.y,wall.w,wall.h);
      ctx.strokeRect(wall.x+.75,wall.y+.75,wall.w-1.5,wall.h-1.5);
      ctx.strokeStyle='rgba(172,194,255,.22)';
      ctx.beginPath();
      ctx.moveTo(wall.x+4,wall.y+4);
      ctx.lineTo(wall.x+wall.w-4,wall.y+wall.h-4);
      ctx.moveTo(wall.x+wall.w-4,wall.y+4);
      ctx.lineTo(wall.x+4,wall.y+wall.h-4);
      ctx.stroke();
      ctx.strokeStyle='#6578a8';
    }
    ctx.restore();
    ctx.fillStyle='#ffe38a';
    ctx.textAlign='center';
    ctx.font='bold 10px monospace';
    ctx.fillText('KEY MAZE · FIND ALL 3 ACCESS KEYS',W/2,24);
    for(const key of keyNodes){
      if(key.collected)continue;
      const pulse=.5+.5*Math.sin(performance.now()*.006+key.index);
      ctx.save();
      ctx.translate(key.x,key.y);
      ctx.rotate(performance.now()*.001*(key.index%2?1:-1));
      ctx.shadowColor='#ffe38a';
      ctx.shadowBlur=9+pulse*7;
      ctx.fillStyle='#ffe38a';
      ctx.strokeStyle='#fff2bd';
      ctx.beginPath();
      ctx.moveTo(0,-key.r);
      ctx.lineTo(key.r*.65,0);
      ctx.lineTo(0,key.r);
      ctx.lineTo(-key.r*.65,0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  if(state==='playing'&&roomType==='challenge'&&challengeModifier){
    ctx.fillStyle='#ff9b79';
    ctx.textAlign='center';
    ctx.font='bold 11px monospace';
    ctx.fillText(`HIGH-RISK CONTRACT · ${challengeModifier.name} · +${challengeModifier.bonusShards} SHARDS`,W/2,H-40);
  }
  if(state==='playing'&&roomType==='cargo'&&cargoRoute){
    const drawDock=(pt,label,color)=>{
      const pulse=.5+.5*Math.sin(performance.now()*.006+(label.startsWith('B')?Math.PI:0));
      ctx.save();
      ctx.translate(pt.x,pt.y);
      ctx.globalAlpha=.68+.32*pulse;
      ctx.shadowColor=color;
      ctx.shadowBlur=8+14*pulse;
      ctx.scale(1+.09*pulse,1+.09*pulse);
      ctx.strokeStyle=color;
      ctx.fillStyle=color+'22';
      ctx.lineWidth=2.5;
      ctx.beginPath();
      ctx.moveTo(-18,-10);
      ctx.lineTo(18,-10);
      ctx.lineTo(13,12);
      ctx.lineTo(-13,12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle=color;
      ctx.fillRect(-7,-6,14,12);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha=.72+.28*pulse;
      ctx.shadowColor=color;
      ctx.shadowBlur=6+10*pulse;
      ctx.fillStyle=color;
      ctx.font='bold 12px monospace';
      ctx.textAlign='center';
      ctx.fillText(label,pt.x,pt.y-23);
      ctx.restore()
    };
    drawDock(cargoRoute.from,`${cargoRoute.fromLabel} · ${cargoRoute.picked?'LOADED':'PICKUP'}`,cargoRoute.picked?'#83ffc5':'#ffe38a');
    drawDock(cargoRoute.to,`${cargoRoute.toLabel} · DELIVERY`,cargoRoute.picked?'#72f6ff':'#71819e');
    ctx.fillStyle='#d9f9ff';
    ctx.font='bold 10px monospace';
    ctx.textAlign='center';
    if(cargoRoute.picked){
      ctx.save();
      ctx.strokeStyle='#83ffc5';
      ctx.setLineDash([5,6]);
      ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.moveTo(player.x,player.y);
      ctx.lineTo(cargoRoute.to.x,cargoRoute.to.y);
      ctx.stroke();
      ctx.restore()
    }
  }
}
