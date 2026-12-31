import {runtimeSource} from './runtimeSource.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { readPatchNotes } from '../scripts/patchNotes.js';

const source = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const notes = readPatchNotes(source('CHANGELOG.md'));
const {version} = JSON.parse(source('package.json'));
const menus = runtimeSource('menus');
const input = runtimeSource('input');
const runtime = runtimeSource('runtime');
const code = [
 menus.slice(menus.indexOf('function menuHeading'),menus.indexOf('function showModal')),
 menus.slice(menus.indexOf('const menuIcons'),menus.indexOf('function showUnifiedCodex')),
 input.slice(input.indexOf('function handleGameKey'),input.indexOf('function setupInputHandlers')),
 runtime.slice(runtime.indexOf('function persist'),runtime.indexOf('function applyUiScale'))
].join('\n');

function page(saveData={},entries=notes){
 const noop=()=>{},nodes={},writes=[];
 let focused;
 function $(id){
  return nodes[id]??={
   classList:{remove:noop,contains:()=>false},matches:()=>false,
   focus(){focused=id;},click(){this.onclick();}
  };
 }
 const modal=$('modal');
 // Simulate the reusable modal's two direct children when its markup changes.
 Object.defineProperty(modal,'innerHTML',{
  set(markup){
   this.html=markup;
   this.heading={textContent:markup.match(/<h2[^>]*>(.*?)<\/h2>/s)?.[1]};
   this.lastElementChild=markup.includes('class="deck-scroll"')?{scrollTop:0,scrollHeight:900,clientHeight:350}:null;
  },
  get(){return this.html;}
 });
 modal.querySelector=selector=>selector===':scope > .deck-scroll'?modal.lastElementChild:modal.heading;
 const env={$,saveData,developerMode:false,worlds:[1,2,3,4],GAME_VERSION:version,PATCH_NOTES:entries,
  SAVE_KEY:'test',coreMedia:{},icon:()=>'',clearToast:noop,syncScreenGraphics:noop,showWorldSelect:noop,showCredits:noop,
  startTraining:noop,clockText:String,survivalData:{checkpoint:{time:13}},
  hud:{combatStatsPanel:{hidden:true}},localStorage:{setItem:(_,s)=>writes.push(JSON.parse(s))},
  document:{querySelector:selector=>selector.includes('#patchNotesBack')?nodes.patchNotesBack:null}};
 runInNewContext(code,env);
 env.showMainMenu();
 return {...env,writes,modal:$('modal'),state:()=>env.state,focused:()=>focused};
}

test('the shipped history matches the changelog, current beta and newest-first order',()=>{
 assert.ok(notes.length>=2&&notes.length<=10);
 assert.equal(notes[0].version,version);
 assert.equal(new Set(notes.map(n=>[n.version,n.date,n.title].join('|'))).size,notes.length);
 for(let i=1;i<notes.length;i++)assert.ok(notes[i].date<=notes[i-1].date);
 const bundle=source('src/game.js');
 assert.ok(bundle.includes('const PATCH_NOTES = '+JSON.stringify(notes,null,2)+';'));
});

test('the changelog reader handles same-day updates, Windows newlines and old archive headings',()=>{
 const entries=Array.from({length:12},(_,i)=>'## v1.2.3 — 2026-10-03 — Update '+i+'\r\n\r\n- One\r\n- Two\r\n');
 assert.equal(readPatchNotes(entries.join('\r\n')).length,10);
 const result=readPatchNotes(entries[0]+'\r\n## Old archive\r\n- Old note');
 assert.deepEqual(result,[{version:'1.2.3',date:'2026-10-03',title:'Update 0',changes:['One','Two']}]);
 assert.throws(()=>readPatchNotes(entries[0].replace('10-03','02-31')),/date/);
 assert.throws(()=>readPatchNotes(entries[0].replace('- One','One')),/bullet/);
 assert.throws(()=>readPatchNotes('## Old archive'),/No dated/);
});

test('the menu opens the newest entry, preserves both checkpoints and returns focus on Esc',()=>{
 const campaignCheckpoint={world:2,room:8,runState:{coreId:'ember'}};
 const a=page({campaignCheckpoint,totalRuns:4,unlockedWorlds:3});
 assert.match(a.modal.innerHTML,/id="resumeCampaign"/);
 assert.match(a.modal.innerHTML,/id="openPatchNotes" data-unread/);
 assert.equal(a.writes.length,0);
 a.$('openPatchNotes').click();
 assert.equal(a.state(),'patchNotes');
 assert.equal(a.focused(),'patchNotesBack');
 assert.equal(a.modal.scrollTop,0);
 const html=a.modal.innerHTML;
 assert.equal(html.match(/<details /g).length,notes.length);
 assert.equal(html.match(/<details class="patch-entry" open>/g).length,1);
 assert.ok(html.includes(notes[0].title));
 assert.equal(html.match(/<summary tabindex="0">/g).length,notes.length);
 assert.equal(a.writes.length,1);
 assert.deepEqual(a.writes[0].campaignCheckpoint,campaignCheckpoint);
 assert.deepEqual(a.survivalData.checkpoint,{time:13});
 let prevented=false;
 a.handleGameKey({code:'Escape',preventDefault(){prevented=true;}});
 assert.ok(prevented);
 assert.equal(a.state(),'start');
 assert.equal(a.focused(),'openPatchNotes');
 assert.doesNotMatch(a.modal.innerHTML,/data-unread/);
 assert.match(a.modal.innerHTML,/RESUME RUN/);
});

test('read status survives reloading and a new entry on the same version restores the indicator',()=>{
 const a=page();
 assert.doesNotMatch(a.modal.innerHTML,/id="resumeCampaign"/);
 a.$('openPatchNotes').click();
 a.$('patchNotesBack').click();
 assert.equal(a.focused(),'openPatchNotes');
 const b=page(a.writes[0]);
 assert.doesNotMatch(b.modal.innerHTML,/data-unread/);
 b.$('openPatchNotes').click();
 assert.equal(b.writes.length,0);
 const next={...notes[0],title:'Balance & fixes',changes:['HP < 5','<img src=x>']};
 const c=page(a.writes[0],[next,...notes]);
 assert.match(c.modal.innerHTML,/data-unread/);
 c.$('openPatchNotes').click();
 assert.match(c.modal.innerHTML,/Balance &amp; fixes/);
 assert.match(c.modal.innerHTML,/HP &lt; 5/);
 assert.doesNotMatch(c.modal.innerHTML,/<img src=x>/);
});

test('the heading and scrollport are siblings, and same-page updates retain the scroll position',()=>{
 const a=page();
 a.$('openPatchNotes').click();
 assert.match(a.modal.innerHTML,/<\/div>\s*<div class="deck-scroll" tabindex="0" role="region" aria-labelledby="menuHeading"><div class="patch-history">/);
 const title=a.menuHeading('LOADOUT','VOID WEAPONS','attack');
 const first=a.renderDeck(title,'<button>Equip</button>');
 assert.equal(first.scrollTop,0);
 first.scrollTop=250;
 assert.equal(a.renderDeck(title,'<button>Unequip</button>').scrollTop,250);
 assert.equal(a.renderDeck(a.menuHeading('SETTINGS','MANUAL','clock'),'Manual').scrollTop,0);
});

test('Page keys and wheel gestures over the fixed row scroll the list without double-scrolling its children',()=>{
 const a=page();
 a.$('openPatchNotes').click();
 const pane=a.modal.lastElementChild;
 const back={closest:selector=>selector==='.deck-heading'};
 const child={closest:()=>null};
 let handled=0;
 const key=(code,target)=>a.handleGameKey({code,target,preventDefault:()=>handled++});
 key('PageDown',back);
 assert.equal(pane.scrollTop,318);
 key('ArrowUp',a.modal);
 assert.equal(pane.scrollTop,278);
 key('PageDown',child);
 assert.equal(handled,2);
 a.scrollFromHeading({target:back,deltaY:2,deltaMode:1});
 assert.equal(pane.scrollTop,310);
 a.scrollFromHeading({target:child,deltaY:20,deltaMode:0});
 a.scrollFromHeading({target:back,deltaY:20,ctrlKey:true});
 assert.equal(pane.scrollTop,310);
 assert.equal(a.modal.scrollTop,0);
});
