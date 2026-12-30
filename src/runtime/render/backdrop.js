// Reuse two native-resolution transparent layers. Weather only needs 24 fps,
// including on a high refresh rate display. Neither layer ticks the game.
function skyLayer(key,width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  return {key,canvas,g:canvas.getContext('2d'),frame:-1};
}
let titleRings,weather;
const scenery=createOrbitalScenery(()=>{canvasDirty=true;});
function sunTexture(){return loadSun(()=>{canvasDirty=true;});}
// When the well collapses, light reaches the belt through the old disk.
function drawFirstLight(x,y,r,t){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.125);
  const haze=ctx.createRadialGradient(0,0,0,0,0,r);
  haze.addColorStop(0,'#fffde8');
  haze.addColorStop(.07,'#ffe793');
  haze.addColorStop(.32,'#ffa75680');
  haze.addColorStop(1,'#ff896000');
  ctx.fillStyle=haze;
  ctx.fillRect(-r,-r,2*r,2*r);
  ctx.globalAlpha=.9;
  const flare=ctx.createLinearGradient(-r,0,r,0);
  flare.addColorStop(0,'#f9a24200');
  flare.addColorStop(.5,'#fffde6');
  flare.addColorStop(1,'#f9a24200');
  ctx.fillStyle=flare;
  for(let i=0;i<4;i++){
    ctx.save();
    ctx.rotate(i*Math.PI/4);
    ctx.scale(i===0 ? 1 : .23+.05*Math.sin(t*.8+i*4),1);
    ctx.beginPath();
    ctx.moveTo(-r,0);
    ctx.lineTo(0,-r*.015);
    ctx.lineTo(r,0);
    ctx.lineTo(0,r*.015);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle='#fffde7';
  ctx.beginPath();
  ctx.arc(0,0,r*.048,0,Math.PI*2);
  ctx.fill();
  ctx.restore();
}

// Bake the halo, ice rings and opaque limb at the planet atlas's own
// resolution. The camera and weather move independently of this layer.
function paintPlanet(g,wc,cx,cy,size){
  const halo=g.createRadialGradient(cx,cy,size*.38,cx,cy,size*.76);
  halo.addColorStop(0,wc.accent+'77');
  halo.addColorStop(1,wc.accent+'00');
  g.fillStyle=halo;
  g.fillRect(cx-size,cy-size,size*2,size*2);
  drawGlobe(g,coreMedia.worlds,wc.id,cx,cy,size*60/128,wc.accent);
}

function drawCinematicWorldBackdrop(wc){
  const t=reducedMotion.matches?0:performance.now()*.001;
  if(wc.id===terminus.id){
    const map=state==='worldselect'||state==='worldloading';
    const dawn=state==='cutscene'
    ? narrative.sceneId===worldOutroScenes[terminus.id].id||narrative.sceneId===campaignConvergenceScene.id
    : !map&&room===terminus.rooms&&!blackHole;
    if(dawn){
      drawFirstLight(W*.77,H*.29,Math.min(W,H)*.42,t);
      return;
    }
    if(!map&&blackHole?.hollowSun&&state!=='cutscene')return;
    const depth=map||state==='cutscene' ? .17 : .1+.006*room;
    const x=W*.77,y=H*.29,r=Math.min(W,H)*depth;
    if(!map){
      // Occlude the distant stars while keeping the disk dimmer than attacks.
      ctx.save();
      ctx.globalAlpha=1;
      ctx.fillStyle='#03030a';
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    drawHollowSun(ctx,sunTexture(),x,y,r,t);
    return;
  }
  if(coreMedia.worlds&&wc.id>=0){
    const size=Math.floor(Math.min(W,H)*.51);
    const x=Math.floor(W*.758-size/2),y=Math.floor(H*.287-size/2);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    // The globe's dark backing is always opaque, even in a dim scene.
    // Bake the scene opacity into the other layers instead of fading the backing.
    const opacity=ctx.globalAlpha;
    const planet=getRenderSprite('planet-'+wc.id+'-'+opacity,416,416,g=>{
      g.globalAlpha=opacity;
      paintPlanet(g,wc,208,208,256);
    });
    const left=x-size*40/128,top=y-size*40/128,span=size*208/128;
    if(planet&&!spriteLost(planet)){
      ctx.globalAlpha=1;
      ctx.drawImage(planet,left,top,span,span);
      ctx.globalAlpha=opacity;
    }else paintPlanet(ctx,wc,x+size/2,y+size/2,size);
    if(!reducedMotion.matches){
      if(!weather){
        weather=skyLayer(wc.id,208,208);
        weather.g?.translate(40,40);
      }
      const frame=Math.floor(t*24);
      if(weather.g&&(weather.frame!==frame||weather.key!==wc.id)){
        weather.g.clearRect(-40,-40,208,208);
        drawPlanetWeather(weather.g,wc.id,frame/24);
        weather.frame=frame;
        weather.key=wc.id;
      }
      ctx.drawImage(weather.canvas,left,top,span,span);
    }
    ctx.restore();
    return;
  }
  const unit=Math.min(W,H);
  ctx.save();
  // World landmarks are intentionally oversized, low-contrast silhouettes.
  // The gameplay grid and combat actors are rendered above this scenery.
  const haze=ctx.createRadialGradient(W*.78,H*.3,2,W*.78,H*.3,Math.max(W,H)*.6);
  haze.addColorStop(0,(wc.accent||'#72f6ff')+'14');
  haze.addColorStop(1,'#02040d00');
  ctx.fillStyle=haze;
  ctx.fillRect(0,0,W,H);
  if(wc.id===0){
    // ASHEN REACH: a huge ball of living fire, with turbulent surface currents and licking flames.
    const x=W*.79,y=H*.23,r=unit*.17;
    const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*2.05);
    halo.addColorStop(0,'#ff672c24');
    halo.addColorStop(.48,'#e94b2520');
    halo.addColorStop(1,'#ff4b1800');
    ctx.fillStyle=halo;
    ctx.fillRect(x-r*2.1,y-r*2.1,r*4.2,r*4.2);
    // Flames rise and curl around the silhouette, rather than forming solar rays.
    ctx.save();
    ctx.translate(x,y);
    for(let i=0;i<30;i++){
      const a=i*Math.PI*2/30,inner=r*(.91+.035*Math.sin(t*1.8+i)),length=r*(.16+.11*(.5+.5*Math.sin(t*1.45+i*2.17))),width=r*(i%3===0?.095:.06);
      ctx.save();
      ctx.rotate(a);
      ctx.globalAlpha=.2+.08*(.5+.5*Math.sin(t*1.6+i));
      ctx.fillStyle=i%3===0?'#ffcf68':'#ff6333';
      ctx.beginPath();
      ctx.moveTo(inner,-width*.55);
      ctx.quadraticCurveTo(inner+length*.35,-width*.5,inner+length*.72,-width*.12);
      ctx.quadraticCurveTo(inner+length*1.1,0,inner+length*.72,width*.12);
      ctx.quadraticCurveTo(inner+length*.25,width*.5,inner,width*.55);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    const fireball=ctx.createRadialGradient(x-r*.32,y-r*.35,r*.025,x,y,r);
    fireball.addColorStop(0,'#ffe8a0');
    fireball.addColorStop(.2,'#ffb044');
    fireball.addColorStop(.48,'#ff702c');
    fireball.addColorStop(.73,'#d63825');
    fireball.addColorStop(.92,'#71202a');
    fireball.addColorStop(1,'#27101c');
    ctx.fillStyle=fireball;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
    // Rolling plasma streams animate across the surface.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,r*.985,0,Math.PI*2);
    ctx.clip();
    for(let i=0;i<24;i++){
      const yy=y-r+i*r*.085+Math.sin(t*1.25+i*.8)*r*.045;
      ctx.globalAlpha=.12+.09*(.5+.5*Math.sin(t*1.7+i));
      ctx.strokeStyle=i%3===0?'#ffd06a':'#9f2428';
      ctx.lineWidth=r*(i%4===0?.055:.025);
      ctx.beginPath();
      ctx.moveTo(x-r,yy);
      ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t+i)*r*.15,x+r*.25,yy+Math.cos(t*.9+i)*r*.12,x+r,yy+Math.sin(t*1.1+i)*r*.07);
      ctx.stroke();
    }
    ctx.restore();
    // Sparks drift upward around the fireball.
    for(let i=0;i<24;i++){
      const px=x+Math.sin(i*2.4+t*(.35+i%4*.08))*r*(1.05+(i%3)*.12),py=((i*47-t*(10+i%5*4))%(H+30)+H+30)%(H+30)-15;
      ctx.globalAlpha=.1+.1*(.5+.5*Math.sin(t*2+i));
      ctx.fillStyle=i%3?'#ff9b53':'#ffe4a0';
      ctx.fillRect(px,py,1+(i%2),1+(i%2));
    }
  }else if(wc.id===1){
    // CRYO ARCHIVE: a ringed ice giant, mostly shadowed to preserve combat readability.
    const x=W*.79,y=H*.24,r=unit*.155;
    const planet=ctx.createRadialGradient(x-r*.45,y-r*.42,r*.02,x,y,r);
    planet.addColorStop(0,'#9ddde9');
    planet.addColorStop(.3,'#397a9c');
    planet.addColorStop(.72,'#16334d');
    planet.addColorStop(1,'#07101f');
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.24+t*.035);
    ctx.globalAlpha=.3;
    ctx.strokeStyle='#a9f4ff';
    ctx.lineWidth=unit*.035;
    ctx.beginPath();
    ctx.ellipse(0,0,r*1.65,r*.42,0,0,Math.PI*2);
    ctx.stroke();
    ctx.globalAlpha=.18;
    ctx.strokeStyle='#d6fcff';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.ellipse(0,0,r*1.78,r*.47,0,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
    ctx.globalAlpha=1;
    ctx.fillStyle=planet;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.clip();
    ctx.globalAlpha=.2;
    ctx.strokeStyle='#b4f8ff';
    ctx.lineWidth=2;
    for(let i=0;i<9;i++){
      const yy=y-r+i*r*.23+Math.sin(t*.7+i*.65)*3;
      ctx.beginPath();
      ctx.moveTo(x-r,yy);
      ctx.bezierCurveTo(x-r*.3,yy+8+Math.sin(t+i)*2,x+r*.3,yy-7,x+r,yy+4);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha=.22;
    ctx.strokeStyle='#a8eaff';
    ctx.lineWidth=1;
    for(let i=0;i<8;i++){
      const px=(i*127+t*3)%(W+20)-10,py=(i*79+Math.sin(t+i)*18)%H;
      ctx.beginPath();
      ctx.moveTo(px,py-5-i%3*2);
      ctx.lineTo(px+3,py);
      ctx.lineTo(px,py+5+i%3*2);
      ctx.lineTo(px-3,py);
      ctx.closePath();
      ctx.stroke();
    }
  }else if(wc.id===2){
    // VERDANT RUIN: a planet wrapped in living vines, with animated tendrils and glowing nodes.
    const x=W*.8,y=H*.24,r=unit*.17;
    const planet=ctx.createRadialGradient(x-r*.38,y-r*.4,r*.035,x,y,r);
    planet.addColorStop(0,'#356d50');
    planet.addColorStop(.4,'#183b2d');
    planet.addColorStop(.76,'#0b211c');
    planet.addColorStop(1,'#030b0d');
    ctx.fillStyle=planet;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
    // Broad looping vines cross the planet's face and slowly crawl over its surface.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,r*.99,0,Math.PI*2);
    ctx.clip();
    for(let i=0;i<11;i++){
      const yy=y-r+i*r*.19+Math.sin(t*.65+i*.9)*r*.055;
      ctx.globalAlpha=.16+.06*(.5+.5*Math.sin(t+i));
      ctx.strokeStyle=i%3===0?'#a0d878':'#3f8b55';
      ctx.lineWidth=i%3===0?3.5:2.3;
      ctx.beginPath();
      ctx.moveTo(x-r,yy);
      ctx.bezierCurveTo(x-r*.55,yy+Math.sin(t*.7+i)*r*.2,x-r*.1,yy-Math.cos(t*.6+i)*r*.2,x+r*.15,yy+Math.sin(t*.8+i)*r*.13);
      ctx.bezierCurveTo(x+r*.45,yy+Math.cos(t*.65+i)*r*.2,x+r*.6,yy-Math.sin(t*.7+i)*r*.16,x+r,yy+Math.cos(t+i)*r*.1);
      ctx.stroke();
      if(i%2===0){
        const nx=x+Math.sin(t*.45+i)*r*.35,ny=yy+Math.cos(t*.5+i)*r*.12;
        ctx.globalAlpha=.22+.1*(.5+.5*Math.sin(t*2+i));
        ctx.fillStyle='#a8f58a';
        ctx.beginPath();
        ctx.arc(nx,ny,2.5+Math.sin(t*2+i)*.7,0,Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
    // Tendrils grow in from the edges, swaying slowly; leaf pairs move with each vine.
    ctx.lineCap='round';
    for(let i=0;i<8;i++){
      const left=i%2===0, bx=left?W*.015:W*.985, by=H*(.22+(i%4)*.2), dir=left?1:-1;
      const sway=Math.sin(t*.65+i*1.3)*W*.018, reach=W*(.045+(i%3)*.012);
      ctx.globalAlpha=.19;
      ctx.strokeStyle='#3e8551';
      ctx.lineWidth=2.5+(i%2);
      ctx.beginPath();
      ctx.moveTo(bx,by+H*.16);
      ctx.bezierCurveTo(bx+dir*reach*.3+sway,by+H*.04,bx+dir*reach*.15-sway,by-H*.05,bx+dir*reach+sway,by-H*.14);
      ctx.stroke();
      for(let j=0;j<3;j++){
        const q=(j+1)/4,lx=bx+dir*reach*q+sway*q,ly=by+H*.16-H*.3*q+Math.sin(t*.65+i*1.3)*8*q;
        ctx.save();
        ctx.translate(lx,ly);
        ctx.rotate(dir*(.35+Math.sin(t*.8+i+j)*.16));
        ctx.beginPath();
        ctx.ellipse(dir*5,-2,3.2,8,0,0,Math.PI*2);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Spores pulse and drift around the living planet.
    for(let i=0;i<20;i++){
      const px=(i*97+t*(2+i%3)*2)%(W+16)-8,py=(i*59+Math.sin(t*.6+i)*12+H)%H;
      ctx.globalAlpha=.1+.12*(.5+.5*Math.sin(t*1.8+i));
      ctx.fillStyle='#9affbc';
      ctx.beginPath();
      ctx.arc(px,py,1+i%2,0,Math.PI*2);
      ctx.fill();
    }
  }else if(wc.id===3){
    // EVENT HORIZON: a huge distant black hole with a broken, slowly rotating accretion ring.
    const x=W*.78,y=H*.27,r=unit*.17;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(-.32+t*.032);
    for(let i=0;i<5;i++){
      ctx.globalAlpha=.1+i*.025;
      ctx.strokeStyle=i%2?'#e68dff':'#8d77ff';
      ctx.lineWidth=2+i*.4;
      ctx.beginPath();
      ctx.ellipse(0,0,r*(1+i*.13),r*(.3+i*.035),0,i*.28,Math.PI*1.7+i*.22);
      ctx.stroke();
    }
    ctx.restore();
    const halo=ctx.createRadialGradient(x,y,r*.45,x,y,r*1.5);
    halo.addColorStop(0,'#090617');
    halo.addColorStop(.52,'#4b267a28');
    halo.addColorStop(1,'#4b267a00');
    ctx.fillStyle=halo;
    ctx.fillRect(x-r*1.5,y-r*1.5,r*3,r*3);
    const hole=ctx.createRadialGradient(x-r*.15,y-r*.18,1,x,y,r*.78);
    hole.addColorStop(0,'#000');
    hole.addColorStop(.72,'#03030a');
    hole.addColorStop(.9,'#100b25');
    hole.addColorStop(1,'#080712');
    ctx.fillStyle=hole;
    ctx.beginPath();
    ctx.arc(x,y,r*.78,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle='#d6b0ff';
    ctx.globalAlpha=.18;
    ctx.lineWidth=1;
    for(let i=0;i<13;i++){
      const a=i*2.399+t*.045,rr=r*(.9+(i%4)*.18),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;
      ctx.beginPath();
      ctx.moveTo(px,py);
      ctx.lineTo(px+Math.cos(a+.4)*(8+i%3*5),py+Math.sin(a+.4)*(8+i%3*5));
      ctx.stroke();
    }
  }
  ctx.restore();
}
