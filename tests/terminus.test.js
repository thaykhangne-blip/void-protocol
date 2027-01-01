import {runtimeSource} from './runtimeSource.js';
import {signalEnding} from '../src/data/signals.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {restoreCampaign,worlds,terminus} from '../src/data/worlds.js';
import {campaignInterludes,campaignConvergenceScene,worldOutroScenes,corporateMemos,loreRecovery,withEvidence} from '../src/data/story.js';
import {positionHollowSun,advanceHollowSun} from '../src/modes/hollowSun.js';
import {drawJets,drawHollowSun} from '../src/render/world/hollowSunArt.js';
import {campaignTitan} from '../src/modes/titans.js';

test('legacy clear opens Pale Terminus and keeps Hard mode without granting a new clear',()=>{
 const old=restoreCampaign({bestRooms:[20,20,20,20],unlockedWorlds:4,lastWorld:3,hardModeByWorld:{3:true}});
 assert.equal(old.unlockedWorlds,5);
 assert.equal(old.hardModeUnlocked,true);
 assert.deepEqual(old.bestRooms,[20,20,20,20,0]);
 assert.deepEqual(restoreCampaign(structuredClone(old)),old);
 const playing=restoreCampaign({bestRooms:[20,20,20,19],unlockedWorlds:4,lastWorld:3});
 assert.equal(playing.unlockedWorlds,4);
 assert.ok(!playing.hardModeUnlocked);
 assert.equal(restoreCampaign({}).unlockedWorlds,1);
 assert.equal(worlds.at(-1),terminus);
 assert.equal(new Set([5,10,15].map(n=>campaignTitan(4,n).type)).size,3);
});

test('sector clears show newly recovered evidence once and only Pale Terminus closes the campaign',()=>{
 const src=runtimeSource;
 const campaign=src('campaign'),menus=src('menus');
 const saveData=restoreCampaign({bestRooms:[20,20,20,0],storyProgress:{recoveredFiles:['log-event-core-memory','log-pale-intake']}});
 const calls=[],results=[];
 const env={worlds,worldOutroScenes,corporateMemos,signalEnding,loreRecovery,withEvidence,campaignInterludes,campaignConvergenceScene,
  currentWorld:3,saveData,state:'playing',persist(){},showWorldSelect(){},showMainMenu(){},
  beginSelectedWorld(n){env.currentWorld=n;},
  showModal(title,heading,desc,buttons){results.push({title,buttons});},
  narrative:{play(s,opts){calls.push(s.id);opts.onComplete();}}};
 runInNewContext(campaign.slice(campaign.indexOf('function world()'),campaign.indexOf('function hardModeActive'))+
  menus.slice(menus.indexOf('function completeWorld()'),menus.indexOf('const buildPanelNode=')),env);
 saveData.campaignCheckpoint={world:3,room:20};
 env.completeWorld();
 assert.equal(saveData.campaignCheckpoint,null);
 assert.equal(results[0].title,'SECTOR CLEARED');
 assert.equal(saveData.unlockedWorlds,5);
 assert.ok(!saveData.hardModeUnlocked);
 results[0].buttons[0].action();
 assert.equal(env.currentWorld,4);
 env.completeWorld();
 assert.equal(results[1].title,'CAMPAIGN COMPLETE');
 assert.equal(saveData.hardModeUnlocked,true);
 assert.deepEqual(calls,['world-4-outro','recovered-memo-project-mirror','campaign-convergence-final',
  'world-5-outro','recovered-memo-pale-closure','campaign-pale-dawn']);
 env.completeWorld();
 assert.deepEqual(calls.slice(6),['world-5-outro','campaign-pale-dawn']);
 assert.equal(saveData.storyProgress.recoveredFiles.filter(id=>id.includes('pale')).length,2);
});

function encounter(){
 const sun={hp:300,maxHp:300},pilot={x:600,y:360,r:10},shots=[],damage=[],signals=[];
 positionHollowSun(sun,1200,720);
 const step=(dt=.016)=>advanceHollowSun(sun,pilot,dt,shots,1,n=>damage.push(n),s=>signals.push(s));
 return {sun,pilot,step,damage,shots,signals};
}

test('Hollow Sun stays clear of arrivals on either axis and gravity can be outrun',()=>{
 for(const [w,h] of [[540,420],[1280,720],[540,1169]]){
  for(const start of [{startX:w+20,startY:h/2},{startX:w/2,startY:h+20},{startX:-20,startY:h/2}]){
   const {sun,pilot,step}=encounter();
   positionHollowSun(sun,w,h,start);
   pilot.x=w/2;pilot.y=h/2;
   const d=Math.hypot(sun.x-pilot.x,sun.y-pilot.y);
   assert.ok(d>sun.dangerRadius+pilot.r);
   assert.ok((sun.x-w/2)*(start.startX-w/2)+(sun.y-h/2)*(start.startY-h/2)<=0);
   step(.1);
   const pull=d-Math.hypot(sun.x-pilot.x,sun.y-pilot.y);
   assert.ok(pull>0&&pull<19);
  }
 }
});

test('jets preserve their warning through save and restore, hit either pole once and can be dodged',()=>{
 for(const [x,y,expected] of [[-1,0,[34]],[1,0,[34]],[0,1,[]]]){
  const {sun,pilot,damage,step}=encounter();
  sun.jetTimer=0;
  step();
  const initial=sun.jet.start;
  pilot.x=sun.x+x*420;pilot.y=sun.y+y*420;
  Object.assign(sun,JSON.parse(JSON.stringify(sun)));
  for(let i=0;i<90;i++)step();
  assert.equal(sun.jet.angle,initial);
  assert.deepEqual(damage,[]);
  for(let i=0;i<114;i++)step();
  assert.equal(sun.jet,null);
  assert.deepEqual(damage,expected);
  sun.jetTimer=0;step();
  assert.ok(sun.jet.sweep<0);
 }
});

test('each phase increases the radius and volley count, keeping opposite escape gaps',()=>{
 for(const phase of [1,2,3]){
  const {sun,shots,step}=encounter();
  sun.hp=350-100*phase;
  sun.fire=0;
  step(2);
  assert.equal(sun.bossPhase,phase);
  assert.equal(sun.r,sun.baseR+8*(phase-1));
  assert.equal(shots.length,8+4*phase);
  for(const s of shots){
   assert.ok(Math.abs(s.vy)>1);
   assert.ok(Math.hypot(s.x-sun.x,s.y-sun.y)>sun.r+s.r);
  }
  sun.hp=0;sun.jetTimer=0;step();
  assert.equal(sun.jet,null);
 }
});

test('warning and live beam use the collision angle, reach and width, even without the atlas',()=>{
 const ops=[],g=new Proxy({globalAlpha:1},{get:(target,k)=>target[k]??((...args)=>ops.push([k,...args]))});
 const {sun,step}=encounter();
 drawHollowSun(g,null,100,100,93,0);
 assert.ok(ops.some(([k])=>k==='ellipse'));
 sun.jetTimer=0;step();
 for(const dt of [.4,1.25]){
  step(dt);ops.length=0;drawJets(g,sun.jet);
  const {angle,reach,halfWidth}=sun.jet;
  assert.deepEqual(ops.find(([k])=>k==='rotate'),['rotate',angle]);
  assert.equal(ops.filter(([k,x,y,w,h])=>k==='fillRect'&&w===reach&&y===-halfWidth&&h===halfWidth*2).length,2);
 }
});
