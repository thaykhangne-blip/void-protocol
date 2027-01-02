import {paintSpeaker} from '../render/comms.js?v=2';

/* Reusable cinematic and arcade-style dialogue player for campaign story scenes. */
export function createNarrativeSystem({dialog,getProgress,saveProgress,motionReduced=()=>false,getPilot=()=>null,paintPilot=()=>{},paintShot,onStart=()=>{},onEnd=()=>{},onSound=()=>{},onType=()=>{}}){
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
 function finish(){
  if(!session)return;
  stopTyping();
  const ended=session;
  session=null;
  document.removeEventListener('keydown',handleKey,true);
  if(ended.markSeen){
   const p=progress(),id=ended.scene.id,pilot=ended.pilot;
   const previous=p.scenePilots?.[id];
   const first=!p.seenScenes.includes(id);
   const changed=pilot&&(previous?.id!==pilot.id||previous?.tier!==pilot.tier);
   if(first)p.seenScenes.push(id);
   if(changed){
    if(!p.scenePilots||typeof p.scenePilots!=='object'||Array.isArray(p.scenePilots))p.scenePilots={};
    p.scenePilots[id]={id:pilot.id,tier:pilot.tier};
   }
   if(first||changed)saveProgress?.();
  }
  closeLayer();
  onEnd?.(ended.scene);
  ended.onComplete?.();
 }
 // Keep the recorded Core available to the header and the cutscene independently of the speaker.
 // Reuse one canvas throughout the call, independent of the selection screen.
 function pilotBadge(pilot){
  if(!pilot)return null;
  const badge=el('div','dialogue-pilot');
  badge.style.setProperty('--pilot-color',pilot.color);
  const avatar=el('div','dialogue-field-core-avatar');
  avatar.setAttribute('role','img');
  avatar.setAttribute('aria-label',pilot.name+' avatar · evolution '+pilot.tier+(pilot.reliquary?' · '+pilot.reliquary:''));
  const portrait=el('canvas');
  portrait.width=portrait.height=128;
  session.portrait=portrait;
  avatar.append(portrait);
  const name=el('div','dialogue-pilot-name');
  name.append(el('small',null,pilot.reliquary?.toUpperCase()||'PILOT LINK'),el('strong',null,pilot.name));
  badge.append(avatar,name);
  return badge;
 }
 // Use the same clock as the cutscene. Revealing or skipping a line ends
 // the speaking pose without starting a second timer or animation loop.
 function updateSpeaker(time){
  const face=session?.face;
  if(!face)return;
  const count=session.presentation==='field'?session.charIndex:Math.floor((time-face.start)/.024);
  const speaking=session.presentation==='field'?session.typing:count<face.line.text.length;
  const frame=speaking&&!motionReduced()?1+Math.floor(Math.max(0,count)/4):0;
  if(face.frame===frame)return;
  face.frame=frame;
  paintSpeaker(face.g,face.line,frame);
 }
 function paintPortrait(time){
  updateSpeaker(time);
  if(session?.portrait)paintPilot(session.portrait,session.pilot,time);
  if(session?.film){
   const {film,scene,index,pilot,portrait}=session;
   session.started??=time;
   paintShot(film,scene,pilot,index,Math.max(0,time-session.started),portrait);
  }
 }
 function completeTyping(){
  if(!session||session.presentation!=='field'||!session.typing)return;
  stopTyping();
  session.typing=false;
  updateSpeaker();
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
 function currentLine(){
  const line=session.scene.lines[session.index];
  const text=line.byCore?.[session.pilot?.id];
  return text?{...line,text}:line;
 }
 // The same speaker treatment is used for live calls, replays and cinematic dialogue.
 function speakerBlock(line,prefix,text){
  const block=el('div','story-turn');
  block.dataset.speaker=line.speaker;
  const avatar=el('div','story-speaker-avatar');
  avatar.setAttribute('aria-hidden','true');
  avatar.dataset.expression=line.expression;
  const panel=el('canvas','story-speaker-display');
  panel.width=panel.height=64;
  avatar.append(panel);
  const g=panel.getContext?.('2d');
  if(g){
   session.face={g,line,start:performance.now()*.001,frame:0};
   paintSpeaker(g,line,0);
  }
  const row=el('div',prefix+'-speaker-row');
  row.append(el('div',prefix+'-speaker',line.speaker),el('div',prefix+'-role',line.role||'INCOMING TRANSMISSION'));
  block.append(avatar,row,text);
  return block;
 }
 function renderField(){
  const {scene,index}=session,line=currentLine();session.currentLine=line;
  const frame=el('section',index===0?'dialogue-field-frame story-frame-entering':'dialogue-field-frame');frame.style.setProperty('--story-accent',scene.accent||'#72f6ff');
  const copy=el('div','dialogue-field-copy');

  const showTitle=scene.room==null;
  const pad=n=>String(n).padStart(2,'0');
  let brand='V-CORP // FIELD COMMS';
  if(scene.flashback)brand='MEMORY // PLAYBACK';
  else if(scene.contact)brand='V-CORP // SURVIVAL';
  else if(scene.shot==='record')brand='V-CORP // ARCHIVE';
  else if(scene.shot==='arrival')brand='RELIQUARY // CONTACT';
  else if(showTitle)brand=scene.id?.endsWith('-intro')?'V-CORP // CAMPAIGN BRIEFING':'V-CORP // MISSION DEBRIEF';
  const room=scene.room??scene.encounter;
  const location=room!=null?'ROOM '+pad(room):'SECTOR '+pad((scene.worldIndex??0)+1);
  const counter=(scene.contact?'':location+' · ')+pad(index+1)+'/'+pad(scene.lines.length);
  const header=el('div','dialogue-field-header'),channel=el('div','dialogue-channel');
  if(session.badge)header.append(session.badge);
  channel.append(el('span','dialogue-field-brand',brand),el('span','dialogue-field-room',counter));
  header.append(channel);
  frame.append(header);
  if(session.film)frame.append(session.film);
  frame.append(copy);
  if(showTitle){const sceneHeading=el('div','dialogue-field-scene-heading');sceneHeading.append(el('div','dialogue-field-scene-kicker',scene.chapter||'MISSION TRANSMISSION'),el('div','dialogue-field-scene-title',(scene.symbol?scene.symbol+'  ':'')+(scene.title||'BRIEFING')),el('p','dialogue-field-scene-subtitle',scene.subtitle||''));copy.append(sceneHeading);}
  // Reserve the complete line's height before the first typewriter tick.
  const text=el('p','dialogue-field-line story-line-entering');
  text.dataset.line=line.text;
  const typed=el('span');
  typed.setAttribute('aria-live','polite');
  typed.setAttribute('aria-atomic','true');
  typed.setAttribute('aria-busy','true');
  text.append(typed);
  const turn=speakerBlock(line,'dialogue-field',text);
  copy.append(turn);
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
   const overflow=turn.offsetTop+turn.offsetHeight+6-copy.clientHeight;
   if(overflow>0)copy.scrollTop=Math.min(turn.offsetTop-6,overflow);
  }
  session.lineNode=typed;session.hintNode=hint;session.nextButton=nextButton;startTyping();
 }
 function renderCinematic(){
  const {scene,index}=session,line=currentLine();
  const frame=el('section','narrative-frame');frame.style.setProperty('--story-accent',scene.accent||'#72f6ff');
  const mast=el('div','narrative-masthead');mast.append(el('span','narrative-brand','V-CORP  /  INTERNAL NETWORK'),el('span','narrative-classification','AUTHORIZED ASSET ONLY'));frame.append(mast);
  const heading=el('div','narrative-heading'),symbol=session.badge||el('div','narrative-symbol',scene.symbol||'◈'),titles=el('div','narrative-titles');
  if(!session.badge)symbol.setAttribute('aria-hidden','true');
  titles.append(el('div','narrative-kicker',scene.chapter||'RECOVERED TRANSMISSION'),el('h2','narrative-title',scene.title),el('p','narrative-subtitle',scene.subtitle||''));heading.append(symbol,titles);frame.append(heading);
  const pr=el('div','narrative-progress-row');pr.append(el('span','narrative-progress-label','TRANSMISSION'),el('span','narrative-progress-count',String(index+1).padStart(2,'0')+' / '+String(scene.lines.length).padStart(2,'0')));frame.append(pr);
  const bar=el('div','narrative-progress'),fill=el('i','narrative-progress-fill');fill.style.width=((index+1)/scene.lines.length*100)+'%';bar.append(fill);frame.append(bar);
  const dialogue=el('div','narrative-dialogue');
  const dialogueLine=el('p','narrative-line story-line-entering',line.text);
  dialogueLine.setAttribute('aria-live','polite');
  dialogueLine.setAttribute('aria-atomic','true');
  dialogue.append(speakerBlock(line,'narrative',dialogueLine));
  frame.append(dialogue);
  frame.classList.add('narrative-frame-entering');
  const footer=el('div','narrative-footer'),hint=el('span','narrative-hint','ESC  SKIP  ·  ENTER  CONTINUE'),actions=el('div','narrative-actions');
  const skipButton=el('button','narrative-button narrative-skip','SKIP SCENE');skipButton.type='button';skipButton.addEventListener('click',skip);
  const nextButton=el('button','narrative-button narrative-next',index===scene.lines.length-1?(scene.cta||'ACKNOWLEDGE BRIEFING →'):'CONTINUE →');nextButton.type='button';nextButton.addEventListener('click',advance);
  actions.append(skipButton,nextButton);footer.append(hint,actions);frame.append(footer);display(frame,nextButton);
 }
 function render(){
  if(!session)return;
  session.face=null;
  // Paint the right shot even when reduced motion stops the frame clock.
  paintPortrait(performance.now()*.001);
  if(session.presentation==='field')renderField();else renderCinematic();
 }
 function play(scene,{force=false,markSeen=true,onComplete=()=>{},presentation=scene?.presentation||'cinematic'}={}){
  if(!scene||(!force&&hasSeen(scene.id))){onComplete?.();return false;}
  if(session)finish();
  const pilot=getPilot(markSeen?null:progress().scenePilots?.[scene.id]);
  session={scene,index:0,markSeen,onComplete,presentation,pilot,typing:false,charIndex:0};
  session.badge=pilotBadge(pilot);
  if(scene.shot&&paintShot){
   const film=el('canvas','story-cinema');
   film.width=480;film.height=156;
   film.setAttribute('role','img');
   film.setAttribute('aria-label',(scene.flashback?'Flashback · ':'')+scene.title);
   session.film=film;
  }
  onStart?.(scene);
  document.addEventListener('keydown',handleKey,true);
  render();
  return true;
 }
 function replay(scene,onComplete=()=>{}){return play(scene,{force:true,markSeen:false,onComplete,presentation:scene?.presentation||'cinematic'});}
 return {play,replay,hasSeen,paintPortrait,get sceneId(){return session?.scene.id;},get worldIndex(){return session?.scene.worldIndex;}};
}
