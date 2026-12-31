import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {runtimeFile} from './runtimeSource.js';
import {cores} from '../src/data/cores.js';
import {worlds} from '../src/data/worlds.js';
import {getPrimaryAttackTarget} from '../src/abilities/targeting.js';

test('World 4 clears unlock Corvus before Aether, which requires the final room of World 5',()=>{
 const corvus=cores.at(-2);
 assert.equal(corvus.id,'corvus');
 assert.equal(cores.at(-1).id,'nova');
 assert.deepEqual([corvus.maxHp,corvus.dmg*10,corvus.speed,corvus.range],[108,11.5,.98,260]);
 const bestRooms=worlds.map((w,i)=>i<3?w.rooms:w.rooms-1);
 const a={worlds,loadProfile:()=>({bestRooms}),persist:()=>{}};
 runInNewContext(runtimeFile('profile')+'\n'+runtimeFile('progression/upgrades'),a);
 assert.equal(a.isCoreUnlocked('corvus'),false);
 assert.equal(a.isCoreUnlocked('nova'),false);
 bestRooms[3]++;
 assert.equal(a.isCoreUnlocked('corvus'),true);
 assert.equal(a.isCoreUnlocked('nova'),false);
 bestRooms[4]++;
 assert.equal(a.isCoreUnlocked('nova'),true);
 assert.equal(a.coreUnlockRequirement('corvus').label,'WORLD 4');
 assert.equal(a.coreUnlockRequirement('nova').label,'WORLD 5');
});

test('A manually aimed Corvus swing picks up enemies in the arc and respects the full sweep and Sovereign range',()=>{
 const player={x:0,y:0,swingCount:0},core=cores.find(c=>c.id==='corvus');
 const t={x:130,y:110,hp:50};
 const aim=()=>getPrimaryAttackTarget({player,core,enemies:[t],aim:{x:260,y:0}});
 assert.equal(aim(),t);
 t.x=-130;
 assert.equal(aim(),null);
 player.swingCount=2;
 assert.equal(aim(),t);
 t.x=-300;
 assert.equal(aim(),null);
 player.sovereign=1;
 assert.equal(aim(),t);
 t.x=-365;
 assert.equal(aim(),null);
});
