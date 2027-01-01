// The chosen positions are slots, so rotating never leaves a button off screen.
function applyHudPreferences(){
  const screen=hud.flightStick.parentElement;
  const options=saveData.hud;
  screen.classList.toggle('left-handed',options.leftHanded);
  screen.classList.toggle('simple-hud',options.simple);
  screen.style.setProperty('--stick-scale',options.stick/100);
  screen.style.setProperty('--radar-scale',options.radar/100);
  screen.style.setProperty('--control-opacity',options.opacity/100);
  options.order.forEach((name,i)=>{hud[name+'Hud'].dataset.slot=i;});
}

function showHudSettings(returnState){
  const options=hudPreferences(saveData.hud);
  const touch=touchFlight()||touchPrompts.matches;
  const actions={dash:['speed','Dash'],skill:['fire','Skill'],ultimate:['sun','Ultimate']};
  const slider=(name,label,min,max)=>`<label class="hud-range"><span>${label}</span>
    <output for="hud-${name}"></output><input id="hud-${name}" type="range" min="${min}" max="${max}" step="5" data-range="${name}"></label>`;
  const toggle=(name,label)=>`<button type="button" class="hud-switch" data-toggle="${name}">${label}<span aria-hidden="true"></span></button>`;
  $('modal').className='modal hud-settings';
  const pane=renderDeck(menuHeading('SETTINGS','COMBAT HUD','settings','hudBack','settings'),`
    <div class="hud-editor">
      <div class="hud-sample">
        <div class="hud-view ${touch?'touch-view':'pc-view'}">
          <div class="sample-mission"><b>ASHEN REACH</b><span>Destroy the Singularity</span><small>ROOM 01 / 20</small></div>
          <div class="sample-radar" aria-hidden="true"></div>
          <div class="sample-pilot" aria-hidden="true">${icon('speed','✦')}</div>
          ${touch?'<div class="sample-stick" aria-hidden="true"></div>':'<div class="sample-hp" aria-hidden="true">HP <i></i></div>'}
          <div class="sample-actions">${[0,1,2].map(i=>`<button type="button" data-index="${i}" ${touch?'':'disabled'}></button>`).join('')}</div>
        </div>
        <p role="status" class="hud-hint"></p>
      </div>
      <div class="hud-fields">
        ${toggle('simple','Simplified HUD')}
        <p>Hide extra room details and regular enemy damage numbers. Keep critical hits and incoming damage.</p>
        ${toggle('banter','In-run banter')}
        ${slider('radar','Radar size',80,120)}
        ${slider('opacity','Control opacity',50,100)}
        ${touch?toggle('leftHanded','Left-handed mode')+slider('stick','Joystick size',80,120):''}
        <div class="hud-editor-actions"><button type="button" class="btn" id="hudReset">RESET</button>
        <button type="button" class="btn" id="hudApply">APPLY</button></div>
      </div>
    </div>`);
  const view=pane.querySelector('.hud-view'),hint=pane.querySelector('.hud-hint');
  const buttons=[...pane.querySelectorAll('[data-index]')];
  const sliders=pane.querySelectorAll('[data-range]'),toggles=pane.querySelectorAll('[data-toggle]');
  let selected=-1;
  function updateRanges(){
    for(const input of sliders){
      const name=input.dataset.range;
      input.value=options[name];
      input.previousElementSibling.value=options[name]+'%';
      view.style.setProperty('--sample-'+name,options[name]/100);
    }
  }
  function preview(){
    updateRanges();
    view.classList.toggle('mirror',touch&&options.leftHanded);
    view.classList.toggle('simple',options.simple);
    for(const button of toggles)button.setAttribute('aria-pressed',options[button.dataset.toggle]);
    buttons.forEach((button,i)=>{
      const id=touch?options.order[i]:['dash','skill','ultimate'][i];
      const [art,label]=actions[id];
      button.dataset.action=id;
      button.innerHTML=icon(art,'')+'<b>'+label+'</b>'+(touch?'':'<kbd>'+['SPACE','E','Q'][i]+'</kbd>');
      if(touch)button.setAttribute('aria-pressed',i===selected);
    });
    hint.textContent=!touch?'Use Space, E and Q in combat.':selected<0?'Tap two actions in the preview to swap them.':
      actions[options.order[selected]][1]+' selected. Tap another action to swap.';
  }
  for(const input of sliders)input.oninput=()=>{
    options[input.dataset.range]=input.valueAsNumber;
    updateRanges();
  };
  for(const button of toggles)button.onclick=()=>{
    const name=button.dataset.toggle;
    options[name]=!options[name];
    preview();
  };
  if(touch)buttons.forEach((button,i)=>{
    button.onclick=()=>{
      if(selected<0)selected=i;
      else{
        [options.order[selected],options.order[i]]=[options.order[i],options.order[selected]];
        selected=-1;
      }
      preview();
    };
  });
  $('hudReset').onclick=()=>{
    Object.assign(options,hudPreferences());
    selected=-1;
    preview();
  };
  $('hudBack').onclick=()=>showSettings(returnState);
  $('hudApply').onclick=()=>{
    saveData.hud=hudPreferences(options);
    applyHudPreferences();
    persist();
    sfx('ui');
    showSettings(returnState);
  };
  preview();
}
