const narrative=createNarrativeSystem({
  dialog:$('storyDialog'),motionReduced:()=>reducedMotion.matches,
  getProgress:()=>saveData.storyProgress,
  saveProgress:()=>persist(),
  getPilot:record=>{
    // Legacy replays may only have a checkpoint to identify their pilot.
    const saved=saveData.campaignCheckpoint?.runState;
    const recorded=cores.find(c=>c.id===record?.id);
    const pilot=recorded||core||cores.find(c=>c.id===saved?.coreId);
    if(!pilot)return null;
    const tier=recorded?record.tier:evolutionTier(pilot.id,core?player:saved.player);
    return {...pilot,tier:Math.max(0,Math.min(4,Math.trunc(tier)||0))};
  },
  paintPilot:(canvas,pilot,time)=>paintEvolution(canvas,coreMedia,pilot.id,pilot.tier,time,reducedMotion.matches),
  paintShot:(canvas,scene,pilot,index,elapsed,portrait)=>{
    paintStoryShot(canvas,scene,pilot,index,elapsed,portrait,reducedMotion.matches,{
      fleet:fleetArt,media:coreMedia,sun:sunTexture
    });
  },
  onStart:()=>{
    // Retire the selector or archive immediately so it cannot show through the briefing.
    $('overlay').classList.remove('closing');
    $('overlay').classList.add('hidden');
    $('modal').replaceChildren();
    state='cutscene';
    last=performance.now();
  },
  onEnd:()=>{last=performance.now()},
  onSound:()=>sfx('ui'),
  onType:()=>sfx('text')
});
let roomDialogueShown=new Set();

function world(){return currentWorld===-1?tutorialWorld:(worlds[currentWorld]||worlds[0])}

function allWorldsCleared(){return worlds.every((w,i)=>(Number(saveData.bestRooms?.[i])||0)>=w.rooms)}

function hardModeUnlocked(){return saveData.hardModeUnlocked===true||allWorldsCleared()}

function hardModeActive(){return !survival&&currentWorld>=0&&!!saveData.hardModeByWorld?.[currentWorld]&&hardModeUnlocked()}

function setWorldHardMode(index,enabled){
  if(index<0||index>=worlds.length||!hardModeUnlocked())return;
  saveData.hardModeByWorld=saveData.hardModeByWorld||{};
  saveData.hardModeByWorld[index]=!!enabled;
  persist()
}

function nativeElementForCore(id){
  return elements.find(e=>e.name===({ember:'FIRE',frost:'FROST',nova:'AETHER',remielle:'LUMINE',nature:'NATURE',flash:'LIGHTNING','elemental':'PRISM',vengeance:'BLOOD',corvus:'SHADOW'}[id]||'AETHER'))||elements[2]
}

function randomCargoDock(exclude){
  let pt={x:W/2,y:H/2};
  for(let i=0;i<40;i++){
    pt={x:rand(95,W-95),y:rand(85,H-85)};
    if(!exclude||dist(pt,exclude)>=Math.min(390,Math.min(W,H)*.72))break;
  }
  return pt;
}

function createCargoRoute(delivered=0,total=3){
  const from=randomCargoDock(),to=randomCargoDock(from),swap=Math.random()<.5;
  return{from:swap?to:from,to:swap?from:to,fromLabel:swap?'B':'A',toLabel:swap?'A':'B',picked:false,delivered,total};
}

// Insert only between simulation frames. A kill can trigger a perk draft,
// so wait for that screen to close before starting the aftermath.
function playEncounterInsert(){
  let scene;
  if(survival){
    if(!survival.cinematics?.length)return;
    const contact=survival.cinematics.shift();
    // Older checkpoints can still have a post-kill cutscene queued.
    if(contact.defeated){runBanter.bossDefeated(player);return;}
    scene=survivalEncounter(currentWorld,contact);
  }else if(roomObjective?.recovered){
    const memo=corporateMemos.find(m=>m.id===roomObjective.recovered);
    delete roomObjective.recovered;
    if(!memo)return;
    scene=loreRecovery(memo);
  }else if(roomObjective?.arrival){
    scene=bossArrival(currentWorld,room,roomObjective.arrival);
    delete roomObjective.arrival;
  }else if(roomObjective?.signal?.arrival){
    const entry=signals.find(s=>s.id===roomObjective.signal.id);
    roomObjective.signal.arrival=false;
    scene=signalScene(entry,[entry.ambush]);
  }else return;
  const pausedAt=performance.now();
  movement.clear();
  narrative.play(scene,{force:true,markSeen:false,onComplete:()=>{
    resumeStatusClocks(enemies,blackHole,pausedAt,performance.now());
    state='playing';
    saveRunCheckpoint();
  }});
}
