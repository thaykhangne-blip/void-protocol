let developerMode=false;
let saveData = loadProfile();
persist();

const DEV_MODE_PASSWORD_SHA256='4a1c5ba9bab4ffbd545fc0e59e31ffa673a1c7dd06e6bccccc432245d922ba14';
const CORE_UNLOCK_REQUIREMENTS={remielle:{worldIndex:2,label:'WORLD 3'},nature:{worldIndex:0,label:'WORLD 1'},elemental:{worldIndex:1,label:'WORLD 2'},vengeance:{worldIndex:2,label:'WORLD 3'},corvus:{worldIndex:3,label:'WORLD 4'},nova:{worldIndex:4,label:'WORLD 5'}};
let currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0)),settingsReturn='paused',pausedPageNodes=null,pausedOverlayVisible=false,pausedModalClassName='';

// The regular saves remain the source of truth on disk. Keep both copies
// in memory so a dev run can still pause, resume and use the normal menus.
function enableDeveloperMode(){
  if(developerMode)return;
  const profile=normalizeVoidWeaponSave(structuredClone(saveData));
  profile.unlockedWorlds=worlds.length;
  profile.hardModeUnlocked=true;
  profile.companionSystemUnlocked=true;
  for(const {id} of companions)profile.companionInventory[id]=MAX_COMPANION_COPIES;
  for(const {id} of voidWeapons){
    const rank=profile.voidWeaponRefinements[id]||1;
    profile.voidWeaponRefinements[id]=rank;
    profile.voidWeaponInventory[id]=Math.max(profile.voidWeaponInventory[id]||0,1+MAX_VOID_WEAPON_REFINEMENT-rank);
  }
  profile.storyProgress.seenScenes=allStoryScenes.map(scene=>scene.id);
  profile.storyProgress.recoveredFiles=corporateMemos.map(memo=>memo.id);
  survivalData=structuredClone(survivalData);
  saveData=profile;
  developerMode=true;
}
