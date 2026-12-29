import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function source(path,start,end){
 const text=readFileSync(new URL('../src/'+path+'.js',import.meta.url),'utf8');
 if(!start)return text;
 const a=text.indexOf('function '+start+'('),b=text.indexOf('function '+end+'(',a+1);
 assert.ok(a>=0&&b>a);
 return text.slice(a,b);
}

const ui=source('systems/tooltips')+'\n'+source('ui/menus','returnBuildPanelHome','showOrbitalBuild')+
 source('systems/campaign','resetRunInterface','makeRoomPlan')+'\nconst dismissTooltips=setupTooltipHandlers();';

function mockPage(){
 const visible=new Set(),listeners=new Map();
 const noop=()=>{};
 function element(){
  const node={
   isConnected:true,dataset:{},style:{setProperty:noop},setAttribute:noop,
   classList:{add:name=>{if(name==='visible')visible.add(node.id);},
    remove:name=>{if(name==='visible')visible.delete(node.id);}},
   getBoundingClientRect:()=>({width:50,top:60,left:25,height:30,bottom:90}),
   contains:other=>node===other,closest:selector=>node.matches(selector)?node:null,
   matches:selector=>!!node.selector&&selector.split(',').includes(node.selector),
   querySelector:selector=>selector==='.perk-hover-card'?element():{textContent:'Previous build'},replaceChildren:noop,remove:()=>node.isConnected=false
  };
  return node;
 }
 const addEventListener=(type,fn)=>{
  if(!listeners.has(type))listeners.set(type,[]);
  listeners.get(type).push(fn);
 };
 const document={addEventListener,createElement:element,body:{appendChild:noop}};
 const win={addEventListener,innerWidth:900,innerHeight:520};
 const nodes={orbitalEarnedPerks:element(),overlay:element(),fieldMarket:element()};
 const env={document,window:win,$:key=>nodes[key],c:{},state:'paused',portraitTier:0,portraitFrame:-1,
  getComputedStyle:()=>({getPropertyValue:()=>''}),clearTimeout:noop,unavailableTimers:new WeakMap(),
  buildPanelNode:null,clearToast:noop,setCombatStatsOpen:noop,renderFieldMarket:noop,
  survival:null,currentWorld:0,saveData:{},persist:noop,movement:{clear:noop},endUltimateCinematic:noop,
  newPlayer:()=>({}),resetCompanionCombatRuntime:noop,makeRoomPlan:()=>[],enterRoom:noop,showCoreSelection:noop,
  hud:{skillHud:element(),ultimateHud:element(),dashHud:element()},
  pausedPageNodes:[element()],pausedOverlayVisible:true,pausedFrom:'upgrade',pendingCoreSkill:true};
 runInNewContext(ui,env);
 const perk=Object.assign(element(),{selector:'.perk-icon-item'});
 const core=Object.assign(element(),{selector:'.core-holo-mini-icon',dataset:{tipDesc:'Ability',tier:'3'}});
 const fire=(type,target=nodes.overlay,props={})=>{
  for(const fn of listeners.get(type)||[])fn({target,...props});
 };
 return {env,visible,fire,perk,core,nodes};
}

test('closing Orbital Build clears hover and keyboard tooltips without a leave event',()=>{
 for(const event of ['mouseover','focusin']){
  const {env,visible,fire,perk,nodes}=mockPage();
  fire(event,perk);
  assert.ok(visible.has('perkGlobalTooltip'));
  env.returnBuildPanelHome();
  assert.equal(nodes.orbitalEarnedPerks.isConnected,false);
  fire('scroll');fire('resize');
  assert.equal(visible.size,0);
  fire(event,perk);
  assert.ok(visible.has('perkGlobalTooltip'));
 }
});

test('starting a run drops previous perk and core tips, paused nodes and queued inputs',()=>{
 const {env,visible,fire,perk,core}=mockPage();
 for(const item of [perk,core]){
  env.state='coreselect';
  fire('focusin',item);
  assert.equal(visible.size,1);
  env.build=['Previous perk'];
  env.featherTraps=[{}];
  env.roomTransition={};
  env.station={items:[{}]};
  env.start();
  fire('resize');
  assert.equal(visible.size,0);
  assert.equal(env.portraitTier,0);
  assert.equal(env.pausedPageNodes,null);
  assert.equal(env.pausedOverlayVisible,false);
  assert.equal(env.pendingCoreSkill,false);
  assert.equal(env.pausedFrom,'playing');
  assert.equal(env.build.length,0);
  assert.equal(env.featherTraps.length,0);
  assert.equal(env.roomTransition,null);
  assert.equal(env.station,null);
 }
});

test('signature orbits are opt-in across cores and toggling leaves equipment alone',()=>{
 const noop=()=>{},buttons={};
 const $=id=>buttons[id]??={classList:{remove:noop},setAttribute:noop,addEventListener:noop};
 const equippedVoidWeapons={nova:'eventide-array',ember:'cinder-oath'};
 const saved=[];
 const env={saveData:{equippedVoidWeapons,uiScale:1},developerMode:false,$,sfx:noop,
  menuHeading:noop,renderDeck:(heading,markup)=>env.screen=markup,
  persist:()=>saved.push(JSON.stringify(env.saveData))};
 runInNewContext(source('ui/menus','showSettings','forgeOptions'),env);
 env.showSettings();
 assert.match(env.screen,/id="shardToggle"[^>]*aria-pressed="false">OFF/);
 $('shardToggle').onclick();
 env.saveData=JSON.parse(saved.at(-1));
 env.showSettings();
 assert.match(env.screen,/id="shardToggle"[^>]*aria-pressed="true">ON/);
 $('shardToggle').onclick();
 assert.equal(JSON.parse(saved.at(-1)).showSignatureOrbit,false);
 assert.deepEqual(env.saveData.equippedVoidWeapons,equippedVoidWeapons);
});

test('Escape, outside taps, blur and removing a focused icon can dismiss a tooltip',()=>{
 const {visible,fire,perk}=mockPage();
 for(const event of ['keydown','pointerdown','blur','mousemove']){
  fire('focusin',perk);
  assert.ok(visible.has('perkGlobalTooltip'));
  if(event==='mousemove')perk.isConnected=false;
  fire(event,undefined,{key:'Escape'});
  assert.equal(visible.size,0);
 }
});
