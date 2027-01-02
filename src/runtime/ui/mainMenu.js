const menuIcons={
  play:'M3 1h2v1h2v2h3v2h3v1h2v2h-2v1h-3v2H7v2H5v1H3z',
  shop:'M3 1h10v2h1v2h1v4h-1v6H2V9H1V5h1V3h1zM4 9v4h3V9zm5 0v4h3V9zM3 4v3h2V4zm4 0v3h2V4zm4 0v3h2V4z',
  codex:'M1 2h5v1h4V2h5v12h-5v1H6v-1H1zm2 2v8h3v1h1V5H6V4zm10 0h-3v1H9v8h1v-1h3z',
  settings:'M6 0h4v2h2V1h2v2h1v2h-1v1h2v4h-2v1h1v2h-1v2h-2v-1h-2v2H6v-2H4v1H2v-2H1v-2h1v-1H0V6h2V5H1V3h1V1h2v1h2zm0 5v1H5v4h1v1h4v-1h1V6h-1V5z',
  credits:'M7 0h2v4h2v1h1v2h4v2h-4v2h-1v1H9v4H7v-4H5v-1H4V9H0V7h4V5h1V4h2z',
  arrow:'M6 2h2v2h2v2h2v4h-2v2H8v2H6v-2h1v-2h2V6H7V4H6z'
};
function menuIcon(name){
  if(coreMedia.icons&&name!=='arrow')return icon(name==='play'?'launch':name);
  return `<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor"><path fill-rule="evenodd" d="${menuIcons[name]}"/></svg>`;
}

// Hand-lettered on a 96-unit grid. Scale the mark as one image so the
// stepped shadows and highlights stay registered on narrow menus.
const titleMark=`<svg aria-hidden="true" viewBox="0 0 104 41" shape-rendering="crispEdges">
 <defs>
  <linearGradient id="ice" x2="0" y2="1">
   <stop offset=".5" stop-color="#fffef4"/><stop offset=".5" stop-color="#c1ecff"/>
   <stop offset=".82" stop-color="#9ad8ff"/><stop offset=".82" stop-color="#6297ff"/>
  </linearGradient>
  <linearGradient id="fire" x2="0" y2="1">
   <stop offset=".36" stop-color="#fffbaa"/><stop offset=".36" stop-color="#ffcf56"/>
   <stop offset=".72" stop-color="#ffac4c"/><stop offset=".72" stop-color="#ff6950"/>
  </linearGradient>
  <g id="voidFace" fill-rule="evenodd">
   <path d="M4 1h7v11h2v4h3v-4h2V1h7v12h-2v4h-3v3h-3v2h-6v-2H8v-3H6v-4H4z"/>
   <path d="M32 1h15v2h3v3h2v11h-2v3h-3v2H32v-2h-3v-3h-2V6h2V3h3z M36 6v2h-2v7h2v2h7v-2h2V8h-2V6z"/>
   <path d="M55 1h14v5h-3v11h3v5H55v-5h3V6h-3z"/>
   <path d="M72 1h17v2h4v3h2v11h-2v3h-4v2H72z M79 6v11h7v-2h2V8h-2V6z"/>
  </g>
  <path id="wordO" fill-rule="evenodd" d="M2 0h7v2h2v7H9v2H2V9H0V2h2zm1 3v5h5V3z"/>
  <g id="protocolFace" fill-rule="evenodd" transform="translate(0 26)">
   <path d="M0 0h9v2h2v4H9v2H3v3H0zm3 3v2h5V3z M13 0h9v2h2v4h-2v2h1v1h1v2h-4V9h-2V7h-2v4h-3zm3 3v2h5V3z"/>
   <use href="#wordO" x="26"/><path d="M39 0h11v3h-4v8h-4V3h-3z"/>
   <use href="#wordO" x="52"/><path d="M67 0h9v3h-8v5h8v3h-9V9h-2V2h2z"/>
   <use href="#wordO" x="78"/><path d="M91 0h3v8h7v3H91z"/>
  </g>
 </defs>
 <g transform="translate(3 0) skewX(-5)">
  <use href="#voidFace" y="2" stroke="#251950" stroke-width="2" fill="#663ebf"/>
  <use href="#voidFace" y="1" fill="#575abb"/>
  <use href="#voidFace" fill="url(#ice)"/>
  <path fill="#3865df" d="M24 16h6v-1h5v-1h5v-2h6v-2h5V9h5v2h-4v2h-6v2h-6v1h-6v1H24z"/>
  <path fill="#6affff" d="M22 15h7v-1h6v-1h5v-2h6V9h5V8h5v1h-4v2h-5v1h-5v2h-6v1h-6v1h-8z"/>
  <path fill="#fff" d="M50 4h1v3h3v1h-3v3h-1V8h-3V7h3z"/>
  <use href="#protocolFace" y="2" fill="#8f2a69" stroke="#361649" stroke-width="1"/>
  <use href="#protocolFace" y="1" fill="#cb3e54"/>
  <use href="#protocolFace" fill="url(#fire)"/>
 </g>
</svg>`;

function resumeCampaign(){
  const checkpoint=saveData.campaignCheckpoint;
  if(!checkpoint)return showWorldSelect();
  currentWorld=Math.max(0,Math.min(worlds.length-1,Number(checkpoint.world)||0));
  saveData.lastWorld=currentWorld;
  persist();
  const saved=checkpoint.runState;
  loadSectorGraphics(currentWorld,world().name,()=>{run++;start(true);},saved?.coreId,evolutionTier(saved?.coreId,saved?.player));
}

function latestPatchId(){
  const {version,date,title}=PATCH_NOTES[0];
  return [version,date,title].join('|');
}

function showMainMenu(){
  clearToast();
  hoveredWorldPreview=null;
  state='start';
  syncScreenGraphics();
  $('phase').textContent='CAMPAIGN MENU';
  $('overlay').classList.remove('hidden','closing');
  const modal=$('modal'), checkpoint=saveData.campaignCheckpoint;
  const unread=saveData.lastPatchRead!==latestPatchId();
  const savedId=checkpoint?.runState?.coreId;
  const resumeIcon=coreMedia.art?.has(savedId)
    ?`<i aria-hidden="true" class="roster-still" style="background-image:url('${codexDemoUrl(savedId+'-forms','webp')}')"></i>`
    :menuIcon('play');
  modal.className='modal main-menu-modal';
  modal.innerHTML=`
  <div class="launch-menu">
   <div class="launch-kicker">${developerMode?'DEV MODE':'A COSMIC ROGUELIKE'}</div>
   <h2 aria-label="Void Protocol">${titleMark}</h2>
   <div class="launch-progress">
    <span><b>${saveData.unlockedWorlds} / ${worlds.length}</b> SECTORS</span>
    <i class="launch-sectors" aria-hidden="true">${worlds.map((_,i)=>'<i class="'+(i<saveData.unlockedWorlds?'open':'')+'"></i>').join('')}</i>
    <span><b>${saveData.totalRuns}</b> ${saveData.totalRuns===1?'RUN':'RUNS'}</span>
   </div>
   <nav class="launch-actions" aria-label="Main menu">
    ${checkpoint?`<button class="launch-primary" id="resumeCampaign">${resumeIcon}<span>RESUME RUN<small>SECTOR ${Number(checkpoint.world)+1} · ROOM ${Number(checkpoint.room)}</small></span>${menuIcon('arrow')}</button>`:''}
    <button class="${checkpoint?'launch-new':'launch-primary'}" id="startCampaign">${menuIcon('play')}${checkpoint?'CAMPAIGN MAP':'START CAMPAIGN'}${menuIcon('arrow')}</button>
    <button id="startSurvival" class="launch-endless">${icon('skull','☠')}<span>SURVIVAL</span><small>${survivalData.checkpoint?'RESUME · '+clockText(survivalData.checkpoint.time):'ENDLESS'}</small>${menuIcon('arrow')}</button>
    <button id="startTraining" title="Basic Training and Core Training">${icon("target","⌖")}TRAINING</button>
    <button id="openCoreUpgrade">${menuIcon('shop')}VOID SHOP</button>
    <button id="openUnifiedCodex">${menuIcon('codex')}CODEX</button>
    <button type="button" id="openPatchNotes"${unread?' data-unread aria-label="Patch notes, new updates"':''}>${icon('clock','◷')}PATCH NOTES</button>
    <button id="openSettings">${menuIcon('settings')}SETTINGS</button>
    <button id="openCredits">${menuIcon('credits')}CREDITS</button>
   </nav>
   <div class="launch-footer"><span>Progress saves in this browser</span><span>BETA v${GAME_VERSION}</span></div>
  </div>`;
  $('overlay').scrollTop=0;
  $('startCampaign').onclick=showWorldSelect;
  $('startSurvival').onclick=()=>showSurvivalMenu();
  $('startTraining').onclick=startTraining;
  if(checkpoint)$('resumeCampaign').onclick=resumeCampaign;
  $('openCoreUpgrade').onclick=()=>showCoreUpgradeSystem(showMainMenu);
  const codex=$('openUnifiedCodex');
  codex.onclick=()=>showUnifiedCodex();
  $('openPatchNotes').onclick=showPatchNotes;
  $('openCredits').onclick=showCredits;
  $('openSettings').onclick=()=>showSettings('start');
}
