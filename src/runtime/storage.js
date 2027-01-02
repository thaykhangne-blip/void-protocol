function persist(){
 return developerMode||writeProfile(saveData);
}

function writeProfile(profile){
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile));return true;}
 catch{return false;}
}

// Dev inventories already contain every item. Roll once against the real
// collection so NEW, duplicate conversions and pity match what gets saved.
function buyDeveloperDeliveries(count){
 if(!developerMode)return null;
 let profile;
 try{profile=JSON.parse(localStorage.getItem(SAVE_KEY));}
 catch{return null;}
 if(!Number.isFinite(profile?.coreCurrency))return null;
 profile.deliveryCourse=saveData.deliveryCourse;
 const purchase=buyDeliveries(profile,count,true);
 if(!purchase||!writeProfile(purchase.saveData))return null;

 // Mirror the result without exporting dev unlocks or replacing the loadout.
 const saved=purchase.saveData;
 saveData.coreCurrency+=saved.coreCurrency-profile.coreCurrency;
 saveData.voidWeaponPity=saved.voidWeaponPity;
 saveData.voidWeaponNextLegendarySignature=saved.voidWeaponNextLegendarySignature;
 saveData.deliveryCourse=saved.deliveryCourse;
 saveData.coreShards=saved.coreShards;
 saveData.shardTarget=saved.shardTarget;
 return purchase.rewards;
}
