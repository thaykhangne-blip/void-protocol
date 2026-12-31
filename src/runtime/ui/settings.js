function showSettings(returnState='paused'){
  settingsReturn=returnState;
  state='settings';
  $('overlay').classList.remove('hidden','closing');
  const settingsModal=$('modal');
  settingsModal.className='modal settings-modal';
  const {musicEnabled,sfxEnabled,musicVolume,sfxVolume}=saveData;
  renderDeck(menuHeading('VOID PROTOCOL','SETTINGS','settings','settingsBack',returnState==='paused'?'pause menu':'main menu'),`
 <div class="settings-grid"><section><h3>DISPLAY &amp; AUDIO</h3>
 <div class="setting-row ui-scale-row"><div style="flex:1;min-width:0"><b>UI SIZE</b><input id="uiScale" aria-label="UI size" type="range" min="80" max="150" step="10" value="${Math.round(saveData.uiScale*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="uiScaleValue">${Math.round(saveData.uiScale*100)}%</b></div>
 <div class="setting-row"><div><b>SIGNATURE VOID WEAPON</b><br><span>Show the matching weapon in flight. Stats stay the same.</span></div><button class="btn" id="shardToggle" aria-label="Show orbiting signature Void Weapon" aria-pressed="${saveData.showSignatureOrbit===true}">${saveData.showSignatureOrbit===true?'ON':'OFF'}</button></div>
 <div class="setting-row"><div><b>BACKGROUND MUSIC</b></div><button class="btn" id="musicToggle" aria-label="Background music" aria-pressed="${musicEnabled}">${musicEnabled?'ON':'OFF'}</button></div>
 <div class="setting-row"><div style="flex:1"><b>MUSIC VOLUME</b><input id="musicVolume" aria-label="Music volume" type="range" min="0" max="100" value="${Math.round(musicVolume*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="musicVolumeValue">${Math.round(musicVolume*100)}%</b></div>
 <div class="setting-row"><div><b>SOUND EFFECTS</b></div><button class="btn" id="sfxToggle" aria-label="Sound effects" aria-pressed="${sfxEnabled}">${sfxEnabled?'ON':'OFF'}</button></div>
 <div class="setting-row"><div style="flex:1"><b>SFX VOLUME</b><input id="sfxVolume" aria-label="Sound effects volume" type="range" min="0" max="100" value="${Math.round(sfxVolume*100)}" style="display:block;width:100%;margin-top:9px;accent-color:var(--cyan)"></div><b id="sfxVolumeValue">${Math.round(sfxVolume*100)}%</b></div>
 </section><section><h3>CONTROLS</h3>
 <div class="setting-row attack-setting">
  <b id="attackModeLabel">BASIC ATTACK</b>
  <div class="attack-modes" role="group" aria-labelledby="attackModeLabel" aria-describedby="attackModeHint">
   <button type="button" class="btn" id="attackAuto" aria-pressed="${saveData.attackMode!=='lmb'}">AUTO</button>
   <button type="button" class="btn" id="attackLmb" aria-pressed="${saveData.attackMode==='lmb'}">MANUAL</button>
  </div>
  <span id="attackModeHint" aria-live="polite"></span>
 </div>
 <div class="setting-row"><div><b>COMBAT HUD</b><br><span>Layout and visibility</span></div><button class="btn" id="hudOpen">EDIT</button></div>
 <div class="setting-row"><div><b>FLIGHT MANUAL</b><br><span>Controls and radar</span></div><button class="btn" id="manualOpen">OPEN</button></div>
 <h3>ADVANCED</h3>
 <div class="setting-row"><div><b>DEVELOPER MODE</b><br><span>${developerMode?'All cores and companions unlocked until reload.':'Password required. Resets on reload.'}</span></div><button class="btn" id="developerModeToggle">${developerMode?'ON · DISABLE':'OFF · ENABLE'}</button></div>
 ${developerMode?'<div class="setting-row"><div><b>VOID WEAPON TEST LOADOUT</b><br><span>Permanently unlock all weapons at rank 1.</span></div><button class="btn" id="grantDeveloperVoidWeapons">GRANT ALL · R1</button></div>':''}
 <div class="setting-row" id="developerPasswordPanel" style="display:none;flex-direction:column;align-items:stretch;gap:8px">
  <label for="developerPassword" style="font-size:11px;color:var(--muted)">DEVELOPER PASSWORD</label>
  <input id="developerPassword" type="password" autocomplete="off" spellcheck="false" placeholder="Enter password" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #3d5c7c;border-radius:4px;background:#080e1b;color:var(--text);font:inherit">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><button class="btn" id="developerPasswordSubmit">UNLOCK DEVELOPER MODE</button><small id="developerPasswordError" role="status" style="color:#ff9b9b"></small></div>
 </div>
 </section></div>`);
  function updateAttackMode(){
    const manual=saveData.attackMode==='lmb';
    $('attackAuto').setAttribute('aria-pressed',String(!manual));
    $('attackLmb').setAttribute('aria-pressed',String(manual));
    $('attackModeHint').textContent=manual?'Left-click or tap to aim and fire. Hold to keep shooting.':'Your core fires at enemies in range.';
  }
  for(const [button,mode] of [['attackAuto','auto'],['attackLmb','lmb']]){
    $(button).onclick=()=>{
      if(saveData.attackMode===mode)return;
      movement.clear();
      saveData.attackMode=mode;
      updateAttackMode();
      persist();
      sfx('ui');
    };
  }
  updateAttackMode();
  const shardToggle=$('shardToggle');
  shardToggle.onclick=()=>{
    const visible=saveData.showSignatureOrbit!==true;
    saveData.showSignatureOrbit=visible;
    shardToggle.setAttribute('aria-pressed',String(visible));
    shardToggle.textContent=visible?'ON':'OFF';
    persist();
    sfx('ui');
  };
  function saveAudio(){
    persist();
    audio.activate();
    audio.update();
  }
  for(const channel of ['music','sfx']){
    const toggle=$(channel+'Toggle'), enabled=channel+'Enabled', volume=channel+'Volume';
    toggle.onclick=()=>{
      saveData[enabled]=!saveData[enabled];
      toggle.setAttribute('aria-pressed',String(saveData[enabled]));
      toggle.textContent=saveData[enabled]?'ON':'OFF';
      saveAudio();
      if(channel==='sfx'&&saveData[enabled])sfx('ui');
    };
    $(volume).oninput=e=>{
      saveData[volume]=e.target.valueAsNumber/100;
      $(volume+'Value').textContent=e.target.value+'%';
      saveAudio();
    };
  }
  $('sfxVolume').onchange=()=>sfx('ui');
  $('uiScale').oninput=e=>{
    const scale=applyUiScale(Number(e.target.value)/100);
    saveData.uiScale=scale;
    persist();
    $('uiScaleValue').textContent=Math.round(scale*100)+'%';
  };
  $('hudOpen').onclick=()=>showHudSettings(returnState);
  $('manualOpen').onclick=()=>showFlightManual(returnState);
  $('developerModeToggle').onclick=()=>{
    if(developerMode){developerMode=false;showSettings(returnState);return;}
    const panel=$('developerPasswordPanel');
    if(panel)panel.style.display='flex';
    const input=$('developerPassword');
    const error=$('developerPasswordError');
    if(error)error.textContent='';
    if(input){input.value='';input.focus();}
  };
  const grantDeveloperVoidWeapons=$('grantDeveloperVoidWeapons');
  if(grantDeveloperVoidWeapons)grantDeveloperVoidWeapons.onclick=()=>{
    for(const weapon of voidWeapons){
      saveData.voidWeaponInventory[weapon.id]=Math.max(1,Number(saveData.voidWeaponInventory[weapon.id])||0);
      saveData.voidWeaponRefinements[weapon.id]=1;
    }
    saveData=normalizeVoidWeaponSave(saveData);
    persist();
    sfx('ui');
    notify('ALL VOID WEAPONS UNLOCKED · RANK 1');
    showSettings(returnState);
  };
  const submitDeveloperPassword=async()=>{
    const input=$('developerPassword'),error=$('developerPasswordError');
    if(!input||!error)return;
    if(!window.crypto?.subtle){error.textContent='This browser can’t verify the password.';return;}
    try{
      const bytes=new TextEncoder().encode(input.value);
      const digest=await window.crypto.subtle.digest('SHA-256',bytes);
      const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
      if(hash===DEV_MODE_PASSWORD_SHA256){
        developerMode=true;
        saveData=normalizeCompanionSave(saveData);
        saveData.companionSystemUnlocked=true;
        for(const companion of companions){
          if(!(saveData.companionInventory[companion.id]>0)){saveData=grantCompanion(saveData,companion.id,1).saveData;}
        }
        persist();
        showSettings(returnState);
        notify('ALL CORES AND COMPANIONS UNLOCKED · DEV MODE');
      }else{input.value='';error.textContent='Incorrect password.';input.focus();}
    }catch(err){error.textContent='Could not verify password in this browser.';}
  };
  $('developerPasswordSubmit').onclick=submitDeveloperPassword;
  $('developerPassword').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitDeveloperPassword();}});
  $('settingsBack').onclick=()=>{
    if(returnState==='paused'){state='paused';showPauseMenu()}else if(returnState==='start'){showMainMenu()}else{state='playing';hideModal()}
  };
}
