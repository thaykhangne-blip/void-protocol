// The shop and the field use the same item names and rarity colors.
function deliveryItem(reward){
  if(reward.type==='weapon')return getVoidWeapon(reward.weaponId);
  if(reward.type==='companion')return getCompanion(reward.companionId);
  return null;
}

const deliveryTints={
  course:'#fff0bc',other:'#ffda81',legendary:'#ffda81',signature:'#ffda81',companion:'#ffda81',
  unique:'#c398ff',rare:'#73d7ff',shards:'#ffa7d8',fragments:'#84eccf'
};

function deliveryColor(reward){
  if(reward.type==='core-shards')return deliveryTints.shards;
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
    <strong>PULL ×${count}</strong><span>${developerMode?'FREE':icon('fragments','✦')+' '+cost.toLocaleString('en-US')}</span>
  </button>`;
}

function courseRing(item,charged){
  return `<span class="course-ring${charged?' charged':''}" aria-hidden="true">
    ${item?itemIcon(item):'<span class="course-plus">+</span>'}
  </span>`;
}

function deliveryCourseButton(){
  const course=saveData.deliveryCourse,target=courseTarget(course);
  const charged=target&&course.guaranteed;
  const status=!target?'Pick a Legendary weapon or companion':
    charged?'Guaranteed on your next Legendary':'50% chance on your next Legendary';
  return `<button type="button" id="openDeliveryCourse" class="course-button${charged?' charged':''}">
    ${courseRing(target,charged)}
    <span><strong>${target?target.name:'Chart course'}</strong><small>${status}</small></span>
    <b>${target?'Change':'Select'} ›</b>
  </button>`;
}

function coursePicker(){
  const course=saveData.deliveryCourse,target=courseTarget(course);
  const charged=target&&course.guaranteed;
  function options(items){
    return items.map(item=>{
      const selected=item===target;
      const kind=companions.some(c=>c.id===item.id)?'Companion':item.category==='signature'?'Signature':'Void Weapon';
      return `<button type="button" class="course-choice" data-course="${item.id}"
        style="--tint:${item.color||'#ffda81'}" aria-pressed="${selected}">
        ${courseRing(item,selected&&charged)}
        <span><small>${selected?(charged?'Guaranteed':'Selected'):kind}</small><strong>${item.name}</strong></span>
      </button>`;
    }).join('');
  }
  return `<section class="course-picker" aria-labelledby="courseTitle">
    <div class="course-heading"><h3 id="courseTitle">Chart course</h3>
      ${target?'<button type="button" id="clearCourse">Clear course</button>':''}
    </div>
    <p>Your next Legendary has a 50% chance to be your pick. If you get a different Legendary, your following Legendary will be your pick. After you get it, the chance returns to 50%.</p>
    <div class="course-note">${charged?'Your next Legendary is guaranteed. You can still change your pick.':'Changing your pick keeps your progress.'}</div>
    <h4>Void Weapons</h4><div class="course-grid">${options(courseItems.filter(i=>!companions.some(c=>c.id===i.id)))}</div>
    <h4>Companions</h4><div class="course-grid">${options(courseItems.filter(i=>companions.some(c=>c.id===i.id)))}</div>
  </section>`;
}

function openDeliveryCourse(modal,render){
  const content=modal.querySelector('.supply-content');
  content.innerHTML=coursePicker();
  content.scrollTop=0;
  const close=()=>{
    render();
    $('openDeliveryCourse').focus();
  };
  const back=$('coreUpgradeBack');
  back.setAttribute('aria-label','Back to Mystery Deliveries');
  back.onclick=close;
  function choose(id){
    saveData.deliveryCourse=chartCourse(saveData.deliveryCourse,id);
    persist();
    sfx('ui');
    close();
  }
  for(const button of content.querySelectorAll('[data-course]')){
    button.onclick=()=>choose(button.dataset.course);
  }
  const clear=$('clearCourse');
  if(clear)clear.onclick=()=>{
    if(!saveData.deliveryCourse.guaranteed)return choose(null);
    confirmInGame('CLEAR COURSE?','You’ll lose your guarantee. To keep it, choose another item instead.',
      'CLEAR COURSE',()=>choose(null),close,'KEEP COURSE');
  };
  back.focus({preventScroll:true});
}

function universalShardIcon(){
  return '<img src="assets/universal-shard.png" class="universal-shard" alt="">';
}

function inventoryPanel(){
  const tabs=['Void weapons','Companions','Resources'];
  const items=(list,owned)=>{
    const entries=list.filter(item=>owned?.[item.id]);
    if(!entries.length)return '<div class="stock-empty"><strong>No '+(list===voidWeapons?'weapons':'companions')+' yet</strong><button type="button" class="stock-browse">Mystery Deliveries →</button></div>';
    return `<div class="stock-layout">
      <div class="stock-grid">${entries.map((item,i)=>`
        <button type="button" data-stock="${item.id}" style="--tone:${deliveryTints[item.rarity]}"
          aria-label="${item.name}, ${item.rarity}, ×${owned[item.id]}" aria-pressed="${i===0}" title="${item.name}">
          ${itemIcon(item)}<span>×${owned[item.id]}</span>
        </button>`).join('')}
      </div>
      <aside aria-live="polite">${stockDetail(entries[0],owned[entries[0].id])}</aside>
    </div>`;
  };
  const count=(list,owned)=>list.filter(item=>owned?.[item.id]).length+' / '+list.length;
  const resources=`<div class="resource-grid">
    <article style="--tone:${deliveryTints.fragments}">
      <div class="resource-art">${icon('fragments','✦')}</div>
      <div><strong>Nexus Fragments</strong><b>${saveData.coreCurrency.toLocaleString('en-US')}</b></div>
      <div>Buy Mystery Deliveries or upgrade all your cores.</div>
    </article>
    <article style="--tone:${deliveryTints.shards}">
      <div class="resource-art">${universalShardIcon()}</div>
      <div><strong>Universal Shards</strong><b>${saveData.coreShards.toLocaleString('en-US')}</b></div>
      <div>Choose a core and rank it up to start each run at a higher evolution.</div>
      <div class="shard-odds">Shards per drop<div>${shardWeights.map((chance,i)=>`<span>×${i+1}<b>${chance}%</b></span>`).join('')}</div></div>
    </article>
  </div>`;
  const counts=[count(voidWeapons,saveData.voidWeaponInventory),count(companions,saveData.companionInventory),'Balances'];
  const panels=[items(voidWeapons,saveData.voidWeaponInventory),items(companions,saveData.companionInventory),resources];
  return `<section class="inventory-stock">
    <div class="stock-tabs" role="tablist" aria-label="Inventory categories">
      ${tabs.map((label,i)=>`<button type="button" role="tab" id="stockTab${i}" aria-controls="stockPanel${i}"
        aria-selected="${i===0}" tabindex="${i===0?0:-1}">${label}<span>${counts[i]}</span></button>`).join('')}
    </div>
    ${panels.map((html,i)=>`<section role="tabpanel" id="stockPanel${i}" aria-labelledby="stockTab${i}" ${i?'hidden':''}>${html}</section>`).join('')}
  </section>`;
}

function stockDetail(item,amount){
  const equipped=item.role?(saveData.equippedCompanionId===item.id?'Equipped':''):
    cores.filter(c=>saveData.equippedVoidWeapons?.[c.id]===item.id).map(c=>'Equipped by '+c.name).join(', ');
  const detail=item.epithet||item.description;
  const info=item.role?item.role.join(' · '):('Refinement '+(saveData.voidWeaponRefinements?.[item.id]||1)+' / '+MAX_VOID_WEAPON_REFINEMENT);
  return `<div class="stock-detail" style="--tone:${deliveryTints[item.rarity]}">
    <div class="stock-art">${itemIcon(item)}</div>
    <div><strong>${item.name}</strong>
      <div class="stock-meta">${item.rarity} · ×${amount} owned</div>
      <div>${detail}</div><div>${info}</div>
      ${equipped?`<div class="stock-equipped">✓ ${equipped}</div>`:''}
    </div>
  </div>`;
}

function bindInventory(modal){
  for(const button of modal.querySelectorAll('.stock-browse')){
    button.onclick=()=>modal.querySelector('[data-shop-tab="boxes"]').click();
  }
  const tabs=[...modal.querySelectorAll('.stock-tabs button')];
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>{
      tabs.forEach(button=>{
        const active=button===tab;
        button.setAttribute('aria-selected',String(active));
        button.tabIndex=active?0:-1;
        $(button.getAttribute('aria-controls')).hidden=!active;
      });
      modal.querySelector('.supply-content').scrollTop=0;
    };
    tab.onkeydown=event=>{
      const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      if(next===undefined)return;
      event.preventDefault();
      tabs[next].click();
      tabs[next].focus();
    };
  });
  for(const slot of modal.querySelectorAll('[data-stock]')){
    slot.onclick=()=>{
      const layout=slot.closest('.stock-layout');
      layout.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
      slot.setAttribute('aria-pressed','true');
      const id=slot.dataset.stock;
      const item=voidWeapons.find(w=>w.id===id)||companions.find(c=>c.id===id);
      layout.querySelector('aside').innerHTML=stockDetail(item,saveData.voidWeaponInventory[id]||saveData.companionInventory[id]);
    };
  }

}

function deliveryPanel(){
  const pity=saveData.voidWeaponPity||0,remaining=pityLimit-pity;
  const target=courseTarget(saveData.deliveryCourse);
  const guaranteed=target?'Legendary reward':saveData.voidWeaponNextLegendarySignature?'Signature weapon':remaining===1?'Legendary weapon':'Legendary reward';
  const rates=deliveryRates(saveData).map(([tier,label,rate])=>
    `<div style="--rarity:${deliveryTints[tier]}"><dt>${tier==='shards'?universalShardIcon():''}${label}</dt><dd>${rate}%</dd></div>`).join('');
  return `<div class="supply-body">
    <section class="supply-preview" aria-label="Legendary reward preview">
      <div id="supplyDisplay" aria-live="polite"></div>
      <button type="button" class="supply-arrow" id="supplyPrev" aria-label="Previous reward preview">‹</button>
      <button type="button" class="supply-arrow" id="supplyNext" aria-label="Next reward preview">›</button>
    </section>
    <section class="supply-panel">
      <div class="supply-eyebrow">${target?'CHART COURSE · '+(saveData.deliveryCourse.guaranteed?'GUARANTEED':'ACTIVE'):'LEGENDARY REWARDS'}</div>
      <h3>Mystery Delivery</h3>
      ${deliveryCourseButton()}
      <div class="supply-guarantee">
        <div><span id="pullStatus" role="status">${guaranteed} within <strong>${remaining}</strong> ${remaining===1?'pull':'pulls'}</span>
          <span>${pity} / ${pityLimit}</span></div>
        <progress aria-label="Pulls toward the next guaranteed reward" value="${pity}" max="${pityLimit}"></progress>
      </div>
      <div class="supply-rates"><div class="supply-caption">NEXT PULL ODDS</div><dl>${rates}</dl></div>
      <div class="supply-actions">${pullButton(1)}${pullButton(10)}</div>
      ${!developerMode&&saveData.coreCurrency<deliveryCost[1]?`<div class="pull-shortfall">Need ${deliveryCost[1]-saveData.coreCurrency} more fragments to pull</div>`:''}
    </section>
  </div>`;
}

function setupDeliveryPreview(modal){
  const preview=$('supplyDisplay');
  const course=saveData.deliveryCourse,target=courseTarget(course);
  const pool=deliveryPreview(saveData);
  let index=target?pool.indexOf(target):Math.max(0,pool.findIndex(item=>item.id==='prism-paradox'));
  function show(step){
    if(step)sfx('ui');
    index=(index+step+pool.length)%pool.length;
    const item=pool[index],isCompanion=companions.some(c=>c.id===item.id);
    const category=isCompanion?'COMPANION':item.category==='signature'?'SIGNATURE WEAPON':'VOID WEAPON';
    const satellite=(side,offset)=>pool.length===1?'':`<div class="supply-satellite ${side}">${itemIcon(pool[(index+offset+pool.length)%pool.length])}</div>`;
    preview.style.setProperty('--tint',item.color||'#c598ff');
    const charged=item===target&&course.guaranteed;
    const position=charged?'GUARANTEED':item===target?'CHARTED':`PREVIEW ${String(index+1).padStart(2,'0')} / ${pool.length}`;
    preview.innerHTML=`<div class="supply-sky${charged?' charged':''}" aria-hidden="true">
      <div class="supply-orbit"><i></i><i></i><i></i><i></i></div>
      <div class="supply-arc"></div><div class="supply-arc cross"></div>
      ${satellite('left',-1)}${satellite('right',1)}
      <div class="supply-prize">${itemIcon(item)}</div>
    </div>
    <div class="supply-name"><div class="supply-stars">★★★★★</div>
      <strong>${item.name}</strong>
      <span>${category} &nbsp; / &nbsp; ${position}</span>
    </div>`;
  }
  show(0);
  for(const [id,step] of [['supplyPrev',-1],['supplyNext',1]]){
    const arrow=modal.querySelector('#'+id);
    if(pool.length===1)arrow.remove();
    else arrow.onclick=()=>show(step);
  }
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
        <nav aria-label="Void Shop">${button('boxes','Mystery Deliveries')}${button('upgrades','Upgrades')}${button('inventory','Inventory')}</nav>
        ${shopBalance()}
      </div>
      <div class="supply-content">${tab==='inventory'?inventoryPanel():tab==='boxes'?deliveryPanel():'<div class="upgrade-intro">Permanent upgrades apply to every core on your next run.</div><section class="supply-upgrades" aria-label="Permanent upgrades for all cores on future runs">'+shopUpgradeCards()+'</section>'}</div>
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
    if(tab==='inventory')return bindInventory(modal);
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
    $('openDeliveryCourse').onclick=()=>openDeliveryCourse(modal,render);
    const buy=count=>{
      if(state!=='voidShop')return;
      if(developerMode){
        const rewards=buyDeveloperDeliveries(count);
        if(!rewards){
          $('pullStatus').textContent='Pull canceled. Couldn’t save your rewards.';
          sfx('unavailable');
          return;
        }
        showDeliveryResults(rewards,render);
        return;
      }
      const purchase=buyDeliveries(saveData,count);
      if(!purchase)return;
      if(!writeProfile(purchase.saveData)){
        $('pullStatus').textContent='Pull canceled. Couldn’t save your rewards.';
        return;
      }
      saveData=purchase.saveData;
      showDeliveryResults(purchase.rewards,render);
    };
    $('buyMysteryOne').onclick=()=>buy(1);
    $('buyMysteryTen').onclick=()=>buy(10);
  }
  render();
}

function deliveryCard(reward,index){
  const item=deliveryItem(reward);
  const shard=reward.type==='core-shards';
  const name=shard?'Universal Shards':item?.name||'Nexus Fragments';
  const art=shard?universalShardIcon():
    item?itemIcon(item):icon('fragments','✦');
  const stars={legendary:5,unique:4,rare:3}[reward.rarity];
  const kind=reward.type==='companion'?'COMPANION':'VOID WEAPON';
  const detail=shard?'RANK UP MATERIAL':reward.courseResult==='guaranteed'?'GUARANTEED':
    item?reward.rarity.toUpperCase()+' '+kind:'+'+reward.amount+' FRAGMENTS';
  return `<article class="supply-card" data-tier="${shard?'shards':reward.rarity||'fragments'}" style="--rarity:${deliveryColor(reward)};--order:${index}">
    ${reward.isNew?'<span class="supply-new">NEW</span>':''}
    <div class="supply-item">${art}</div>
    <div class="supply-stars">${shard?'×'+reward.amount:item?'★'.repeat(stars):'◆'}</div>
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
    <div aria-hidden="true">
      <div class="supply-orbit"></div>
      <svg class="delivery-gate" viewBox="-100 -100 200 200" fill="none" stroke="currentColor">
        <circle r="93" stroke-dasharray="1 3.058" stroke-width="3"/>
        <circle r="84" stroke-dasharray="58 8" stroke-width=".6"/>
        <path d="M0 -90 90 0 0 90 -90 0Z M-53 -53H53V53H-53Z" stroke-width=".45"/>
        <circle r="53" stroke-dasharray="72 11.25" stroke-width="2"/>
        <path fill="currentColor" d="M0 -96 5 -84 0 -72 -5 -84Z M96 0 84 5 72 0 84 -5Z M0 96 5 84 0 72 -5 84Z M-96 0 -84 5 -72 0 -84 -5Z"/>
      </svg>
      ${trails}<b>✦</b>
    </div>
    <button type="button" class="supply-action cancel-action" id="skipDelivery">SKIP ›</button>
  </section>`;
  const skip=$('skipDelivery');
  skip.onclick=reveal;
  skip.focus({preventScroll:true});
  timer=setTimeout(()=>{if(skip.isConnected)reveal();},1350);
}
