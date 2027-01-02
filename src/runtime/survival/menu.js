// Survival menus share the game's keyboard navigation and perk icon set.
function survivalBoard(label,title,content,back){
 clearToast();
 $('overlay').classList.remove('hidden','closing');
 const modal=$('modal');
 modal.className='modal survival-board';
 renderDeck(menuHeading(label,title,'skull','survivalBack',back===showMainMenu?'main menu':'Survival'),content);
 $('survivalBack').onclick=back;
 $('overlay').scrollTop=0;
}

function showSurvivalMenu(error=''){
 state='survivalMenu';
 syncScreenGraphics();
 $('phase').textContent='SURVIVAL';
 const {checkpoint:check,bestScore,longest,recent}=survivalData;
 const selected=cores.find(c=>c.id===check?.coreId);
 const resume=selected&&!error;
 survivalBoard('ENDLESS MODE','SURVIVAL',`
  <div class="endless-records">
   <div>${icon('crown','♛')}<span>HIGH SCORE<b>${metricFormat.format(bestScore)}</b></span></div>
   <div>${icon('clock','◷')}<span>LONGEST RUN<b>${clockText(longest)}</b></span></div>
  </div>
  <div class="endless-rules">
   <p>${icon('attack','⚔')}<span><b>Survive as long as you can.</b> Waves get harder every 30s. The first boss arrives at 45s. Dodge the marked firing lanes.</span></p>
   <p>${icon('star','✦')}<span>Earn 10 points per second. Chain kills within 4s for up to 2× points. Earn 1 Nexus Fragment per wave, 2 per objective and 5 per boss.</span></p>
   <p>${icon('shop','▣')}<span>Combat continues in the gold market ring. Spend Void Shards on perks or repairs. Tap an offer or press 1–3. Press R to reroll for free.</span></p>
  </div>
  ${error?'<p role="alert">'+error+'</p>':''}
  <div class="endless-actions">
   ${resume?`<button class="endless-play" id="resumeSurvival">RESUME <small>${selected.name} · LV ${check.level} · ${clockText(check.time)}</small></button>`:''}
   <button id="newSurvival" class="${resume?'':'endless-play'}">${resume?'NEW RUN':'CHOOSE CORE'} →</button>
  </div>
  ${recent.length?`<details class="endless-history"><summary>Recent runs</summary>${recent.map(row=>
    `<div><b>${cores.find(c=>c.id===row.coreId)?.name||'CORE'}</b><span>${clockText(row.time)}${row.fragments!=null?" · "+row.fragments+" fragments":""}</span><strong>${metricFormat.format(row.score)} PTS</strong></div>`).join('')}</details>`:''}
  <div class="endless-note">${survivalSaved?'Separate save in this browser · Campaign progress stays intact':'Browser storage unavailable · Progress may not persist'}</div>`,showMainMenu);
 const launch=resume=>loadSectorGraphics('survival','Survival',()=>startSurvival(resume),resume&&check.coreId,check?.tier);
 if(resume)$('resumeSurvival').onclick=()=>launch(true);
 $('newSurvival').onclick=()=>{
  if(!check)return launch(false);
  confirmInGame('NEW SURVIVAL RUN?','Deploying a core replaces your Survival checkpoint. Your Campaign run stays saved.','CHOOSE CORE',()=>launch(false),()=>showSurvivalMenu());
 };
}

function pauseSurvival(){
 returnBuildPanelHome();
 const summary='WAVE '+survival.wave+' · '+clockText(roomTime)+' · '+metricFormat.format(survivalScore(survival,roomTime))+' PTS · '+survivalFragments(survival)+' NEXUS FRAGMENTS';
 showModal('SURVIVAL PAUSED',summary,'',[
  {glyph:menuIcon('play'),title:'RESUME RUN',action:resumeGame},
  {glyph:'◈',title:'ORBITAL BUILD',desc:'Status effects, combat stats and perks',action:showOrbitalBuild},
  {glyph:menuIcon('settings'),title:'SETTINGS',action:()=>showSettings('paused')},
  {glyph:'↻',title:'RESTART SURVIVAL',action:()=>confirmInGame('RESTART SURVIVAL?','Deploying a core replaces this Survival run.','CHOOSE CORE',()=>{
   saveSurvival();startSurvival();
  },()=>pauseSurvival())},
  {glyph:'⌂',title:'SAVE & LEAVE',action:()=>{
   if(saveSurvival())leaveSurvival();
   else confirmInGame('SAVE FAILED','Your browser couldn’t save. Leaving may erase this run.','LEAVE ANYWAY',leaveSurvival,()=>pauseSurvival(),'STAY IN RUN');
  }}
 ]);
 $('modal').classList.add('pause-menu');
}

function showSurvivalResult(result,record){
 const {score,time,wave,kills,level,combo,bosses}=result;
 survivalBoard(record?'NEW HIGH SCORE':'SIGNAL LOST','SURVIVAL',`
  <div class="endless-score"><b>${metricFormat.format(score)}</b> PTS</div>
  <div class="endless-results">
   ${[['Time',clockText(time)],['Wave',wave],['Kills',kills],['Best chain',combo],['Bosses',bosses],['Level',level]]
    .map(([label,value])=>`<div>${label}<b>${value}</b></div>`).join('')}
  </div>
  ${runReport()}
  <div class="survival-payout">${icon('fragments','✦')} +${result.fragments} NEXUS FRAGMENTS</div>
  <div class="endless-note">${core.name} · ${Math.floor(time)*10} time + ${survival.killScore} combat + ${survival.eventScore} events</div>
  <div class="endless-actions"><button id="retrySurvival" class="endless-play">PLAY AGAIN</button><button id="leaveSurvival">RECORDS</button></div>
  ${survivalSaved?'':'<p role="alert">Result saved in memory only. Browser storage is unavailable.</p>'}`,leaveSurvival);
 $('retrySurvival').onclick=()=>startSurvival();
 $('leaveSurvival').onclick=leaveSurvival;
}

function encounterLabel(event){
 const inside=dist(player,event)<=event.r;
 switch(event.kind){
  case 'rush':return 'FRENZY · 2× PTS';
  case 'relay':return (inside?'HOLD ':'RESCUE · HOLD ')+Math.ceil((event.goal??4)-event.held)+'s';
  case 'gauntlet':return 'METEOR HUNT · '+event.count+'/'+event.goal;
  case 'bounty':return 'BOUNTY · KILLS '+event.count+'/'+event.goal;
  case 'circuit':return 'SIGNAL RUN · '+event.count+'/'+event.goal;
  case 'storm':return 'STARFALL · DODGE';
  case 'ring':return inside?'STAY INSIDE':'RETURN IN '+Math.ceil(event.pulse)+'s';
  default:return eventNames[event.kind];
 }
}

function renderSurvivalHud(){
 const run=survival,event=run.event;
 const points=metricFormat.format(survivalScore(run,roomTime));
 const chain=roomTime<run.comboUntil&&run.combo>1?' · '+run.combo+' CHAIN':'';
 setHudText(hud.roomTitle,'WAVE '+run.wave+'  ·  '+clockText(roomTime));
 setHudText(hud.roomDetails,points+' PTS · '+kills+' KILLS'+chain);
 let text='Next wave in '+Math.ceil(waveSeconds*run.wave-roomTime)+'s';
 if(event)text=encounterLabel(event)+' · '+Math.ceil(event.left)+'s';
 if(!event&&run.notice?.until>roomTime)text=run.notice.text;
 if(!survivalSaved)text='Save unavailable';
 setHudText(hud.roomObjective,text);
 hud.roomObjective.classList.toggle('critical',!!event&&(event.left<5||event.kind==='ring'&&dist(player,event)>event.r));
 renderTaskMeter(event?event.left:roomTime%waveSeconds,event?event.duration:waveSeconds);
}

let displayedMarket=null,marketBuildSize=-1;
function renderFieldMarket(playing){
 const panel=$('fieldMarket'),event=survival?.event;
 if(!playing||!canTrade(event,player,ultimateCinematic)){
  if(!panel.hidden)panel.hidden=true;
  displayedMarket=null;
  return;
 }
 if(displayedMarket!==event.stock||marketBuildSize!==build.length){
  displayedMarket=event.stock;marketBuildSize=build.length;
  const perks=levelPerks();
  panel.replaceChildren();
  event.stock.forEach((item,i)=>{
   const perk=perks.find(o=>o.title===item.title);
   const button=document.createElement('button');
   button.type='button';
   button.setAttribute('aria-keyshortcuts',String(i+1));
   const name=item.repair?(player.vengeanceBloodConversion?'Shield 30%':'Repair 30%'):perk?.title.replace(/^[^:]+: /,'')||'Unavailable';
   const glyph=item.repair?icon('repair','✚'):perk?perkIcon(perk.glyph,perk.title):'';
   button.innerHTML=`<kbd>${i+1}</kbd>${glyph}<span>${name}</span><b></b>`;
   button.title=perk?.desc||name;
   button.dataset.capped=String(!item.repair&&(!perk||!perkAvailable(perk)));
   button.onclick=()=>buySurvivalItem(i);
   panel.append(button);
  });
  const reroll=document.createElement('button');
  reroll.type='button';
  reroll.className='field-reroll';
  reroll.title='Reroll unsold perks for free (R)';
  reroll.setAttribute('aria-label',reroll.title);
  reroll.setAttribute('aria-keyshortcuts','R');
  reroll.innerHTML='<kbd>R</kbd>↻';
  reroll.disabled=!event.stock.some(item=>!item.sold&&!item.repair)||!fieldMarketAlternatives(event.stock,perks).length;
  reroll.onclick=rerollSurvivalMarket;
  panel.append(reroll);
 }
 panel.hidden=false;
 for(let i=0;i<event.stock.length;i++){
  const item=event.stock[i],button=panel.children[i];
  const note=item.sold?'SOLD':button.dataset.capped==='true'?'MAX':item.repair&&!canBuyRepair()?'FULL':'';
  button.disabled=!!note||shards<item.cost;
  setHudText(button.lastElementChild,note||item.cost+' ◆');
 }
}
