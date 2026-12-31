// A campaign drop is already owned when its box appears. The saved
// queue records unshown notices, never rolls that still need granting.
let fieldDelivery = null;

function startFieldDelivery(){
  if(survival || currentWorld < 0 || ![5,10,15,20].includes(room))return;
  const grant = resolveVoidWeaponMilestoneReward(saveData,currentWorld,room);
  if(!grant.awarded)return;
  saveData=grant.saveData;
  persist();
  const x=blackHole?.x ?? W/2, y=blackHole?.y ?? H/2;
  fieldDelivery={pilot:player,reward:grant.reward,age:0,x:x/W,y:y/H};
}

function showRegistryNotice(){
  const notice={title:'Companion slot unlocked',caption:'Equip one in Core Loadout',id:'solace',color:deliveryTints.companion};
  fieldDelivery={pilot:player,age:.55,notice};
  const status=$('deliveryStatus');
  if(status)status.textContent=notice.title+' · '+notice.caption;
}

function updateFieldDelivery(dt){
  if(!player || currentWorld<0 || survival)return;
  if(!['playing','collapse','portal'].includes(state))return;
  if(fieldDelivery?.pilot!==player)fieldDelivery=null;
  if(!fieldDelivery){
    // Resume an interrupted reveal, including saves from the old modal.
    const pending=saveData.pendingVoidWeaponRewards?.[0];
    if(!pending || state!=='playing' || player.roomEntry)return;
    fieldDelivery={pilot:player,reward:pending,age:0,x:player.x/W,y:player.y/H};
  }
  const drop=fieldDelivery;
  drop.age+=dt;
  if(!drop.notice && drop.age>=.55){
    const {reward}=drop;
    const item=deliveryItem(reward);
    const extra=reward.convertedFragments;
    const title=item ? item.name : '+'+reward.amount+' Nexus Fragments';
    const caption=extra ? 'Converted to '+extra+' Nexus Fragments' :
      item ? item.rarity+' '+(reward.type==='companion'?'companion':'weapon') : 'Mystery Delivery';
    drop.notice={title,caption,id:item?.id||'fragments',color:deliveryColor(reward)};
    const status=$('deliveryStatus');
    if(status)status.textContent=caption+' · '+title;
    saveData.pendingVoidWeaponRewards=saveData.pendingVoidWeaponRewards.filter(r=>r.claimKey!==reward.claimKey);
    persist();
    sfx(item?'supply_'+item.rarity:'purchase');
  }
  if(drop.age>3.4)fieldDelivery=null;
}

function drawFieldDelivery(){
  const drop=fieldDelivery;
  if(!drop || drop.pilot!==player || survival || currentWorld<0 ||
     !['playing','collapse','portal'].includes(state))return;
  const age=drop.age, quiet=reducedMotion.matches;
  const color=drop.notice?.color||deliveryColor(drop.reward);
  ctx.save();
  ctx.shadowBlur=0;
  ctx.imageSmoothingEnabled=false;
  if(drop.reward && age<1.35 && state==='collapse'){
    // Land beside the collapse so the boss label stays clear.
    const below=drop.y<.68;
    const x=Math.max(54,Math.min(W-54,drop.x*W));
    const y=Math.max(92,Math.min(H-68,drop.y*H+(below?76:-110)));
    const open=Math.max(0,(age-.55)/.8);
    const lift=quiet?0:Math.max(0,1-age/.42)**2*72;
    const travel=quiet?0:open*open;
    const cx=x+(player.x-x)*travel;
    const cy=y+(player.y-y)*travel-lift+(quiet?0:Math.sin(open*Math.PI)*(below?46:-46));
    ctx.globalAlpha=Math.min(1,(1-open)*4);
    if(!quiet){
      ctx.fillStyle=color;
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6+age*.8,r=28+open*51;
        ctx.fillRect(cx+Math.cos(angle)*r,cy+Math.sin(angle)*r,3,3);
      }
    }
    drawIcon(ctx,drop.notice?.id||'chest',cx,cy,open?44-18*travel:51);
  }
  if(drop.notice){
    const {id,title,caption}=drop.notice;
    const width=Math.min(330,W-32);
    const top=W<760?Math.min(H*.27,142):H*.10;
    ctx.translate(Math.round((W-width)/2),Math.round(top));
    ctx.globalAlpha=quiet?1:Math.min(1,(3.4-age)*3,(age-.55)*9);
    ctx.fillStyle='#050d20ed';
    ctx.fillRect(0,0,width,56);
    ctx.fillStyle=color;
    ctx.fillRect(0,0,3,56);
    ctx.fillRect(3,0,42,1);
    drawIcon(ctx,id,32,28,35);
    ctx.textAlign='left';
    ctx.font='bold 11px monospace';
    ctx.fillText(caption.toUpperCase(),59,20,width-70);
    ctx.font='bold 16px monospace';
    ctx.fillStyle='#fff';
    ctx.fillText(title,59,41,width-70);
  }
  ctx.restore();
}
