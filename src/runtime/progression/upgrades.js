const coreUpgradeDefs=[
  {id:'atk',name:'ATTACK MATRIX',glyph:'⚔',desc:'+0.5 ATK per rank.',base:40,max:20},
  {id:'crit',name:'CRITICAL LENS',glyph:'✹',desc:'+2% critical chance per rank.',base:55,max:15},
  {id:'rate',name:'ATK SPEED CONTROL',glyph:'ϟ',desc:'+4% attack speed per rank.',base:50,max:20},
  {id:'hull',name:'MAX HP REINFORCEMENT',glyph:'⬡',desc:'+5 Max HP per rank.',base:35,max:20},
  {id:'armor',name:'DEF LATTICE',glyph:'▦',desc:'+2 DEF per rank.',base:45,max:15},
  {id:'speed',name:'PHASE DRIVE',glyph:'➤',desc:'+3% movement speed per rank.',base:45,max:15}
];

function coreUpgradeRank(coreId,id){
  const upgrades=saveData.coreUpgrades||{};
  if(Number.isFinite(Number(upgrades[id])))return Number(upgrades[id]);
  let best=0;
  for(const value of Object.values(upgrades)){if(value&&typeof value==='object')best=Math.max(best,Number(value[id])||0)}
  return best
}

function coreUpgradeCost(def,rank){return Math.floor(def.base*Math.pow(1.34,rank))}

function awardCoreCurrency(){
  if(currentWorld===-1)return;
  const reward=8+(currentWorld+1)*5+Math.max(0,room-1)*3;
  saveData.coreCurrency=(saveData.coreCurrency||0)+reward;
  persist();
}

function coreUnlockRequirement(id){return CORE_UNLOCK_REQUIREMENTS[id]||null;}

function isCoreUnlocked(id){
  if(developerMode)return true;
  const req=coreUnlockRequirement(id);
  if(!req)return true;
  const requiredWorld=worlds[req.worldIndex];
  return !!requiredWorld&&(saveData.bestRooms?.[req.worldIndex]||0)>=requiredWorld.rooms;
}

function coreUnlockMessage(id){
  const req=coreUnlockRequirement(id);
  return req?`Clear Sector ${req.worldIndex+1} to unlock.`:'CORE LOCKED';
}
