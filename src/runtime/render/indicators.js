let lastStatusMarkup;
function renderStatusHud(){
  const host=hud.statusHud;
  const effects=[];
  if(core?.id==='corvus'){
    const full=player.crows===crowCap();
    if(player.sovereign>0)effects.push({icon:'☾',label:'Crow dive',value:'100% ATK',permanent:true,type:'buff',color:core.color});
    else effects.push({icon:'☾',label:full?'Retribution ready':'Grudge',value:player.crows+'/'+crowCap(),permanent:true,type:'buff',color:full?'#f2e5ff':core.color});
    for(const [label,time] of [['Perfect Counter',player.veilWindow],['Raven’s Veil',player.skillActive],['Next Siphon ×2',player.siphonTime],['Siphon cooldown',player.reapCooldown],['Nevermore',player.sovereign]]){
      if(time>0)effects.push({icon:'✦',label,time,type:'buff',color:core.color});
    }
  }
  if(core?.id==='elemental'&&(player.elementalEmpowerTimer||0)>0)effects.unshift({icon:'◈',label:'Elemental Convergence',time:player.elementalEmpowerTimer,type:'buff',color:'#ff71cd',className:'elemental-convergence'});
  if(core?.id==='nova'&&player?.voidWeaponPassive==='eventide-array'&&hasAetherEventideSingularity()){
    const rank=Math.max(1,Math.min(5,player.voidWeaponRank||1));
    const reduction=Math.round([15,20,25,30,35][rank-1]);
    effects.unshift({icon:'◉',label:'Eventide Aegis · '+reduction+'% DMG Reduction',value:reduction+'%',permanent:true,type:'buff',color:'#fff7cf',className:'eventide-aegis'});
  }
  if(core?.id==='remielle')effects.push({icon:'✧',label:'VOID BURST',value:String(player.voidflares||0)+'/'+String(player.maxVoidflares||3),permanent:true,type:'buff',color:'#ff9ed8'});
  if(player.inv>0)effects.push({icon:'✧',label:'Invulnerable',time:player.inv,type:'buff',color:'#b9f8ff'});
  if(core?.id==='ember'&&(player.skillActive||0)>0)effects.push({icon:'♨',label:'Ring of Fire',time:player.skillActive,type:'buff',color:'#ff4b2e'});
  if(core?.id==='frost'&&(player.frostEmpowerTimer||0)>0)effects.push({icon:'✧',label:'Crystal Ascendancy',time:player.frostEmpowerTimer,type:'buff',color:'#a8f4ff'});
  if(core?.id==='frost'&&(player.frostEmergencyTimer||0)>0)effects.push({icon:'⬡',label:'Emergency Ward',time:player.frostEmergencyTimer,type:'buff',color:'#dffbff'});
  if(core?.id==='remielle'&&(player.skillActive||0)>0){
    effects.push({icon:'✧',label:'Prism Flight',time:player.skillActive,type:'buff',color:'#ff9ed8'});
    if((player.skillShieldHp||0)>0)effects.push({icon:'⬡',label:'Dawn Shield '+Math.ceil(player.skillShieldHp),time:player.skillShield,type:'buff',color:'#ffb7e7'});
  }
  if((player.ultHaste||0)>0)effects.push({icon:'ϟ',label:'Overclock',time:player.ultHaste,type:'buff',color:'#c18aff'});
  const markup=effects.slice(0,6).map(e=>{
    const permanent=!!e.permanent,display=permanent?(e.value??e.label):(Number.isFinite(e.time)?e.time.toFixed(1)+'s':'');
    const detail=permanent?e.label:(e.label+': '+(Number.isFinite(e.time)?e.time.toFixed(1)+'s remaining':''));
    return '<div class="status-chip '+e.type+(e.className?' '+e.className:'')+'" title="Player · '+detail+'"><span class="status-icon" style="color:'+e.color+'">'+perkIcon(e.icon,e.label)+'</span><span class="status-time">'+display+'</span></div>';
  }).join('');
  if(markup!==lastStatusMarkup){
    host.innerHTML=markup;
    lastStatusMarkup=markup;
  }
  const display=effects.length?'grid':'none';
  if(host.style.display!==display)host.style.display=display;
}

// Scale the player's artwork in local space. The physical radius and all
// world-space ability ranges stay in gameplay units.
const CORE_ART_SCALE=1.25;

// Small cyan and gold chevrons beside the hull bar echo the E and Q keys.
// Use the combat clock so the short inward movement freezes on pause.
function drawReadyMark(x,y,side,since,color){
  if(since===null||state!=='playing')return;
  const age=combatVisuals.time-since;
  const shift=reducedMotion.matches||age<0?0:Math.max(0,1-age/.35);
  ctx.save();
  ctx.translate(Math.round(x+side*(4+shift*shift*6)),y);
  ctx.scale(side,1);
  ctx.beginPath();
  ctx.moveTo(3,-3);
  ctx.lineTo(0,0);
  ctx.lineTo(3,3);
  ctx.lineWidth=4;
  ctx.strokeStyle='#03111e';
  ctx.stroke();
  ctx.lineWidth=2;
  ctx.strokeStyle=color;
  ctx.stroke();
  ctx.restore();
}

function drawDashChargeDiamonds(visualRadius,barY){
  if(!player||!core||state!=='playing')return;
  const cap=dashChargeCapacity(),charges=Math.min(cap,Math.max(0,player.dashCharges??1));
  const size=4.5,spacing=13,totalW=(cap-1)*spacing+size*2;
  let y=player.y+Math.max(player.r+16,visualRadius+9);
  if(y+size>H-4)y=barY-size-(core.id==='vengeance'?14:5);
  const startX=player.x-totalW/2+(cap>1?0:0);
  const pulse=reducedMotion.matches?0:.5+.5*Math.sin(performance.now()*.009);
  for(let i=0;i<cap;i++){
    const x=startX+size+i*spacing,ready=i<charges;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x,y-size);
    ctx.lineTo(x+size,y);
    ctx.lineTo(x,y+size);
    ctx.lineTo(x-size,y);
    ctx.closePath();
    ctx.lineWidth=1.15;
    ctx.strokeStyle=ready?'#d8f3ff':'#62728d';
    ctx.fillStyle=ready?'#9fe8ff':'rgba(8,15,29,.92)';
    ctx.shadowColor=ready?'#72dfff':'transparent';
    ctx.shadowBlur=ready?5+pulse*5:0;
    if(ready)ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
