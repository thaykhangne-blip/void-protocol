import { fireElementalAutoAttack } from './elemental.js?v=4';
import { fireNatureAutoAttack } from './nature.js?v=4';
import { fireFlashAutoAttack } from './flash.js?v=5';
import { fireNovaAutoAttack } from './nova.js?v=5';
import { fireProjectileAutoAttack } from './projectile.js?v=4';
// Core-specific primary auto-attack dispatch. Runtime state and callbacks are injected from game.js.
export function executeAutoAttack(context) {
 const {player,blackHole,enemies,addEnergy,core,CORE_TARGET_RANGE,getPrimaryAttackTarget,aim,
  sfx,withinCoreRange,dist,skillFx,applyDamage,addLightningArc,energy,firePhaseFlowAttack}=context;
 const coreId=core?.id||'ember';
 const target=getPrimaryAttackTarget();
 if(!target&&!aim)return null;
 // Free shots keep their normal cooldown, but empty space cannot charge
 // energy, weapons, or the counters for extra attacks.
 if(target){
  player.voidWeaponOnPrimaryAttack?.(target);
  addEnergy(1);
 }
 const extendedProjectileCore=['ember','frost','remielle','elemental'].includes(coreId);
 const attackProjectileRange=extendedProjectileCore?CORE_TARGET_RANGE*1.5:CORE_TARGET_RANGE;
 const focus=coreId==='corvus'&&aim?aim:target||aim,dx=focus.x-player.x,dy=focus.y-player.y;
 const angle=Math.atan2(dy,dx);
 const locals={coreId,target,angle,extendedProjectileCore,attackProjectileRange};
 const lockAim=aim&&player.homingProjectiles>0;
 const firstBullet=lockAim?context.bullets.length:0;
 if(coreId==='corvus'){
  sfx('shoot_corvus');
  context.reapCrescent(target,angle,context.applyDamage,context.omegaEcho);
 }else if(!target&&(coreId==='nature'||coreId==='flash')){
  // Vines and lightning need a live object for their normal hit effects.
  const scale=Math.min(1,attackProjectileRange/(Math.hypot(dx,dy)||1));
  const tip={x:player.x+dx*scale,y:player.y+dy*scale};
  sfx('shoot_'+coreId);
  if(coreId==='flash')addLightningArc(player,tip);
  else skillFx.push({type:'natureVine',x:player.x,y:player.y,tx:tip.x,ty:tip.y,life:.24,max:.24,radius:10,color:'#70e58a'});
 }else if(coreId==='elemental')fireElementalAutoAttack(context,locals);
 else if(coreId==='nature')fireNatureAutoAttack(context,locals);
 else if(coreId==='flash')fireFlashAutoAttack(context,locals);
 else if(coreId==='nova')fireNovaAutoAttack(context,locals);
 else fireProjectileAutoAttack(context,locals);
 // Homing Guidance must respect the pilot's target, even when a boss
 // would otherwise take priority on the first flight update.
 if(lockAim)for(let i=firstBullet;i<context.bullets.length;i++){
  const shot=context.bullets[i];
  shot.homingTargetLocked=true;
  shot.homingTarget=target;
 }
 if(target&&coreId==='remielle'){player.phaseFlowAttackCount=(player.phaseFlowAttackCount||0)+1;if(player.phaseFlowAttackCount>=3){player.phaseFlowAttackCount=0;firePhaseFlowAttack('ELEMENTAL AUTO ATTACK FLIGHT');}}
 if(target&&coreId==='nova'&&player.prismEcho){player.prismEchoCount=(player.prismEchoCount||0)+1;if(player.prismEchoCount>=5){player.prismEchoCount=0;const echoTarget=enemies.filter(e=>e.hp>0&&e!==target&&withinCoreRange(player,e)).sort((a,b)=>dist(player,a)-dist(player,b))[0]||(!blackHole?.inactive&&blackHole&&blackHole.hp>0&&withinCoreRange(player,blackHole)?blackHole:null);if(echoTarget){const radius=92;skillFx.push({type:'aetherRingPulse',x:echoTarget.x,y:echoTarget.y,life:.42,max:.42,radius,innerRadius:10,inward:true,color:'#ffffff'});for(const nearby of enemies){if(nearby.hp>0&&dist(nearby,echoTarget)<=radius)applyDamage(nearby,player.damage*.55*(player.laserDamageMult||1),'#ffffff',false,'AETHER GRAVITY ECHO');}if(echoTarget===blackHole)applyDamage(blackHole,player.damage*.55*(player.laserDamageMult||1),'#ffffff',false,'AETHER GRAVITY ECHO');}}}
 const sovereignRate=coreId==='corvus'&&player.sovereign>0?1.35:1;
 const missingHp=coreId==='vengeance'?1-Math.max(0,Math.min(1,player.hp/Math.max(1,player.maxHp))):0;const vengeanceRate=coreId==='vengeance'?Math.min(1.6,1+.45*missingHp+((player.bloodlettingTimer||0)>0?.25:0)):1;return 1/(player.fireRate*sovereignRate*vengeanceRate*(player.ultHaste>0?1.7:1)*(1+(energy/100)*.08*(player.overclockRelay||0)))}
