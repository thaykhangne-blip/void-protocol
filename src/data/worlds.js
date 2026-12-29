import {drills} from '../systems/training.js';
export const worlds=[
 {id:0,name:'ASHEN REACH',symbol:'☄',rooms:20,accent:'#ff9c65',secondary:'#6d2f39',desc:'A scorched frontier of ash and molten rock.',boss:'ASHEN SINGULARITY',enemies:[{type:'Cinder Wraith',role:'chaser',color:'#ff805d',hp:1,speed:1,damage:1},{type:'Ember Sentry',role:'shooter',color:'#ffc16d',hp:1,speed:.78,damage:.85},{type:'Magma Brute',role:'tank',color:'#d94c46',hp:1.9,speed:.62,damage:1.45},{type:'Cinder Hunter',role:'hunter',color:'#ffad75',hp:.9,speed:1.35,damage:1.05},{type:'Ash Artillery',role:'artillery',color:'#ffca8b',hp:1.25,speed:.62,damage:1.25},{type:'Rift Rammer',role:'rammer',color:'#ff5e66',hp:1.35,speed:.85,damage:1.4},{type:'Cinder Warden',role:'warden',color:'#ffd47d',hp:1.55,speed:.58,damage:.85}]},
 {id:1,name:'CRYO ARCHIVE',symbol:'❄',rooms:20,accent:'#8cecff',secondary:'#174c78',desc:'A frozen machine-world sealed beneath the ice.',boss:'CRYO SINGULARITY',enemies:[{type:'Frost Stalker',role:'runner',color:'#83f4ff',hp:.85,speed:1.38,damage:.8},{type:'Cryo Sentry',role:'shooter',color:'#9daeff',hp:1.05,speed:.88,damage:1},{type:'Glacier Husk',role:'tank',color:'#4e9ec8',hp:2.1,speed:.58,damage:1.5},{type:'Cryo Hunter',role:'hunter',color:'#a5f4ff',hp:.95,speed:1.32,damage:1.05},{type:'Frost Artillery',role:'artillery',color:'#a8caff',hp:1.3,speed:.6,damage:1.3},{type:'Glacier Rammer',role:'rammer',color:'#66c7f2',hp:1.4,speed:.82,damage:1.45},{type:'Archive Warden',role:'warden',color:'#a7ddff',hp:1.6,speed:.56,damage:.9}]},
 {id:2,name:'VERDANT RUIN',symbol:'✿',rooms:20,accent:'#83ffc5',secondary:'#1d614d',desc:'A vast megastructure swallowed by nature.',boss:'VERDANT SINGULARITY',enemies:[{type:'Thornling',role:'chaser',color:'#80e58b',hp:1.15,speed:1.18,damage:1.1},{type:'Spore Mortar',role:'shooter',color:'#d0e878',hp:1.2,speed:.72,damage:1.15},{type:'Rootbound',role:'tank',color:'#4ca66e',hp:2.3,speed:.68,damage:1.35},{type:'Thorn Hunter',role:'hunter',color:'#a3f59c',hp:1.05,speed:1.3,damage:1.15},{type:'Spore Artillery',role:'artillery',color:'#d0e878',hp:1.35,speed:.62,damage:1.35},{type:'Briar Rammer',role:'rammer',color:'#56c985',hp:1.45,speed:.84,damage:1.5},{type:'Root Warden',role:'warden',color:'#9df0b1',hp:1.7,speed:.58,damage:.95}]},
 {id:3,name:'EVENT HORIZON',symbol:'◉',rooms:20,accent:'#c29aff',secondary:'#452568',desc:'Reality fractures here. Hostiles hit harder.',boss:'NULL SINGULARITY',enemies:[{type:'Rift Hound',role:'runner',color:'#d3a0ff',hp:1.25,speed:1.42,damage:1.25},{type:'Null Acolyte',role:'shooter',color:'#ff79c6',hp:1.45,speed:.9,damage:1.3},{type:'Singularity Knight',role:'tank',color:'#8e6ae8',hp:2.6,speed:.72,damage:1.8},{type:'Rift Hunter',role:'hunter',color:'#e1b1ff',hp:1.15,speed:1.42,damage:1.3},{type:'Null Artillery',role:'artillery',color:'#ff9bdd',hp:1.55,speed:.68,damage:1.5},{type:'Event Rammer',role:'rammer',color:'#ad82ff',hp:1.65,speed:.88,damage:1.65},{type:'Null Warden',role:'warden',color:'#e5c6ff',hp:1.9,speed:.62,damage:1.05}]},
 {id:4,name:'PALE TERMINUS',symbol:'◍',rooms:20,accent:'#e2d17c',secondary:'#473f20',
  desc:'The Hollow Sun has swallowed its moons and grown as wide as a planet. Fly through the wreckage and destroy it before it reaches the inhabited belt.',
  boss:'THE HOLLOW SUN',enemies:[
   {type:'Umbra Skiff',role:'runner',color:'#e2ce70',hp:1.15,speed:1.39,damage:1.18},
   {type:'Gilt Watcher',role:'shooter',color:'#fff3a5',hp:1.45,speed:.86,damage:1.25},
   {type:'Bastion Hulk',role:'tank',color:'#b3a15b',hp:2.5,speed:.68,damage:1.72},
   {type:'Eclipse Hound',role:'hunter',color:'#fff1ab',hp:1.2,speed:1.38,damage:1.28},
   {type:'Dust Choir',role:'artillery',color:'#e2d488',hp:1.52,speed:.64,damage:1.43},
   {type:'Corona Lance',role:'rammer',color:'#d0ad43',hp:1.6,speed:.87,damage:1.62},
   {type:'Penumbral Guard',role:'warden',color:'#fff9c0',hp:1.88,speed:.6,damage:1.08}
  ]}
];

export const terminus=worlds[4];

// Extend existing campaigns without losing an earned difficulty unlock.
export function restoreCampaign(save){
 const old=Array.isArray(save.bestRooms)?save.bestRooms:[];
 if(old.length===4&&old.every((best,i)=>Number(best)>=worlds[i].rooms))save.hardModeUnlocked=true;
 save.bestRooms=worlds.map((w,i)=>Math.max(0,Math.min(w.rooms,Number(old[i])||0)));
 const furthest=worlds.reduce((count,w,i)=>save.bestRooms[i]>=w.rooms?i+2:count,1);
 save.unlockedWorlds=Math.min(worlds.length,Math.max(furthest,Math.floor(Number(save.unlockedWorlds)||1)));
 save.lastWorld=Math.max(0,Math.min(save.unlockedWorlds-1,Math.floor(Number(save.lastWorld)||0)));
 return save;
}


export const tutorialWorld={
 id:-1,rooms:drills.length,name:'FLIGHT TRAINING',symbol:'⌖',accent:'#72f6ff',secondary:'#174c78',
 enemies:[{type:'Training Drone',role:'chaser',color:'#ff8297',hp:1,speed:.8,damage:0}]
};
