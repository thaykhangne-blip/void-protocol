const coreUpgradeDefs=[
  {id:'atk',name:'ATTACK MATRIX',glyph:'⚔',desc:'+0.5 ATK per rank.',base:40,max:20},
  {id:'crit',name:'CRITICAL LENS',glyph:'✹',desc:'+2 % critical chance per rank.',base:55,max:15},
  {id:'rate',name:'ATK SPEED CONTROL',glyph:'ϟ',desc:'+4% ATK Speed per rank.',base:50,max:20},
  {id:'hull',name:'MAX HP REINFORCEMENT',glyph:'⬡',desc:'+5 Max HP per rank.',base:35,max:20},
  {id:'armor',name:'DEF LATTICE',glyph:'▦',desc:'+2 DEF per rank.',base:45,max:15},
  {id:'speed',name:'PHASE DRIVE',glyph:'➤',desc:'+3% movement speed per rank.',base:45,max:15}
];

function coreUpgradeRank(coreId,id){
  const upgrades=saveData.coreUpgrades||{};
  if(Number.isFinite(Number(upgrades[id])))return Number(upgrades[id]);
  let best=0;
  for(const value of Object.values(upgrades)){if(value&&typeof value==='object')best=Math.max(best,Number(value[id])||0)}
  return best
}

function coreUpgradeCost(def,rank){return Math.floor(def.base*Math.pow(1.34,rank))}

function showVoidWeaponTenPull(rewards,onDone){
  const valid=(rewards||[]).filter(reward=>reward&&reward.claimKey);
  if(!valid.length){onDone?.();return;}
  const single=valid.length===1;
  const rarityRank=reward=>reward.type==='companion'?5:reward.type!=='weapon'?0:reward.rarity==='legendary'?5:reward.rarity==='unique'?4:3;
  const topRank=Math.max(...valid.map(rarityRank));
  const tier=topRank>=5?'gold':topRank>=4?'purple':'blue';
  const accent=tier==='gold'?'#ffd66b':tier==='purple'?'#c69aff':'#72dfff';
  let phase='box',revealed=false,boxOpening=false;
  state='voidWeaponDelivery';
  const overlay=$('overlay'),modal=$('modal');
  overlay.classList.remove('hidden','closing');
  modal.className='modal void-delivery-modal void-ten-pull-modal';
  const render=()=>{
    if(phase==='box'){
      renderDeck(menuHeading('MYSTERY DELIVERY',boxOpening?'OPENING…':single?'ONE REWARD':'TEN REWARDS','chest'),'<div class="void-delivery-stage '+(boxOpening?'is-opening':'is-sealed')+'" style="--delivery-accent:'+accent+'"><div class="void-delivery-orbit orbit-one"></div><div class="void-delivery-orbit orbit-two"></div><div class="void-delivery-scan" aria-hidden="true"></div><div class="void-delivery-rune-ring" aria-hidden="true">◇ · ✦ · ◇ · ✧ · ◇ · ✦ · ◇ · ✧</div><div class="void-delivery-box">'+icon('chest','')+'<span class="delivery-box-glow"></span><span class="delivery-box-lid"></span><span class="delivery-box-mark">'+(boxOpening?'✦':'?')+'</span><span class="delivery-box-base"></span></div>'+(boxOpening?'<div class="void-delivery-sparks" aria-hidden="true">✦ · ✧ · ✦</div>':'')+'</div><p class="void-delivery-hint">'+(boxOpening?'OPENING…':single?'ONE REWARD SEALED INSIDE':'THE BOX CONTAINS 10 REWARDS')+'</p><div class="void-delivery-actions"><button class="btn void-delivery-primary" id="voidTenPullAction" '+(boxOpening?'disabled':'')+'>'+(boxOpening?'OPENING…':'OPEN MYSTERY BOX')+'</button></div>');
      const beginOpening=()=>{
        if(boxOpening)return;
        sfx('ui');
        boxOpening=true;
        render();
        setTimeout(()=>{phase='sequence';render();},820);
      };
      modal.querySelector('#voidTenPullAction')?.addEventListener('click',beginOpening);
      modal.querySelector('.void-delivery-stage')?.addEventListener('click',beginOpening);
      return;
    }
    const cards=valid.map((reward,index)=>{
      const weapon=reward.type==='weapon'?getVoidWeapon(reward.weaponId):null;
      const companion=reward.type==='companion'?getCompanion(reward.companionId):null;
      const rank=rarityRank(reward);
      const cardTier=rank>=5?'gold':rank>=4?'purple':'blue';
      const color=companion?.color||(rank>=5?'#ffd66b':rank>=4?'#c69aff':'#72dfff');
      const glyph=weapon||companion?itemIcon(weapon||companion):icon('fragments','✧');
      const title=reward.presentationOnly?'MILESTONE REWARD':(weapon?.name||companion?.name||'NEXUS FRAGMENTS');
      const detail=reward.presentationOnly?'ALREADY CLAIMED':(companion?'LEGENDARY ★★★★★ COMPANION'+(reward.convertedFragments?' · +'+reward.convertedFragments+' FRAGMENTS':''):weapon?(weapon.rarity==='legendary'?'LEGENDARY ★★★★★':weapon.rarity==='unique'?'UNIQUE ★★★★':'RARE ★★★')+' VOID WEAPON':'+ '+reward.amount+' FRAGMENTS');
      const conversion=reward.convertedFragments?'<em class="void-duplicate-conversion">'+icon('fragments','✦')+' CONVERTED TO '+reward.convertedFragments.toLocaleString()+' FRAGMENTS</em>':'';
      return '<article class="void-ten-pull-card tier-'+cardTier+'" style="--pull-accent:'+color+';animation-delay:'+(index*35)+'ms"><span class="void-ten-pull-index">PULL '+String(index+1).padStart(2,'0')+'</span><div class="void-ten-pull-glyph">'+(revealed?glyph:icon('unknown','?'))+'</div><b>'+(revealed?title:'SEALED')+'</b><small>'+(revealed?detail:'MYSTERY REWARD')+'</small>'+(revealed?conversion:'')+'</article>';
    }).join('');
    renderDeck(menuHeading('MYSTERY DELIVERY',revealed?(single?'REWARD':'REWARDS'):'OPENING…','chest'),'<div class="void-ten-pull-stage tier-'+tier+' '+(revealed?'is-revealed':'is-sealed')+'" style="--pull-accent:'+accent+'"><div class="void-ten-pull-rings" aria-hidden="true"></div><div class="void-ten-pull-grid '+(single?'is-single':'')+'">'+cards+'</div></div><div class="void-delivery-actions"><button class="btn void-delivery-primary" id="voidTenPullAction" style="--delivery-accent:'+accent+'">'+(revealed?'SECURE '+(single?'REWARD':'REWARDS'):(single?'REVEAL REWARD':'REVEAL ALL 10'))+'</button></div>');
    modal.querySelector('#voidTenPullAction')?.addEventListener('click',()=>{
      sfx('ui');
      if(!revealed){revealed=true;render();return;}
      const claims=new Set(valid.filter(reward=>!reward.presentationOnly).map(reward=>reward.claimKey));
      if(claims.size){
        saveData.pendingVoidWeaponRewards=(saveData.pendingVoidWeaponRewards||[]).filter(item=>!claims.has(item.claimKey));
        persist();
      }
      hideModal();
      setTimeout(()=>onDone?.(),340);
    });
  };
  render();
}

function deliveryOdds(){
  const remaining=Math.max(1,60-(saveData.voidWeaponPity||0));
  const signature=saveData.voidWeaponNextLegendarySignature;
  const guaranteed=remaining===1;
  const rates=guaranteed?[[signature?'Signature weapon':'Legendary weapon',100]]:
  [
    [signature?'Signature weapon':'Legendary weapon',signature?5:2.5],
    ...(signature?[]:[['Legendary companion',2.5]]),
    ['Unique weapon',12],
    ['Rare weapon',33],
    ['50 fragments',50]
  ];
  return '<div class="delivery-odds">'+rates.map(([item,pct])=>'<div><b>'+pct+'%</b>'+item+'</div>').join('')+
  '</div><p>Next pull odds · '+(guaranteed?'Legendary guaranteed':remaining+' pulls until guaranteed legendary')+'</p>';
}

function showCoreUpgradeSystem(back=showMainMenu,initialTab='upgrades'){
  let activeTab=initialTab;
  state='voidShop';
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal');
  const render=()=>{
    modal.className='modal core-upgrade-modal void-shop-modal';
    const upgrade=saveData.coreUpgrades||{};
    const upgradesHtml=coreUpgradeDefs.map(d=>{
      const rank=coreUpgradeRank(null,d.id),cost=coreUpgradeCost(d,rank),max=rank>=d.max;
      return `<div class="core-upgrade-card"><div class="core-upgrade-icon">${perkIcon(d.glyph,d.name)}</div><b>${d.name}</b><small>${d.desc}</small><div class="core-upgrade-rank">RANK ${rank} / ${d.max}<progress aria-label="${d.name} rank" value="${rank}" max="${d.max}"></progress></div><button class="btn" data-upgrade="${d.id}" ${max||saveData.coreCurrency<cost?'disabled':''}>${max?'MAX RANK':`UPGRADE · ${cost} ${icon('fragments','✦')}`}</button></div>`
    }).join('');
    renderDeck(menuHeading('NEXUS EXCHANGE','VOID SHOP','shop','coreUpgradeBack','previous menu'),`<div class="currency-banner">${icon('fragments','✦')} NEXUS FRAGMENTS <b>${saveData.coreCurrency||0}</b></div><nav class="void-shop-tabs"><button type="button" data-shop-tab="upgrades" ${activeTab==='upgrades'?'aria-current="page"':''}>PERMANENT UPGRADES</button><button type="button" data-shop-tab="boxes" ${activeTab==='boxes'?'aria-current="page"':''}>MYSTERY DELIVERIES</button></nav>${activeTab==='upgrades'?'<div class="core-upgrade-grid">'+upgradesHtml+'</div>':`<section class="void-shop-boxes"><div class="void-shop-box-art">${icon('chest','')}<span>?</span><i></i><i></i></div><h3>MYSTERY DELIVERY</h3>${deliveryOdds()}<div class="void-shop-purchase-row"><button type="button" class="btn" id="buyMysteryOne" ${!developerMode&&saveData.coreCurrency<500?'disabled':''}>OPEN ×1 <b>${developerMode?'FREE · DEV MODE':'500 '+icon('fragments','✦')}</b></button><button type="button" class="btn" id="buyMysteryTen" ${!developerMode&&saveData.coreCurrency<4500?'disabled':''}><span class="void-pull-discount-tag">SAVE 10%</span>OPEN ×10 <b>${developerMode?'FREE · DEV MODE':'4,500 '+icon('fragments','✦')}</b></button></div></section>`}`);
    modal.querySelectorAll('[data-shop-tab]').forEach(b=>b.onclick=()=>{activeTab=b.dataset.shopTab;render()});
    modal.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>{
      const d=coreUpgradeDefs.find(x=>x.id===b.dataset.upgrade),rank=coreUpgradeRank(null,d.id),cost=coreUpgradeCost(d,rank);
      if(!d||rank>=d.max||saveData.coreCurrency<cost)return;
      saveData.coreCurrency-=cost;
      saveData.coreUpgrades[d.id]=rank+1;
      persist();
      sfx('ui');
      render()
    });
    const buy=count=>{
      const cost=count===10?4500:500;
      if(!developerMode&&saveData.coreCurrency<cost)return;
      if(!developerMode)saveData.coreCurrency-=cost;
      const rewards=[];
      for(let i=0;i<count;i++){
        const nextPity=Math.min(60,Math.max(0,Number(saveData.voidWeaponPity)||0)+1);
        const guaranteedLegendary=nextPity>=60;
        const roll=Math.random();
        let pool=null;
        let rarity=null;
        if(guaranteedLegendary||roll<.05){rarity='legendary';pool=voidWeapons.filter(w=>w.rarity==='legendary');}
        else if(roll<.17){rarity='unique';pool=voidWeapons.filter(w=>w.rarity==='unique');}
        else if(roll<.50){rarity='rare';pool=voidWeapons.filter(w=>w.rarity==='rare');}
        if(rarity==='legendary'){
          const mustBeSignature=Boolean(saveData.voidWeaponNextLegendarySignature);
          const awardCompanion=!guaranteedLegendary&&!mustBeSignature&&Math.random()>=0.5;
          saveData.voidWeaponPity=0;
          if(awardCompanion){
            const companionPool=companions.filter(companion=>companion.rarity==='legendary');
            const companion=companionPool[Math.floor(Math.random()*companionPool.length)];
            const grant=grantCompanion(saveData,companion.id,1);
            saveData=grant.saveData;
            rewards.push({type:'companion',companionId:companion.id,rarity:companion.rarity,stars:companion.stars,convertedFragments:grant.convertedFragments||0,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});
          }else{
            const eligible=mustBeSignature?pool.filter(w=>w.category==='signature'):pool;
            const weapon=eligible[Math.floor(Math.random()*eligible.length)];
            if(mustBeSignature)saveData.voidWeaponNextLegendarySignature=false;
            else if(guaranteedLegendary&&weapon.category==='general')saveData.voidWeaponNextLegendarySignature=true;
            const grant=grantVoidWeaponToSave(saveData,weapon.id,1);
            saveData=grant.saveData;
            const convertedFragments=grant.convertedFragments||0;
            rewards.push({type:'weapon',weaponId:weapon.id,rarity:weapon.rarity,convertedFragments,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});
          }
        }else{
          saveData.voidWeaponPity=nextPity;
          if(pool?.length){
            const weapon=pool[Math.floor(Math.random()*pool.length)];
            const grant=grantVoidWeaponToSave(saveData,weapon.id,1);
            saveData=grant.saveData;
            const convertedFragments=grant.convertedFragments||0;
            rewards.push({type:'weapon',weaponId:weapon.id,rarity:weapon.rarity,convertedFragments,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});
          }
          else{
            const amount=50;
            saveData.coreCurrency+=amount;
            rewards.push({type:'nexus-fragments',amount,worldId:-1,roomNumber:i+1,claimKey:'shop:'+Date.now()+':'+i});
          }
        }
      }
      saveData.pendingVoidWeaponRewards=[...(saveData.pendingVoidWeaponRewards||[]),...rewards];
      persist();
      sfx('ui');
      const finish=()=>showCoreUpgradeSystem(back,'boxes');
      hideModal();
      showVoidWeaponTenPull(rewards,finish);
    };
    modal.querySelector('#buyMysteryOne')?.addEventListener('click',()=>buy(1));
    modal.querySelector('#buyMysteryTen')?.addEventListener('click',()=>buy(10));
    modal.querySelector('#coreUpgradeBack').onclick=back;
  };
  render();
}

function awardCoreCurrency(){
  if(currentWorld===-1)return;
  const reward=8+(currentWorld+1)*5+Math.max(0,room-1)*3;
  saveData.coreCurrency=(saveData.coreCurrency||0)+reward;
  persist();
}

function coreUnlockRequirement(id){return CORE_UNLOCK_REQUIREMENTS[id]||null;}

function isCoreUnlocked(id){
  if(developerMode)return true;
  const req=coreUnlockRequirement(id);
  if(!req)return true;
  const requiredWorld=worlds[req.worldIndex];
  return !!requiredWorld&&(saveData.bestRooms?.[req.worldIndex]||0)>=requiredWorld.rooms;
}

function coreUnlockMessage(id){
  const req=coreUnlockRequirement(id);
  return req?`LOCKED · COMPLETE ${req.label} TO UNLOCK`:'CORE LOCKED';
}
