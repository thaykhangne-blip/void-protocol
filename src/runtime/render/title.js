let hoveredWorldPreview=null,paintChart;

// The accretion disk is drawn once at a fixed resolution. Only the orbiting
// lights and stars need animation. Keep this texture independent of viewport size.
function drawMenuSingularity(g,width,height){
  g.translate(width/2,height/2);
  g.rotate(-.29);
  const halo=g.createRadialGradient(0,0,130,0,0,550);
  halo.addColorStop(0,'#d4c3ff');
  halo.addColorStop(.12,'#9265ffba');
  halo.addColorStop(.38,'#5b42c74a');
  halo.addColorStop(1,'#13204700');
  g.fillStyle=halo;
  g.fillRect(-560,-560,1120,1120);
  const spectrum=g.createLinearGradient(-530,0,530,0);
  for(const [offset,color] of [[0,'#2744ae00'],[.24,'#4fcaff'],[.46,'#f5f0ff'],[.68,'#db91ff'],[.8,'#9359fc'],[1,'#454cce00']]){
    spectrum.addColorStop(offset,color);
  }
  g.strokeStyle=spectrum;
  function arc(x,y,r,h,start,end,weight,opacity){
    g.globalAlpha=opacity;
    g.lineWidth=weight;
    g.beginPath();
    g.ellipse(x,y,r,h,0,start,end);
    g.stroke();
  }
  function bands(start,end){
    g.globalCompositeOperation='lighter';
    for(let i=0;i<95;i++){
      const r=184+i*3.75;
      arc(0,0,r,r*.195,start,end,i%9===0?2.1:.8,(1-i/96)*(.13+.09*Math.cos(i*.7)));
    }
    for(let i=0;i<450;i++){
      const a=start+(end-start)*((i*.618)%1);
      const r=182+((i*113)%305);
      arc(0,0,r,r*.195,a,Math.min(end,a+.03+(i%31)*.008),.7+i%4*.32,.12+(i%13)*.021);
    }
    g.globalCompositeOperation='source-over';
    g.globalAlpha=1;
  }
  bands(Math.PI,Math.PI*2);
  const aperture=g.createRadialGradient(0,0,0,0,0,183);
  aperture.addColorStop(0,'#01020a');
  aperture.addColorStop(.75,'#030514');
  aperture.addColorStop(.92,'#151135');
  aperture.addColorStop(.975,'#8661ed');
  aperture.addColorStop(1,'#e6dcff');
  g.fillStyle=aperture;
  g.beginPath();
  g.arc(0,0,183,0,Math.PI*2);
  g.fill();
  g.shadowColor='#9e74ff';
  g.shadowBlur=12;
  arc(0,0,184,184,0,Math.PI*2,3,1);
  g.shadowBlur=0;
  for(let i=0;i<30;i++)arc(0,0,187+i*2,187+i,0,Math.PI*2,1,.2/(1+.18*i));
  bands(0,Math.PI);
  g.globalAlpha=1;
}

function drawMenuCinematicBackground(still=false){
  const portrait=innerWidth<=1100&&innerHeight>=innerWidth;
  if(coreMedia.horizon||still){
    ctx.fillStyle='#040522';
    ctx.fillRect(0,0,W,H);
    if(!coreMedia.horizon)return;
    const w=portrait?Math.max(W,Math.min(H*.85,W*1.74)):Math.max(W,H*1.6);
    const h=Math.round(w*9/16);
    const x=Math.round(portrait?Math.max(W-w,W*.5-w*.72):(W-w)*.67);
    const y=portrait?0:Math.floor((H-h)*.45);
    ctx.drawImage(coreMedia.horizon,x,y,Math.round(w),h);
    if(still)return;
    if(!reducedMotion.matches){
      if(!titleRings)titleRings=skyLayer('horizon',640,360);
      const frame=Math.floor(performance.now()*.03);
      if(titleRings.g&&titleRings.frame!==frame){
        titleRings.g.clearRect(0,0,640,360);
        drawHorizonRings(titleRings.g,frame/30);
        titleRings.frame=frame;
      }
      ctx.save();
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(titleRings.canvas,x,y,Math.round(w),h);
      ctx.restore();
    }
    // A slow field of twinkling pixels, with rare four-point stars.
    const tick=reducedMotion.matches?0:Math.floor(performance.now()/90);
    for(let i=0;i<86;i++){
      const sx=(i*337+87)%W,sy=(i*i*61+41)%H;
      if(Math.hypot(sx-x-w*.72,sy-y-h*.42)<h*.2)continue;
      const p=(i*13+tick)%41;
      ctx.fillStyle=i%3?'#acbffe':'#fff8cb';
      if(p>32){
        ctx.fillRect(sx,sy,2,2);
        if(p===35||p===36){
          ctx.fillRect(sx-2,sy,6,2);
          ctx.fillRect(sx,sy-3,2,8);
        }
      }
    }
    return;
  }
  const t=reducedMotion.matches?0:performance.now()*.001;
  const x=portrait?W*.5:W*.72,y=portrait?H*.17:H*.49;
  const size=portrait?Math.min(W*1.25,H*.63):Math.min(W*.82,H*1.36);
  ctx.save();
  ctx.fillStyle='#030613';
  ctx.fillRect(0,0,W,H);
  for(let i=0;i<Math.max(100,Math.floor(W*H/3500));i++){
    const z=(i%3)+1,xx=((i*137.5+t*(2+z*3))%(W+30))-15,yy=(i*79.7+Math.sin(t*.25+i)*10)%H;
    ctx.globalAlpha=.2+.45*(.5+.5*Math.sin(t*1.3+i));
    ctx.fillStyle=i%7===0?'#b9a7ff':i%5===0?'#72f6ff':'#d8e5ff';
    ctx.fillRect(xx,yy,z*.58,z*.58);
  }
  ctx.globalAlpha=1;
  const disk=getRenderSprite('menu-singularity',1120,1120,drawMenuSingularity);
  if(disk)ctx.drawImage(disk,x-size/2,y-size/2,size,size);
  ctx.translate(x,y);
  ctx.rotate(-.29);
  for(let i=0;i<cores.length;i++){
    const angle=t*(.045+i*.002)+i*2.4,r=size*(.295+(i%3)*.051);
    const ox=Math.cos(angle)*r,oy=Math.sin(angle)*r*.72;
    const color=cores[i].color;
    ctx.globalAlpha=.35;
    ctx.strokeStyle=color;
    ctx.beginPath();
    ctx.ellipse(0,0,r,r*.72,0,angle-.23,angle);
    ctx.stroke();
    ctx.globalAlpha=.9;
    ctx.fillStyle=color;
    ctx.shadowColor=color;
    ctx.shadowBlur=10;
    ctx.beginPath();
    ctx.arc(ox,oy,Math.max(2,size*.0045),0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;
  }
  ctx.restore();
}

function drawFlightSky(wc,x,y,time){
  if(!reducedMotion.matches)drawAtmosphere(ctx,W,H,wc.id,x,y,time);
  drawSectorSky(ctx,W,H,wc,stars,x,y,time);
}
