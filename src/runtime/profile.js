let saveData = loadProfile();
persist();

const DEV_MODE_PASSWORD_SHA256='4a1c5ba9bab4ffbd545fc0e59e31ffa673a1c7dd06e6bccccc432245d922ba14';
let developerMode=false;
const CORE_UNLOCK_REQUIREMENTS={remielle:{worldIndex:2,label:'WORLD 3'},nature:{worldIndex:0,label:'WORLD 1'},elemental:{worldIndex:1,label:'WORLD 2'},vengeance:{worldIndex:2,label:'WORLD 3'},corvus:{worldIndex:3,label:'WORLD 4'},nova:{worldIndex:4,label:'WORLD 5'}};
let currentWorld=Math.max(0,Math.min(worlds.length-1,saveData.lastWorld||0)),settingsReturn='paused',pausedPageNodes=null,pausedOverlayVisible=false,pausedModalClassName='';
