// The shop and the field use the same item names and rarity colors.
function deliveryItem(reward){
  if(reward.type==='weapon')return getVoidWeapon(reward.weaponId);
  if(reward.type==='companion')return getCompanion(reward.companionId);
  return null;
}

const deliveryTints={
  legendary:'#ffda81',signature:'#ffda81',companion:'#ffda81',
  unique:'#c398ff',rare:'#73d7ff',fragments:'#84eccf'
};

function deliveryColor(reward){
  return deliveryTints[reward.rarity || deliveryItem(reward)?.rarity] || deliveryTints.fragments;
}

function shopBalance(){
  return `<div class="supply-wallet">${icon('fragments','✦')}<span>NEXUS FRAGMENTS</span>
    <strong>${saveData.coreCurrency.toLocaleString('en-US')}</strong></div>`;
}

function shopUpgradeCards(){
  return coreUpgradeDefs.map(d=>{
    const rank=coreUpgradeRank(null,d.id),cost=developerMode?0:coreUpgradeCost(d,rank),max=rank>=d.max;
    return `<article class="supply-upgrade">
      <div>${perkIcon(d.glyph,d.name)}<strong>${d.name}</strong></div>
      <span>${d.desc}</span><label>RANK ${rank} / ${d.max}
        <progress aria-label="${d.name} rank" value="${rank}" max="${d.max}"></progress>
      </label>
      <button type="button" data-upgrade="${d.id}" class="supply-action"
        ${max||saveData.coreCurrency<cost?'disabled':''}>${max?'MAX RANK':developerMode?'UPGRADE · FREE':'UPGRADE · '+cost+' '+icon('fragments','✦')}</button>
    </article>`;
  }).join('');
}

function pullButton(count){
  const cost=deliveryCost[count],multi=count===10;
  return `<button type="button" class="supply-action ${multi?'multi':''}"
    id="${multi?'buyMysteryTen':'buyMysteryOne'}" ${!developerMode&&saveData.coreCurrency<cost?'disabled':''}>
    ${multi&&!developerMode?'<span class="saving">10% OFF</span>':''}
    <strong>PULL ×${count}</strong><span>${developerMode?'FREE · DEV MODE':icon('fragments','✦')+' '+cost.toLocaleString('en-US')}</span>
  </button>`;
}

function deliveryPanel(){
  const pity=saveData.voidWeaponPity||0,remaining=pityLimit-pity;
  const guaranteed=saveData.voidWeaponNextLegendarySignature?'Signature weapon':remaining===1?'Legendary weapon':'Legendary reward';
  const rates=deliveryRates(saveData).map(([tier,label,rate])=>
    `<div style="--rarity:${deliveryTints[tier]}"><dt>${label}</dt><dd>${rate}%</dd></div>`).join('');
  return `<div class="supply-body">
    <section class="supply-preview" aria-label="Legendary reward preview">
      <div id="supplyDisplay" aria-live="polite"></div>
      <button type="button" class="supply-arrow" id="supplyPrev" aria-label="Previous reward preview">‹</button>
      <button type="button" class="supply-arrow" id="supplyNext" aria-label="Next reward preview">›</button>
    </section>
    <section class="supply-panel">
      <div class="supply-eyebrow">VOID WEAPONS &amp; COMPANIONS</div>
      <h3>Mystery Delivery</h3>
      <div class="supply-guarantee">
        <div><span>${guaranteed} within <strong>${remaining}</strong> ${remaining===1?'pull':'pulls'}</span>
          <span>${pity} / ${pityLimit}</span></div>
        <progress aria-label="Pulls toward the next guaranteed reward" value="${pity}" max="${pityLimit}"></progress>
      </div>
      <div class="supply-rates"><div class="supply-caption">ODDS FOR NEXT PULL</div><dl>${rates}</dl></div>
      <div class="supply-actions">${pullButton(1)}${pullButton(10)}</div>
    </section>
  </div>`;
}

function setupDeliveryPreview(modal){
  const preview=$('supplyDisplay');
  const signature=saveData.voidWeaponNextLegendarySignature;
  const pool=[...voidWeapons,...companions].filter(item=>item.rarity==='legendary'
    && (!signature||item.category==='signature')
    && (saveData.voidWeaponPity<pityLimit-1||!companions.includes(item)));
  let index=pool.findIndex(item=>item.id==='prism-paradox');
  function show(step){
    if(step)sfx('ui');
    index=(index+step+pool.length)%pool.length;
    const item=pool[index],isCompanion=companions.includes(item);
    const category=isCompanion?'COMPANION':item.category==='signature'?'SIGNATURE WEAPON':'VOID WEAPON';
    const neighbor=offset=>itemIcon(pool[(index+offset+pool.length)%pool.length]);
    preview.style.setProperty('--tint',item.color||'#c598ff');
    preview.innerHTML=`<div class="supply-sky" aria-hidden="true">
      <div class="supply-orbit"><i></i><i></i><i></i><i></i></div>
      <div class="supply-arc"></div><div class="supply-arc cross"></div>
      <div class="supply-satellite left">${neighbor(-1)}</div>
      <div class="supply-satellite right">${neighbor(1)}</div>
      <div class="supply-prize">${itemIcon(item)}</div>
    </div>
    <div class="supply-name"><div class="supply-stars">★★★★★</div>
      <strong>${item.name}</strong>
      <span>${category} &nbsp; / &nbsp; PREVIEW ${String(index+1).padStart(2,'0')} / ${pool.length}</span>
    </div>`;
  }
  show(0);
  modal.querySelector('#supplyPrev').onclick=()=>show(-1);
  modal.querySelector('#supplyNext').onclick=()=>show(1);
}

function showCoreUpgradeSystem(back=showMainMenu,initialTab='boxes'){
  let tab=initialTab;
  const modal=$('modal');
  $('overlay').classList.remove('hidden','closing');
  function render(){
    state='voidShop';
    modal.className='modal core-gallery supply-screen';
    const button=(id,text)=>`<button type="button" data-shop-tab="${id}" ${tab===id?'aria-current="page"':''}>${text}</button>`;
    modal.innerHTML=`<div class="supply-shell">
      <div class="supply-header">
        <button type="button" id="coreUpgradeBack" class="gallery-back" aria-label="Back to main menu">←</button>
        <h2 id="menuHeading">VOID SHOP</h2>
        <nav aria-label="Void Shop">${button('boxes','Mystery Deliveries')}${button('upgrades','Permanent Upgrades')}</nav>
        ${shopBalance()}
      </div>
      <div class="supply-content">${tab==='boxes'?deliveryPanel():'<section class="supply-upgrades" aria-label="Permanent upgrades for all cores on future runs">'+shopUpgradeCards()+'</section>'}</div>
    </div>`;
    $('coreUpgradeBack').onclick=back;
    for(const element of modal.querySelectorAll('[data-shop-tab]')){
      element.onclick=()=>{
        sfx('ui');
        tab=element.dataset.shopTab;
        render();
        modal.querySelector('[aria-current="page"]').focus({preventScroll:true});
      };
    }
    if(tab==='upgrades'){
      for(const b of modal.querySelectorAll('[data-upgrade]')){
        b.onclick=()=>{
          const d=coreUpgradeDefs.find(def=>def.id===b.dataset.upgrade);
          const rank=coreUpgradeRank(null,d.id),cost=developerMode?0:coreUpgradeCost(d,rank);
          if(rank>=d.max || saveData.coreCurrency<cost)return;
          const scroll=modal.querySelector('.supply-content').scrollTop;
          saveData.coreCurrency-=cost;
          saveData.coreUpgrades[d.id]=rank+1;
          persist();
          sfx('forge');
          render();
          modal.querySelector('.supply-content').scrollTop=scroll;
          modal.querySelector('[data-upgrade="'+d.id+'"]').focus({preventScroll:true});
        };
      }
      return;
    }
    setupDeliveryPreview(modal);
    const buy=count=>{
      if(state!=='voidShop')return;
      const purchase=buyDeliveries(saveData,count,developerMode);
      if(!purchase)return;
      saveData=purchase.saveData;
      persist();
      showDeliveryResults(purchase.rewards,render);
    };
    $('buyMysteryOne').onclick=()=>buy(1);
    $('buyMysteryTen').onclick=()=>buy(10);
  }
  render();
}

function deliveryCard(reward,index){
  const item=deliveryItem(reward);
  const name=item?.name||'Nexus Fragments';
  const stars={legendary:5,unique:4,rare:3}[reward.rarity];
  const kind=reward.type==='companion'?'COMPANION':'VOID WEAPON';
  const detail=item?reward.rarity.toUpperCase()+' '+kind:'+'+reward.amount+' FRAGMENTS';
  return `<article class="supply-card" style="--rarity:${deliveryColor(reward)};--order:${index}">
    ${reward.isNew?'<span class="supply-new">NEW</span>':''}
    <div class="supply-item">${item?itemIcon(item):icon('fragments','✦')}</div>
    <div class="supply-stars">${item?'★'.repeat(stars):'◆'}</div>
    <strong>${name}</strong><span>${detail}</span>
    ${reward.convertedFragments?'<em>Converted to '+reward.convertedFragments+' Nexus Fragments</em>':''}
  </article>`;
}

function showDeliveryResults(rewards,onDone){
  state='voidWeaponDelivery';
  const modal=$('modal'),single=rewards.length===1;
  const highest=['legendary','unique','rare'].find(t=>rewards.some(r=>r.rarity===t))||'fragments';
  const color=deliveryTints[highest];
  let timer,revealed=false;
  function reveal(){
    clearTimeout(timer);
    if(revealed||state!=='voidWeaponDelivery')return;
    revealed=true;
    // One cue for the best reward, even on a skipped ten-pull.
    sfx(highest==='fragments'?'purchase':'supply_'+highest);
    modal.innerHTML=`<section class="supply-shell supply-results" style="--rarity:${color}">
      <div class="supply-header"><h2 id="menuHeading">DELIVERY RECEIVED</h2>${shopBalance()}</div>
      <div class="supply-content">
        <div class="supply-grid ${single?'single':''}">${rewards.map(deliveryCard).join('')}</div>
      </div>
      <button type="button" class="supply-action multi cancel-action" id="voidTenPullAction">CONTINUE</button>
    </section>`;
    $('voidTenPullAction').onclick=onDone;
    $('voidTenPullAction').focus({preventScroll:true});
  }
  if(reducedMotion.matches){reveal();return;}
  sfx('supply_scan');
  const trails=Array.from({length:single?1:10},(_,i)=>
    `<i style="--angle:${36*i-40}deg;--order:${i};--trail:${deliveryColor(rewards[i])}"></i>`).join('');
  modal.innerHTML=`<section class="supply-warp" style="--rarity:${color}">
    <h2 id="menuHeading">MYSTERY DELIVERY</h2>
    <div aria-hidden="true"><div class="supply-orbit"></div>${trails}<b>✦</b></div>
    <button type="button" class="supply-action cancel-action" id="skipDelivery">SKIP ›</button>
  </section>`;
  const skip=$('skipDelivery');
  skip.onclick=reveal;
  skip.focus({preventScroll:true});
  timer=setTimeout(()=>{if(skip.isConnected)reveal();},1350);
}
