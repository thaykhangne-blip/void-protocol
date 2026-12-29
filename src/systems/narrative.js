/* Reusable cinematic and arcade-style dialogue player for campaign story scenes. */
export function createNarrativeSystem({dialog,getProgress,saveProgress,getCoreId=()=>null,getCoreAvatar=()=>null,onStart=()=>{},onEnd=()=>{},onSound=()=>{},onType=()=>{}}){
 let session=null,typingTimer=null;
 function progress(){const value=getProgress?.()||{};if(!Array.isArray(value.seenScenes))value.seenScenes=[];if(!Array.isArray(value.recoveredFiles))value.recoveredFiles=[];return value;}
 function hasSeen(id){return progress().seenScenes.includes(id);}
 function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;}
 function stopTyping(){if(typingTimer!==null){clearInterval(typingTimer);typingTimer=null;}}
 function display(frame,nextButton){
  dialog.setAttribute('aria-label',session.scene.title||'Transmission');
  dialog.replaceChildren(frame);
  if(!dialog.open)dialog.showModal();
  nextButton.focus({preventScroll:true});
 }
 function closeLayer(){dialog.close();dialog.replaceChildren();}
 dialog.addEventListener('cancel',event=>{event.preventDefault();skip();});
 function finish(){if(!session)return;stopTyping();const ended=session;session=null;document.removeEventListener('keydown',handleKey,true);if(ended.markSeen){const p=progress();if(!p.seenScenes.includes(ended.scene.id)){p.seenScenes.push(ended.scene.id);saveProgress?.();}}closeLayer();onEnd?.(ended.scene);ended.onComplete?.();}
 function completeTyping(){
  if(!session||session.presentation!=='field'||!session.typing)return;
  stopTyping();
  session.typing=false;
  session.charIndex=session.currentLine.text.length;
  session.lineNode.textContent=session.currentLine.text;
  session.lineNode.classList.remove('is-typing');
  session.lineNode.removeAttribute('aria-busy');
  session.hintNode.textContent='ENTER / SPACE';
  session.nextButton.firstElementChild.textContent=session.nextButton.dataset.next;
 }
 function startTyping(){
  stopTyping();if(!session||session.presentation!=='field')return;
  session.typing=true;session.charIndex=0;session.lineNode.textContent='';session.lineNode.classList.add('is-typing');session.hintNode.textContent='ENTER / SPACE';
  typingTimer=setInterval(()=>{
   if(!session||session.presentation!=='field'){stopTyping();return;}
   const current=session.currentLine;
   if(session.charIndex>=current.text.length){completeTyping();return;}
   const char=current.text[session.charIndex++];session.lineNode.textContent=current.text.slice(0,session.charIndex);
   if(!/\s/.test(char))onType?.(char,session.charIndex);
   if(session.charIndex>=current.text.length)completeTyping();
  },24);
 }
 function advance(){if(!session)return;if(session.presentation==='field'&&session.typing){completeTyping();return;}onSound?.();if(session.index<session.scene.lines.length-1){session.index++;render();}else finish();}
 function skip(){if(!session)return;onSound?.();finish();}
 function handleKey(event){
  if(!session)return;
  const escape=event.key==='Escape';
  if(!escape&&event.key!=='Enter'&&event.code!=='Space')return;
  if(!escape&&event.target.closest?.('.narrative-skip'))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if(escape)skip();else advance();
 }
 function renderField(){
  const {scene,index}=session,line=scene.lines[index];session.currentLine=line;
  const frame=el('section','dialogue-field-frame story-frame-entering');frame.style.setProperty('--story-accent',scene.accent||'#72f6ff');
  const copy=el('div','dialogue-field-copy');
  frame.append(copy);
  const isCampaignScene=scene.room===undefined||scene.room===null;
  const brand=isCampaignScene?(String(scene.id||'').endsWith('-intro')?'V CORP // CAMPAIGN BRIEFING':'V CORP // MISSION DEBRIEF'):'V CORP // FIELD COMMS';
  const counter=isCampaignScene?'WORLD '+String((scene.worldIndex??0)+1).padStart(2,'0')+' · '+String(index+1).padStart(2,'0')+'/'+String(scene.lines.length).padStart(2,'0'):'ROOM '+String(scene.room).padStart(2,'0')+' · '+String(index+1).padStart(2,'0')+'/'+String(scene.lines.length).padStart(2,'0');
  const header=el('div','dialogue-field-header');header.append(el('span','dialogue-field-brand',brand),el('span','dialogue-field-room',counter));copy.append(header);
  if(isCampaignScene){const sceneHeading=el('div','dialogue-field-scene-heading');sceneHeading.append(el('div','dialogue-field-scene-kicker',scene.chapter||'MISSION TRANSMISSION'),el('div','dialogue-field-scene-title',(scene.symbol?scene.symbol+'  ':'')+(scene.title||'BRIEFING')),el('p','dialogue-field-scene-subtitle',scene.subtitle||''));copy.append(sceneHeading);}
  const speakerRow=el('div','dialogue-field-speaker-row');speakerRow.append(el('div','dialogue-field-speaker',line.speaker),el('div','dialogue-field-role',line.role||'INCOMING TRANSMISSION'));copy.append(speakerRow);
  // Reserve the complete line's height before the first typewriter tick.
  const text=el('p','dialogue-field-line story-line-entering');
  text.dataset.line=line.text;
  const typed=el('span');
  typed.setAttribute('aria-live','polite');
  typed.setAttribute('aria-atomic','true');
  typed.setAttribute('aria-busy','true');
  text.append(typed);
  const isPlayerLine=/EXPLORER/i.test(line.speaker||'')||/INTERNAL THOUGHT/i.test(line.role||'');
  if(isPlayerLine){
   const availableCores=['ember','frost','nova','remielle','elemental','flash','nature','vengeance'];
   const requestedCore=getCoreId?.();
   const coreId=availableCores.includes(requestedCore)?requestedCore:'ember';
   const coreNames={ember:'Ember Core',frost:'Frost Core',nova:'Aether Core',remielle:'Auralis Core',elemental:'Elemental Core',flash:'Flash Core',nature:'Nature Core',vengeance:'Vengeance Core'};
   const avatar=el('div','dialogue-field-core-avatar');avatar.setAttribute('role','img');avatar.setAttribute('aria-label',coreNames[coreId]+' avatar');avatar.title=coreNames[coreId];
   const strip=getCoreAvatar(coreId);
   if(strip){
    const portrait=el('canvas');
    portrait.width=portrait.height=52;
    portrait.getContext('2d').drawImage(strip,0,0,strip.height,strip.height,0,0,52,52);
    avatar.append(portrait);
   }else{
    const orb=el('div','orb-render '+coreId);orb.append(el('i','orb-aura'),el('i','orb-wing wing-left'),el('i','orb-wing wing-right'),el('i','orb-core'),el('i','orb-orbit orbit-one'),el('i','orb-orbit orbit-two'),el('i','orb-spark spark-one'),el('i','orb-spark spark-two'));avatar.append(orb);
   }
   const message=el('div','dialogue-field-message-row');message.append(avatar,text);copy.append(message);
  }else copy.append(text);
  const footer=el('div','dialogue-field-footer'),hint=el('span','dialogue-field-hint','ENTER / SPACE'),actions=el('div','dialogue-field-actions');
  const skipButton=el('button','narrative-button narrative-skip','SKIP');skipButton.type='button';skipButton.addEventListener('click',skip);
  const nextButton=el('button','narrative-button narrative-next');
  nextButton.type='button';
  nextButton.dataset.next=index===scene.lines.length-1?(scene.cta||'CONTINUE →'):'NEXT LINE →';
  nextButton.append(el('span',null,'SHOW TEXT'));
  nextButton.addEventListener('click',advance);
  actions.append(skipButton,nextButton);footer.append(hint,actions);frame.append(footer);
  frame.addEventListener('click',event=>{if(!event.target.closest('button'))advance();});
  display(frame,nextButton);
  // At high zoom, keep the speaker and the first lines visible below the briefing.
  if(copy.scrollHeight>copy.clientHeight){
   copy.tabIndex=0;
   if(text.offsetTop+64>copy.clientHeight)copy.scrollTop=speakerRow.offsetTop-8;
  }
  session.lineNode=typed;session.hintNode=hint;session.nextButton=nextButton;startTyping();
 }
 function renderCinematic(){
  const {scene,index}=session,line=scene.lines[index];
  const frame=el('section','narrative-frame');frame.style.setProperty('--story-accent',scene.accent||'#72f6ff');
  const mast=el('div','narrative-masthead');mast.append(el('span','narrative-brand','V CORP  /  INTERNAL NETWORK'),el('span','narrative-classification','AUTHORIZED ASSET ONLY'));frame.append(mast);
  const heading=el('div','narrative-heading'),symbol=el('div','narrative-symbol',scene.symbol||'◈'),titles=el('div','narrative-titles');symbol.setAttribute('aria-hidden','true');titles.append(el('div','narrative-kicker',scene.chapter||'RECOVERED TRANSMISSION'),el('h2','narrative-title',scene.title),el('p','narrative-subtitle',scene.subtitle||''));heading.append(symbol,titles);frame.append(heading);
  const pr=el('div','narrative-progress-row');pr.append(el('span','narrative-progress-label','TRANSMISSION'),el('span','narrative-progress-count',String(index+1).padStart(2,'0')+' / '+String(scene.lines.length).padStart(2,'0')));frame.append(pr);
  const bar=el('div','narrative-progress'),fill=el('i','narrative-progress-fill');fill.style.width=((index+1)/scene.lines.length*100)+'%';bar.append(fill);frame.append(bar);
  const dialogue=el('div','narrative-dialogue'),speaker=el('div','narrative-speaker-row');const speakerName=el('div','narrative-speaker',line.speaker);speakerName.dataset.speakerType=/EXPLORER/i.test(line.speaker||'')?'explorer':/CORE/i.test(line.speaker||'')?'core':/V CORP/i.test(line.speaker||'')?'corporate':'record';speaker.append(speakerName,el('div','narrative-role',line.role||'RECOVERED MESSAGE'));const dialogueLine=el('p','narrative-line story-line-entering',line.text);dialogueLine.setAttribute('aria-live','polite');dialogueLine.setAttribute('aria-atomic','true');dialogue.append(speaker,dialogueLine);frame.append(dialogue);frame.classList.add('narrative-frame-entering');
  const footer=el('div','narrative-footer'),hint=el('span','narrative-hint','ESC  SKIP  ·  ENTER  CONTINUE'),actions=el('div','narrative-actions');
  const skipButton=el('button','narrative-button narrative-skip','SKIP SCENE');skipButton.type='button';skipButton.addEventListener('click',skip);
  const nextButton=el('button','narrative-button narrative-next',index===scene.lines.length-1?(scene.cta||'ACKNOWLEDGE BRIEFING →'):'CONTINUE →');nextButton.type='button';nextButton.addEventListener('click',advance);
  actions.append(skipButton,nextButton);footer.append(hint,actions);frame.append(footer);display(frame,nextButton);
 }
 function render(){if(!session)return;if(session.presentation==='field')renderField();else renderCinematic();}
 function play(scene,{force=false,markSeen=true,onComplete=()=>{},presentation=scene?.presentation||'cinematic'}={}){if(!scene||(!force&&hasSeen(scene.id))){onComplete?.();return false;}if(session)finish();session={scene,index:0,markSeen,onComplete,presentation,typing:false,charIndex:0,currentLine:null,lineNode:null,hintNode:null,nextButton:null};onStart?.(scene);document.addEventListener('keydown',handleKey,true);render();return true;}
 function replay(scene,onComplete=()=>{}){return play(scene,{force:true,markSeen:false,onComplete,presentation:scene?.presentation||'cinematic'});}
 return {play,replay,hasSeen,get worldIndex(){return session?.scene.worldIndex;}};
}
