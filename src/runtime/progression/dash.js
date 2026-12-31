function cooldownFactor(){return 1-.10*Math.min(3,player?.cooldownReduction||0)}

function dashChargeCapacity(){return 1+Math.min(1,player?.extraDashChargeRank||0)}

function dashCooldownDuration(){return Math.max(1.4,3.5-Math.min(3,player?.dashPower||0)*.55)*cooldownFactor()}

function performDash(){
  if(!trainingAction('dash')||state!=='playing'||!player)return;
  if((player.dashCharges||0)<=0){indicateUnavailable(hud.dashHud);return;}
  drill?.record('dash');
  sfx('dash');
  const ox=player.x,oy=player.y;
  const {headingX:dx,headingY:dy}=movement;
  const color=core?.id==='elemental'?rainbowCoreColor(rand(0,180)):(core?.color||'#72f6ff');
  // Active wakes follow the pilot. A Corvus rift stays at takeoff and
  // ages immediately, independent of the upgraded Featherstep damage.
  const rift=core?.id==='corvus',duration=rift ? .72 : .26;
  dashTrails.push({x:ox,y:oy,dx,dy,life:duration,max:duration,active:!rift,color,phase:rand(0,Math.PI*2)});
  if(dashTrails.length>8)dashTrails.shift();
  dash=.17;
  if(dashCooldown<=0)dashCooldown=dashCooldownDuration();
  player.dashCharges=Math.max(0,player.dashCharges-1);
  if(player.phaseMomentumRank>0)player.dashMomentumTimer=2.5;
  if(player.phaseBattery)addEnergy(4*player.phaseBattery);
  player.inv=Math.max(player.inv,.25);
  player.x=Math.max(12,Math.min(W-12,player.x+dx*86));
  player.y=Math.max(12,Math.min(H-12,player.y+dy*86));
  if(!drill){
    interceptShots(ox,oy);
    if(core.id==='corvus')corvusDash(ox,oy);
    else castDashForm();
  }
  if(player.voidWeaponPassive==='general-chrono-spindle'){
    if(core.id==='nature')player.natureDroneChargeTimer=Math.max(0,(player.natureDroneChargeTimer||0)-1.5);
    else player.skillCooldown=Math.max(0,(player.skillCooldown||0)-1.5);
  }
  if(core.id==='flash'&&player.ascension>=5)flashDash(ox,oy);
  onRelicDash(ox,oy);
}
