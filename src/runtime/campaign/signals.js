// The unresolved call lives on the same checkpoint as the fork. Restoring a
// fork after a purchase or response can never roll a second call or reward.
function signalScene(entry,lines,title=entry.title){
  return {id:'signal-'+entry.id,worldIndex:currentWorld,room,title,lines,signalId:entry.id,shot:entry.shot,
    accent:entry.color,cta:'CONTINUE →',presentation:'field'};
}

function answerSignal(fork){
  const call=fork.signal,entry=signals.find(s=>s.id===call.id);
  const lines=call.returning?entry.returnLines:entry.lines;
  const options=signalOptions(entry,call.returning);
  narrative.play(signalScene(entry,lines),{force:true,markSeen:false,onComplete:()=>{
    state='signal';
    const summary=call.returning?'Ship thirteen is calling from inside the Reliquary.':entry.brief;
    showModal('PRIVATE CHANNEL  /  '+(call.returning?'CALLBACK':'UNLISTED SIGNAL'),entry.title,summary,
      options.map((option,i)=>({
        title:option.title,desc:option.desc.replace('{step}',room+((room+1)%5===0?2:1)),
        color:['#83ffc5','#ffb461','#9abde1'][i],glyph:['✦','◈','↗'][i],
        action:()=>{
          if(state!=='signal'||player.routeFork!==fork)return;
          const chosen=decideSignal(player,call,i,room);
          if(!chosen)return;
          if(chosen.shards)addShards(chosen.shards);
          if(chosen.energy)addEnergy(chosen.energy);
          const log=saveData.storyProgress.signalLog??={};
          log[entry.id]={index:i,world:currentWorld,room,returning:!!call.returning};
          delete fork.signal;
          saveRunCheckpoint();
          narrative.play(signalScene(entry,[chosen.line]),{force:true,markSeen:false,onComplete:restoreRouteFork});
        }
      })));
    const modal=$('modal');
    modal.classList.add('signal-choice');
    modal.style.setProperty('--signal-color',entry.color);
    const film=document.createElement('canvas');
    film.className='signal-film';film.width=480;film.height=156;
    film.setAttribute('aria-hidden','true');
    modal.querySelector('.choice-summary').before(film);
    paintStoryShot(film,signalScene(entry,lines),core,lines.length-1,0,null,true);
    for(const [i,b] of modal.querySelectorAll('[data-i]').entries()){
      b.setAttribute('aria-keyshortcuts',String(i+1));
      b.querySelector('.orb').textContent='0'+(i+1);
    }
    modal.querySelector('[data-i]')?.focus({preventScroll:true});
  }});
}

function deploySignalPatrol(){
  const job=player.signalJob;
  delete player.signalJob;
  const entry=signals.find(s=>s.id===job.id);
  roomObjective.signal={id:job.id,hunt:job.hunt,left:job.roles.length,arrival:!job.hunt};
  const center=player.roomEntry;
  job.roles.forEach((role,i)=>{
    const spec=specialists.find(e=>e.role===role)||world().enemies.find(e=>e.role===role);
    const originX=center?.targetX??player.x,originY=center?.targetY??player.y;
    const pos={x:originX+(i?-1:1)*157,y:originY+(i?114:-114)};
    const enemy=spawnEnemy(pos,spec);
    if(!enemy)return;
    enemy.signalMark=entry.id;
    if(job.hunt)enemy.huntMark=true;
  });
}

function trackSignalKill(enemy){
  const hunt=roomObjective.signal;
  if(!hunt?.hunt||hunt.id!==enemy.signalMark||hunt.left<=0)return;
  hunt.left--;
  if(hunt.left>0)return;
  const options=levelPerks().filter(p=>p.rarity==='rare'&&perkAvailable(p));
  const [reward]=randomPerks(options,1);
  if(reward){
    grantPerk(build,reward);
    hunt.reward=reward.title;
  }else{
    addShards(100);
    hunt.reward='100 VOID SHARDS';
  }
  patrolReaction(enemy,hunt.reward);
  sfx('level');
}
