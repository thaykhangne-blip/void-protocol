// Survival menus share the game's keyboard navigation and perk icon set.
function survivalBoard(label,title,content,back){
 clearToast();
 $('overlay').classList.remove('hidden','closing');
 const modal=$('modal');
 modal.className='modal survival-board';
 modal.innerHTML=menuHeading(label,title,'skull','survivalBack',back===showMainMenu?'main menu':'Survival')+content;
 $('survivalBack').onclick=back;
 $('overlay').scrollTop=0;
}

function showSurvivalMenu(error=''){
 state='survivalMenu';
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
   <p>${icon('attack','⚔')}<span><b>Hold out against the horde.</b> Tougher waves every 30s. Watch for flanking packs and a Dread Warden every third wave.</span></p>
   <p>${icon('star','✦')}<span>Earn 10 points per second. Chain kills within 4 seconds for up to 2× points. Collect XP for perks.</span></p>
   <p>${icon('shop','▣')}<span>Follow the gold markers. Markets last ${shopSeconds} seconds. Enter the ring and tap a perk or press 1–3 while fighting.</span></p>
  </div>
  ${error?'<p role="alert">'+error+'</p>':''}
  <div class="endless-actions">
   ${resume?`<button class="endless-play" id="resumeSurvival">RESUME <small>${selected.name} · LV ${check.level} · ${clockText(check.time)}</small></button>`:''}
   <button id="newSurvival" class="${resume?'':'endless-play'}">${resume?'NEW RUN':'CHOOSE CORE'} →</button>
  </div>
  ${recent.length?`<details class="endless-history"><summary>Recent runs</summary>${recent.map(row=>
    `<div><b>${cores.find(c=>c.id===row.coreId)?.name||'CORE'}</b><span>${clockText(row.time)}</span><strong>${metricFormat.format(row.score)} PTS</strong></div>`).join('')}</details>`:''}
  <div class="endless-note">${survivalSaved?'Separate save in this browser · Campaign progress stays intact':'Browser storage unavailable · Progress may not persist'}</div>`,showMainMenu);
 if(resume)$('resumeSurvival').onclick=()=>startSurvival(true);
 $('newSurvival').onclick=()=>{
  if(!check)return startSurvival();
  confirmInGame('NEW SURVIVAL RUN?','Deploying a new core replaces only your Survival checkpoint.','CHOOSE CORE',()=>startSurvival(),()=>showSurvivalMenu());
 };
}

function pauseSurvival(){
 returnBuildPanelHome();
 const summary='WAVE '+survival.wave+' · '+clockText(roomTime)+' · '+metricFormat.format(survivalScore(survival,roomTime))+' PTS';
 showModal('SURVIVAL PAUSED',summary,'',[
  {glyph:menuIcon('play'),title:'RESUME RUN',action:resumeGame},
  {glyph:'◈',title:'ORBITAL BUILD',action:showOrbitalBuild},
  {glyph:menuIcon('settings'),title:'SETTINGS',action:()=>showSettings('paused')},
  {glyph:'↻',title:'RESTART SURVIVAL',action:()=>confirmInGame('RESTART SURVIVAL?','Deploy a new core to replace this run.','CHOOSE CORE',()=>{
   saveSurvival();startSurvival();
  },()=>pauseSurvival())},
  {glyph:'⌂',title:'SAVE & LEAVE',action:()=>{
   if(saveSurvival())leaveSurvival();
   else confirmInGame('SAVE FAILED','Browser storage unavailable. Leaving may lose this run.','LEAVE ANYWAY',leaveSurvival,()=>pauseSurvival(),'STAY IN RUN');
  }}
 ]);
 $('modal').classList.add('pause-menu');
}

function showSurvivalResult(result,record){
 const {score,time,wave,kills,level,combo,bosses}=result;
 survivalBoard(record?'NEW HIGH SCORE':'SIGNAL LOST','SURVIVAL',`
  <div class="endless-score"><b>${metricFormat.format(score)}</b> PTS</div>
  <div class="endless-results">
   ${[['Time',clockText(time)],['Wave',wave],['Kills',kills],['Best chain',combo],['Wardens',bosses],['Level',level]]
    .map(([label,value])=>`<div>${label}<b>${value}</b></div>`).join('')}
  </div>
  <div class="endless-note">${core.name} · ${Math.floor(time)*10} time + ${survival.killScore} combat + ${survival.eventScore} events</div>
  <div class="endless-actions"><button id="retrySurvival" class="endless-play">PLAY AGAIN</button><button id="leaveSurvival">RECORDS</button></div>
  ${survivalSaved?'':'<p role="alert">Result saved in memory only. Browser storage is unavailable.</p>'}`,leaveSurvival);
 $('retrySurvival').onclick=()=>startSurvival();
 $('leaveSurvival').onclick=leaveSurvival;
}

function renderSurvivalHud(){
 const run=survival,event=run.event;
 const points=metricFormat.format(survivalScore(run,roomTime));
 const chain=roomTime<run.comboUntil&&run.combo>1?' · '+run.combo+' CHAIN':'';
 setHudText(hud.roomTitle,'WAVE '+run.wave+'  ·  '+clockText(roomTime));
 setHudText(hud.roomDetails,points+' PTS · '+kills+' KILLS'+chain);
 let text='Next wave in '+Math.ceil(waveSeconds*run.wave-roomTime)+'s';
 if(run.wave%3===2)text='Warden in '+Math.ceil(waveSeconds*run.wave-roomTime)+'s';
 if(event){
  const inside=dist(player,event)<=event.r;
  const label=event.kind==='rush'?'FRENZY · 2× PTS':event.kind==='relay'&&inside?'HOLD · '+Math.ceil(4-event.held)+'s':eventNames[event.kind];
  text=label+' · '+Math.ceil(event.left)+'s';
 }
 if(!event&&run.notice?.until>roomTime)text=run.notice.text;
 if(!survivalSaved)text='Save unavailable';
 setHudText(hud.roomObjective,text);
 hud.roomObjective.classList.toggle('critical',!!event&&event.left<5);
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
 if(displayedMarket!==event||marketBuildSize!==build.length){
  displayedMarket=event;marketBuildSize=build.length;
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
 }
 panel.hidden=false;
 for(let i=0;i<event.stock.length;i++){
  const item=event.stock[i],button=panel.children[i];
  const note=item.sold?'SOLD':button.dataset.capped==='true'?'MAX':item.repair&&!canBuyRepair()?'FULL':'';
  button.disabled=!!note||shards<item.cost;
  setHudText(button.lastElementChild,note||item.cost+' ◆');
 }
}
