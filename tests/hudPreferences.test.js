import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {loadProfile,hudPreferences} from '../src/systems/profile.js';
import {runtimeFile} from './runtimeSource.js';

test('old saves get the default layout and invalid touch positions cannot hide an action',()=>{
 const defaults={stick:100,radar:100,opacity:100,simple:false,banter:true,leftHanded:false,order:['dash','skill','ultimate']};
 assert.deepEqual(loadProfile(()=>null).hud,defaults);
 const profile=loadProfile(()=>JSON.stringify({coreCurrency:64,hud:{
  leftHanded:'false',simple:1,order:['dash','dash','skill'],radar:500,stick:0,opacity:'foo'
 }}));
 assert.deepEqual(profile.hud,{...defaults,radar:120,stick:80});
 assert.equal(profile.coreCurrency,64);
 assert.equal(hudPreferences({opacity:-30}).opacity,50);
});

test('a mirrored layout survives reload and editing a draft cannot reorder the saved controls',()=>{
 const hud={simple:true,banter:false,leftHanded:true,opacity:60,stick:80,radar:115,order:['ultimate','dash','skill']};
 const restored=loadProfile(()=>JSON.stringify({hud})).hud;
 const draft=hudPreferences(restored);
 draft.order.reverse();
 assert.deepEqual(restored,hud);
});

test('nearby hits use separate rows and rapid ticks still total on a single label',()=>{
 const damageTexts=[],env={damageTexts,rand:()=>0},target={};
 runInNewContext(runtimeFile('combat/feedback'),env);
 for(let i=0;i<2;i++)env.floatDamage(80,140,15,'#fff',false,'beam',target);
 env.floatDamage(83,140,21,'#fff',true,'beam',target);
 env.floatDamage(79,140,7,'#fff',false,'SHIELD',target);
 assert.equal(damageTexts.length,3);
 assert.equal(damageTexts[0].text,'30');
 const rows=damageTexts.map(label=>label.y).sort((a,b)=>a-b);
 assert.ok(rows[1]-rows[0]>=15&&rows[2]-rows[1]>=15);
});

test('attack indicators follow the locked heading and the remaining rammer velocity',()=>{
 const rotations=[],segments=[];
 const noop=()=>{};
 const g={save:noop,restore:noop,beginPath:noop,moveTo:noop,lineTo:noop,arc:noop,setLineDash:noop,
  stroke:noop,translate:noop,rotate:a=>rotations.push(a),fillRect:(x,y,w)=>segments.push(w)};
 const env={};
 runInNewContext(runtimeFile('render/enemies'),env);
 env.drawArtilleryAim(g,{x:100,y:50,aimX:160,aimY:80,aimAngle:0,telegraph:.2});
 assert.equal(rotations[0],0);
 rotations.length=segments.length=0;
 const enemy={x:45,y:0,chargeVx:0,chargeVy:-200,chargeWindup:.29,chargeTime:0};
 env.drawRushLane(g,enemy);
 assert.equal(rotations[0],-Math.PI/2);
 assert.equal(segments[0],96);
 assert.equal(segments[3],48);
 segments.length=0;
 env.drawRushLane(g,{...enemy,chargeWindup:0,chargeTime:.1});
 assert.equal(segments[0],20);
});
