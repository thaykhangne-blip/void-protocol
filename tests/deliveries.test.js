import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {loadProfile} from '../src/systems/profile.js';
import {buyDeliveries, deliveryRates, chartCourse, courseItems, courseTarget, deliveryPreview, deliveryCost, pityLimit} from '../src/systems/deliveries.js';
import {getCompanion} from '../src/systems/companions.js';
import {getVoidWeapon, resolveVoidWeaponMilestoneReward} from '../src/systems/voidWeapons.js';

const fresh = () => ({...loadProfile(() => null), coreCurrency: 5000});
const rolls = (...values) => () => values.shift() ?? .99;

test('shop odds match the pool edges, with no campaign claims', () => {
  const initial = fresh();
  assert.deepEqual(deliveryRates(initial).map(r => r[2]), [2.5, 2.5, 12, 33, 25, 25]);
  for (const [value, type, tier] of [
    [.02499, 'weapon', 'legendary'], [.025, 'companion', 'legendary'],
    [.05, 'weapon', 'unique'], [.17, 'weapon', 'rare'], [.50, 'nexus-fragments']
  ]) {
    const {saveData, rewards: [reward]} = buyDeliveries(initial, 1, false, rolls(value, 0));
    assert.equal(reward.type, type);
    assert.equal(reward.rarity, tier);
    assert.equal(saveData.voidWeaponPity, tier === 'legendary' ? 0 : 1);
    assert.equal(saveData.coreCurrency, tier ? 4500 : 4550);
    assert.deepEqual(saveData.voidWeaponClaims, []);
    assert.deepEqual(saveData.pendingVoidWeaponRewards, []);
  }
  assert.deepEqual(initial, fresh());
});

test('purchases check balance and quantity before rolling', () => {
  const save = {...fresh(), coreCurrency: 499};
  for (const count of [1, 10, -1, 0, 5, '1']) {
    assert.equal(buyDeliveries(save, count, false, () => assert.fail('unexpected roll')), null);
  }
  assert.equal(buyDeliveries(save, 1, true, rolls(.1, 0)).saveData.coreCurrency, 499);
});

test('ten pulls advance the guarantee sequentially and charge the discounted price', () => {
  const save = {...fresh(), voidWeaponPity: 59};
  assert.deepEqual(deliveryRates(save), [['legendary', 'Legendary weapon', 100]]);
  const results = [.95, .999, .03, 0];
  const batch = buyDeliveries(save, 10, false, rolls(...results));
  const rng = rolls(...results);
  const first = buyDeliveries(save, 1, false, rng);
  assert.equal(getVoidWeapon(first.rewards[0].weaponId).category, 'general');
  assert.equal(first.saveData.voidWeaponNextLegendarySignature, true);
  assert.equal(deliveryRates(first.saveData)[0][2], 5);
  assert.equal(getVoidWeapon(batch.rewards[1].weaponId).category, 'signature');
  let current = first.saveData;
  for (let i = 1; i < 10; i++) {
    const single = buyDeliveries(current, 1, false, rng);
    assert.deepEqual(single.rewards[0], batch.rewards[i]);
    current = single.saveData;
  }
  assert.equal(batch.saveData.voidWeaponPity, 8);
  assert.equal(batch.saveData.voidWeaponNextLegendarySignature, false);
  assert.deepEqual(batch.saveData, {...current, coreCurrency: current.coreCurrency + 500});
});

test('a full companion inventory converts excess copies and preserves pending notices', () => {
  const save = {...fresh(), companionInventory: {solace: 5}, voidWeaponPity: 58};
  const field = resolveVoidWeaponMilestoneReward(save, 0, 5, () => .025);
  const restored = loadProfile(() => JSON.stringify(field.saveData));
  assert.equal(restored.pendingVoidWeaponRewards[0].convertedFragments, 50);
  assert.equal(restored.voidWeaponPity, 58);
  const {rewards, saveData} = buyDeliveries(restored, 1, false, rolls(.03, 0));
  assert.equal(rewards[0].convertedFragments, 50);
  assert.equal(rewards[0].isNew, false);
  assert.equal(saveData.coreCurrency, 4600);
  assert.deepEqual(saveData.pendingVoidWeaponRewards, restored.pendingVoidWeaponRewards);
});

function field(saveData = fresh()) {
  const status = {textContent: ''};
  const env = {
    saveData, status, player: {x: 100, y: 100}, state: 'collapse', currentWorld: 0,
    room: 5, level: 6, survival: null, W: 800, H: 600, blackHole: {x: 150, y: 200, spin: 0, r: 40},
    xpDrops: [], particles: [], levelUpsPending: 0, coreEvolutionQueue: [],
    collapseAge: 0, collapseTimer: 2.45, compactEffectsByLife() {},
    $: () => status, persist() {}, sfx() {}, getCompanion, getVoidWeapon,
    showModal: () => assert.fail('campaign delivery blocked play'),
    showPortals: () => { env.state = 'portal'; },
    resolveVoidWeaponMilestoneReward: (...args) => resolveVoidWeaponMilestoneReward(...args, () => .7)
  };
  vm.runInNewContext(['ui/deliveries', 'campaign/deliveries', 'loop/collapse'].map(runtimeFile).join('\n'), env);
  return env;
}

test('milestone boxes grant once before revealing and never interrupt the portal transition', () => {
  const game = field();
  game.updateCollapse(.01);
  assert.equal(game.saveData.coreCurrency, 5015);
  assert.equal(game.saveData.pendingVoidWeaponRewards.length, 1);
  assert.equal(game.status.textContent, '');
  game.updateFieldDelivery(.6);
  assert.match(game.status.textContent, /15 Nexus Fragments/);
  assert.equal(game.saveData.pendingVoidWeaponRewards.length, 0);
  assert.equal(game.state, 'collapse');
  game.updateCollapse(2.45);
  assert.equal(game.state, 'portal');
  const replay = field(game.saveData);
  replay.updateCollapse(.01);
  replay.updateFieldDelivery(.6);
  assert.equal(replay.status.textContent, '');
  assert.equal(replay.saveData.coreCurrency, 5015);
});

test('an interrupted drop resumes as a notice without rolling or paying twice', () => {
  const game = field();
  game.updateCollapse(.01);
  const resumed = field(loadProfile(() => JSON.stringify(game.saveData)));
  resumed.state = 'playing';
  resumed.survival = {};
  resumed.updateFieldDelivery(1);
  assert.equal(resumed.status.textContent, '');
  resumed.survival = null;
  resumed.updateFieldDelivery(.6);
  assert.match(resumed.status.textContent, /15 Nexus Fragments/);
  assert.equal(resumed.saveData.pendingVoidWeaponRewards.length, 0);
  assert.equal(resumed.saveData.coreCurrency, 5015);
  assert.equal(resumed.state, 'playing');
});

function charted(id, extra={}) {
  return {...fresh(), deliveryCourse: chartCourse(null, id), ...extra};
}
const rewardId = r => r.weaponId || r.companionId;

test('all 17 course targets have exact 50/50 boundaries and misses exclude the selection', () => {
  assert.equal(new Set(courseItems.map(i=>i.id)).size,17);
  for (const item of courseItems) {
    for (const pity of [0, 59]) {
      const initial = charted(item.id, {voidWeaponPity:pity});
      const split = pity ? .5 : .025;
      const rates = deliveryRates(initial);
      assert.equal(rates.reduce((n,r)=>n+r[2],0),100);
      assert.deepEqual(rates[0],['course',item.name,split*100]);
      const win = buyDeliveries(initial,1,false,rolls(split-.00001));
      assert.equal(rewardId(win.rewards[0]),item.id);
      assert.equal(win.rewards[0].courseResult,'win');
      assert.equal(win.saveData.deliveryCourse.guaranteed,false);
      for (const branch of [0,.999]) {
        for (let i=0; i<12; i++) {
          const miss = buyDeliveries(initial,1,false,rolls(split,branch,i/12));
          assert.notEqual(rewardId(miss.rewards[0]),item.id);
          assert.equal(miss.rewards[0].rarity,'legendary');
          assert.equal(miss.saveData.deliveryCourse.guaranteed,true);
          assert.equal(miss.saveData.voidWeaponPity,0);
          assert.equal(miss.rewards[0].courseResult,'miss');
        }
      }
      assert.equal(initial.deliveryCourse.guaranteed,false);
    }
  }
});

test('a miss survives reload, lesser drops, campaign boxes and switching targets', () => {
  const miss=buyDeliveries(charted('cinder-oath'),1,false,rolls(.025,0,0));
  let save=loadProfile(()=>JSON.stringify(miss.saveData));
  for(const roll of [.05,.17,.5])save=buyDeliveries(save,1,false,rolls(roll,0)).saveData;
  save=resolveVoidWeaponMilestoneReward(save,0,10,()=>.025).saveData;
  save.deliveryCourse=chartCourse(save.deliveryCourse,'solace');
  assert.equal(save.voidWeaponPity,3);
  assert.deepEqual(deliveryPreview(save).map(i=>i.id),['solace']);
  assert.deepEqual(deliveryRates(save)[0],['course','Solace',5]);
  const hit=buyDeliveries(save,1,false,rolls(.04999));
  assert.equal(hit.rewards[0].companionId,'solace');
  assert.equal(hit.rewards[0].courseResult,'guaranteed');
  assert.equal(hit.saveData.deliveryCourse.guaranteed,false);
  assert.equal(hit.saveData.voidWeaponPity,0);
  assert.deepEqual(deliveryRates(hit.saveData)[0],['course','Solace',2.5]);
  assert.equal(chartCourse(save.deliveryCourse,null),null);
});

test('charged companion pity honors the course and saves the existing signature guarantee',()=>{
  const initial=charted('echo',{voidWeaponPity:59,voidWeaponNextLegendarySignature:true,companionInventory:{echo:5}});
  assert.ok(deliveryPreview(initial).some(i=>i.id==='echo'));
  const miss=buyDeliveries(initial,1,false,rolls(.5,.99));
  assert.equal(getVoidWeapon(miss.rewards[0].weaponId).category,'signature');
  assert.equal(miss.saveData.voidWeaponNextLegendarySignature,false);
  const save={...initial,deliveryCourse:miss.saveData.deliveryCourse};
  assert.deepEqual(deliveryRates(save),[['course','ECHO',100]]);
  const hit=buyDeliveries(save,1,false,rolls(.999));
  assert.equal(hit.rewards[0].companionId,'echo');
  assert.equal(hit.rewards[0].convertedFragments,50);
  assert.equal(hit.saveData.deliveryCourse.guaranteed,false);
  assert.equal(hit.saveData.voidWeaponNextLegendarySignature,true);
  assert.equal(hit.saveData.coreCurrency,4550);
});

test('one ten-pull can miss, guarantee, win and miss again in sequence',()=>{
  const save=charted('funeral-eclipse');
  const draws=[.04,.8,.7, .99,.2, .04, .01, .03,.4,.2];
  const batch=buyDeliveries(save,10,false,rolls(...draws));
  assert.deepEqual(batch.rewards.map(r=>r.courseResult).filter(Boolean),['miss','guaranteed','win','miss']);
  assert.equal(batch.rewards[2].weaponId,'funeral-eclipse');
  assert.equal(batch.rewards[3].weaponId,'funeral-eclipse');
  assert.equal(batch.saveData.deliveryCourse.guaranteed,true);
  assert.equal(batch.saveData.voidWeaponPity,5);
  const rng=rolls(...draws);
  let state=save;
  for(const reward of batch.rewards){
    const one=buyDeliveries(state,1,false,rng);
    state=one.saveData;
    assert.deepEqual(reward,one.rewards[0]);
  }
  assert.deepEqual(batch.saveData,{...state,coreCurrency:state.coreCurrency+500});
});

test('invalid course IDs cannot force items and legacy profiles retain their odds',()=>{
  const old=fresh();
  for(const value of [null,{},'solace',{itemId:'missing',guaranteed:true},{itemId:'__proto__'}]){
    const profile=loadProfile(()=>JSON.stringify({deliveryCourse:value}));
    assert.equal(profile.deliveryCourse,null);
    assert.deepEqual(deliveryRates(profile),deliveryRates(old));
  }
  assert.equal(chartCourse({itemId:'solace',guaranteed:'false'}).guaranteed,false);
});

test('the selector lists both catalogs, glows after a miss and clears on a guaranteed hit',()=>{
 const nodes={supplyDisplay:{style:{setProperty(){}}},supplyPrev:{remove(){this.removed=true;}},supplyNext:{remove(){this.removed=true;}}};
 const modal={querySelector:id=>nodes[id.slice(1)]};
 const env={saveData:charted('solace'),courseItems,courseTarget,deliveryPreview,deliveryCost,deliveryRates,
   chartCourse,pityLimit,developerMode:false,companions:courseItems.filter(i=>!i.category),
   icon:()=>'',itemIcon:i=>i.id,$:id=>nodes[id]};
 vm.runInNewContext(runtimeFile('ui/deliveries'),env);
 assert.equal(env.coursePicker().match(/data-course=/g).length,17);
 assert.match(env.deliveryPanel(),/50% chance on your next Legendary/);
 assert.doesNotMatch(env.deliveryPanel(),/course-ring charged/);
 env.saveData=buyDeliveries(env.saveData,1,false,rolls(.03,0,0)).saveData;
 env.setupDeliveryPreview(modal);
 assert.equal(nodes.supplyPrev.removed,true);
 assert.match(nodes.supplyDisplay.innerHTML,/supply-sky charged/);
 assert.match(nodes.supplyDisplay.innerHTML,/COMPANION.*GUARANTEED/);
 assert.match(env.deliveryPanel(),/course-ring charged/);
 assert.match(env.coursePicker(),/Guaranteed/);
 env.saveData=buyDeliveries(env.saveData,1,false,rolls(.03)).saveData;
 assert.doesNotMatch(env.deliveryPanel(),/course-ring charged/);
});

test('free pulls show FREE and only guaranteed rewards get a special course label',()=>{
  const ui={developerMode:true,deliveryCost,getCompanion,getVoidWeapon,itemIcon:()=>''};
  vm.runInNewContext(runtimeFile('ui/deliveries'),ui);
  for(const count of [1,10]){
    assert.ok(ui.pullButton(count).includes('<strong>PULL ×'+count+'</strong><span>FREE</span>'));
  }
  for(const id of ['funeral-eclipse','solace']){
    const win=buyDeliveries(charted(id),1,true,rolls(0));
    const miss=buyDeliveries(charted(id),1,true,rolls(.03,0,0));
    const hit=buyDeliveries(miss.saveData,1,true,rolls(.03));
    for(const reward of [win.rewards[0],miss.rewards[0]]){
      const card=ui.deliveryCard(reward,0);
      assert.equal(card,ui.deliveryCard({...reward,courseResult:undefined},0));
      assert.match(card,/<span>LEGENDARY (VOID WEAPON|COMPANION)<\/span>/);
    }
    assert.equal(hit.rewards[0].courseResult,'guaranteed');
    assert.match(ui.deliveryCard(hit.rewards[0],0),/<span>GUARANTEED<\/span>/);
  }
});

test('shard stacks occupy one slot and use decreasing weights without a course target',()=>{
  const save=fresh();
  const counts=[0,0,0,0,0];
  for(let i=0;i<100;i++){
    const {rewards,saveData}=buyDeliveries(save,1,false,rolls(.75,i/100));
    const amount=rewards[0].amount;
    assert.deepEqual(rewards,[{type:'core-shards',amount}]);
    assert.deepEqual(saveData.coreShards,amount);
    assert.equal(saveData.coreCurrency,4500);
    assert.equal(saveData.voidWeaponPity,1);
    counts[amount-1]++;
  }
  assert.deepEqual(counts,[50,25,15,8,2]);
  assert.deepEqual(save.coreShards,0);
  const batch=buyDeliveries({...save,voidWeaponPity:58},10,false,rolls(.8,.98,.99,.3,.749));
  assert.equal(batch.rewards.length,10);
  assert.equal(batch.rewards[1].rarity,'legendary');
  assert.equal(batch.rewards[2].type,'nexus-fragments');
  assert.equal(batch.saveData.coreShards,40);
});
