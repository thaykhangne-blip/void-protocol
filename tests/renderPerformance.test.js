import assert from 'node:assert/strict';
import {buildGlows} from '../src/render/combatVisuals.js';
import {drawPatrolAttack} from '../src/render/entities/hostileArt.js';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {createDamageLabels} from '../src/render/effects/damageLabels.js';
import {drawParticleBatches} from '../src/render/effects/particles.js';
import {paintSprite,spriteLost} from '../src/render/spriteCache.js';

function surfaces(){
 const sheets=[],painted=[],blits=[];
 function createElement(){
  const handlers={},stops=[];
  const g={
   setTransform(){},clearRect(){},translate(){},fillRect(){},
   createRadialGradient:()=>({addColorStop(offset,color){stops.push([offset,color]);}}),
   measureText:text=>({width:text.length*10}),
   strokeText(){},fillText(text){painted.push([text,this.fillStyle,this.font]);}
  };
  const sheet={getContext:()=>g,addEventListener:(name,fn)=>handlers[name]=fn,handlers,stops};
  sheets.push(sheet);
  return sheet;
 }
 const ctx={save(){},restore(){},globalAlpha:1,fillRect(){},createRadialGradient:()=>({addColorStop(){}}),drawImage(...args){blits.push([...args,this.globalAlpha]);}};
 return {sheets,painted,blits,ctx,doc:{createElement}};
}

test('damage labels reuse paint as they move and fade, and refresh on value, style and scale changes',()=>{
 const {sheets,painted,blits,ctx,doc}=surfaces();
 const draw=createDamageLabels(doc);
 const d={x:120,y:80,life:1,max:1,text:'35',color:'#fff'};
 const frame=(scale=1)=>draw(ctx,[d],640,360,scale);
 frame();
 d.x+=5;d.life=.5;frame();
 assert.equal(painted.length,1);
 assert.equal(blits[0][0],blits[1][0]);
 assert.equal(blits[1][1]-blits[0][1],5);
 assert.equal(blits[1].at(-1),.5);
 d.text='55';frame();
 d.color='#ff0';frame();
 d.crit=true;frame();frame(2);
 assert.equal(painted.length,5);
 assert.equal(sheets.at(-1).width,2*sheets.at(-2).width);
 assert.equal(blits.at(-1)[3],blits.at(-2)[3]);
 sheets.at(-1).handlers.contextrestored();
 frame(2);
 assert.equal(painted.length,6);
 d.y=-100;frame(2);
 assert.equal(blits.length,7);
});

test('simplified HUD keeps incoming damage, healing and critical hits while filtering regular hits',()=>{
 const {painted,ctx,doc}=surfaces();
 const draw=createDamageLabels(doc);
 const d={x:100,y:70,life:1,max:1,color:'#fff'};
 const labels=[{...d,target:{},text:'20'},{...d,tag:'BURN',text:'5'},
  {...d,crit:true,target:{},text:'CRIT 42'},{...d,tag:'-',text:'−8'},{...d,tag:'HEAL',text:'3'}];
 draw(ctx,labels,600,400,1,true);
 assert.deepEqual(painted.map(([text])=>text),['CRIT 42','−8','3']);
 draw(ctx,labels,600,400,1,false);
 assert.equal(painted.length,5);
});

test('long fights reuse a bounded number of damage label canvases',()=>{
 const {sheets,painted,ctx,doc}=surfaces();
 const draw=createDamageLabels(doc);
 for(let i=0;i<1000;i++)draw(ctx,[{x:5,y:7,life:1,max:1,text:String(i),color:'#fff'}],500,400,1);
 assert.equal(painted.length,1000);
 assert.ok(sheets.length<=96);
});

test('particle batches skip invisible particles and reuse only the current colors and opacity levels',()=>{
 const draws=[],rects=[];
 const g={beginPath(){},rect(...values){rects.push(values);},fill(){draws.push([this.fillStyle,this.globalAlpha]);}};
 const p={x:5,y:7,life:1,max:1,size:2,color:'#fe0'};
 drawParticleBatches(g,[p,{...p,x:19},{...p,life:.5},{...p,x:-90},{...p,y:590},{...p,life:0}],640,360);
 assert.deepEqual(draws,[['#fe0',1],['#fe0',.5]]);
 assert.equal(rects.length,3);
 drawParticleBatches(g,[{...p,color:'#0fe'}],640,360);
 assert.equal(rects.length,4);
 assert.deepEqual(draws.at(-1),['#0fe',1]);
 assert.equal(g.globalAlpha,1);
});

test('planet layers survive resize, world changes and canvas restoration while weather stays live',()=>{
 const {sheets,ctx,doc}=surfaces();
 let globes=0,weather=0,now=0;
 const env={ctx,document:doc,paintSprite,spriteLost,coreMedia:{worlds:{}},terminus:{id:4},
  W:1280,H:720,performance:{now:()=>now},reducedMotion:{matches:false},
  createOrbitalScenery:()=>({}),drawGlobe(){globes++;},drawPlanetWeather(){weather++;}};
 runInNewContext(runtimeFile('render/assets')+'\n'+runtimeFile('render/backdrop'),env);
 const frame=(id=0)=>env.drawCinematicWorldBackdrop({id,accent:'#ffaaff'});
 ctx.globalAlpha=.46;
 frame();now+=50;frame();env.W=900;env.H=600;frame();
 assert.equal(globes,1);
 assert.equal(weather,2);
 frame(1);ctx.globalAlpha=.72;frame(1);
 assert.equal(globes,3);
 sheets[0].handlers.contextlost();
 ctx.globalAlpha=.46;frame();
 assert.equal(globes,4);
 sheets[0].handlers.contextrestored();
 frame();
 assert.equal(globes,5);
});


test('stun stars share a sprite but orbit independently and leave Flash cages intact',()=>{
 const {ctx,blits}=surfaces();
 let now=0,painted=0,cages=0;
 const positions=[];
 Object.assign(ctx,{translate:(x,y)=>positions.push([x,y]),rotate(){},fillText(){}});
 const enemy={type:'scout',x:200,y:240,hp:10,maxHp:10,stunned:1,r:10};
 const env={drawPatrolAttack,ctx,W:640,H:360,enemies:[enemy,{...enemy,x:320}],featherTraps:[],survival:null,
  core:{id:'nova'},combatVisuals:{drawContact(){}},drawElementalEffectIcons(){},drawRend(){},drawShockCage(){cages++;},
  performance:{now:()=>now},spriteLost,paintSprite,document:{createElement(){
   const g={translate(){},scale(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},fill(){painted++;}};
   return {getContext:()=>g};
  }}};
 runInNewContext(runtimeFile('render/assets')+'\n'+runtimeFile('render/enemies'),env);
 env.drawEnemyFleet();
 now=150;
 env.drawEnemyFleet();
 assert.equal(painted,1);
 assert.equal(blits.length,12);
 assert.notDeepEqual(positions[0],positions[6]);
 assert.equal(positions[3][0]-positions[0][0],120);
 env.core.id='flash';
 env.drawEnemyFleet();
 assert.equal(blits.length,12);
 assert.equal(cages,2);
});

test('live Delusion uses one shared glow, respects reduced motion and releases the name slot on expiry',()=>{
 const {ctx,blits,sheets,doc}=surfaces();
 const labels=[],stack=[];
 Object.assign(ctx,{
  save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},
  fillText(text){labels.push(text);}
 });
 const enemy={type:'scout',x:100,y:160,r:9,hp:15,maxHp:15,delusion:2};
 const second={...enemy,x:200,riftOrder:true};
 const env={drawPatrolAttack,ctx,document:doc,paintSprite,spriteLost,W:540,H:420,survival:null,drawElementalEffectIcons(){},drawRend(){},
  combatVisuals:{time:0,reduced:false,drawContact(){}},enemies:[
   enemy,second,{...enemy,x:300,delusion:0,paranoia:3},{...enemy,x:400,delusion:0,falseSignal:4,isBoss:true},
   {...enemy,hp:0},{...enemy,inactive:true},{...enemy,x:-50}
  ]};
 runInNewContext(runtimeFile('render/assets')+'\n'+runtimeFile('render/enemies'),env);
 assert.deepEqual([...env.drawEnemyFleet()],[enemy,second]);
 assert.equal(blits.length,2);
 assert.equal(labels.length,2);
 assert.equal(blits[0][0],blits[1][0]);
 const firstOpacity=blits[0].at(-1);
 env.combatVisuals.time=.25;
 env.drawEnemyFleet();
 assert.notEqual(blits[2].at(-1),firstOpacity);
 env.combatVisuals.reduced=true;
 env.drawEnemyFleet();
 env.combatVisuals.time=10;
 env.drawEnemyFleet();
 assert.equal(blits[4].at(-1),blits[6].at(-1));
 assert.equal(sheets.length,1);
 enemy.delusion=second.delusion=0;
 labels.length=blits.length=0;
 assert.equal(env.drawEnemyFleet(),undefined);
 assert.equal(blits.length,0);
 assert.equal(labels.length,4);
 assert.equal(stack.length,0);
});

test('combat paints only requested lights and releases them between screens',t=>{
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const {sheets,doc}=surfaces();
 globalThis.document=doc;
 const lights=buildGlows([{id:'ember',color:'#ff7040'},{id:'vengeance',color:'#ab2312'}]);
 assert.equal(lights.get('unknown'),undefined);
 const ember=lights.get('ember');
 assert.equal(ember,lights.get('ember'));
 assert.equal(sheets.length,1);
 const halo=lights.get('bloodHalo');
 assert.equal(halo.width,256);
 assert.equal(lights.get('vengeance').width,80);
 assert.equal(sheets.length,3);
 lights.clear();
 assert.ok(sheets.every(sheet=>sheet.width===0));
 assert.notEqual(lights.get('ember'),ember);
});

test('Flash can load the enhanced blue glow first and rebuild it after leaving combat',t=>{
 const previous=globalThis.document;
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const {sheets,doc}=surfaces();
 globalThis.document=doc;
 const lights=buildGlows([{id:'flash',color:'#ffe38a'}]);
 const blue=lights.get('flashBlue');
 assert.equal(blue,lights.get('flashBlue'));
 assert.equal(sheets.length,1);
 assert.ok(blue.stops.some(([,color])=>color.startsWith('#86dcff')));
 assert.notDeepEqual(lights.get('flash').stops,blue.stops);
 lights.clear();
 assert.equal(blue.width,0);
 const restored=lights.get('flashBlue');
 assert.notEqual(restored,blue);
 assert.deepEqual(restored.stops,blue.stops);
});
