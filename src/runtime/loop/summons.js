function updatePrismAllies(dt){
  if(elementalSummons.length&&player&&state==='playing'){
    for(const d of elementalSummons){
      d.lifeTimer=Math.max(0,(d.lifeTimer??12)-dt);
      d.buffTimer=Math.max(0,(d.buffTimer||0)-dt);
      if(d.lifeTimer<=0)continue;
      d.angle=(d.angle||0)+dt*.8;
      const orbit=38+(d.slot||0)*5,targetX=player.x+Math.cos(d.angle)*orbit,targetY=player.y+Math.sin(d.angle)*orbit;
      d.x+=(targetX-d.x)*Math.min(1,dt*5);
      d.y+=(targetY-d.y)*Math.min(1,dt*5);
      d.attackTimer-=dt;
      if(d.attackTimer<=0){
        const target=getPriorityTarget(d,CORE_TARGET_RANGE)||getPriorityTarget(d,Infinity);
        if(target){
          const angle=Math.atan2(target.y-d.y,target.x-d.x),rate=d.buffTimer>0?d.fireRateMult:1,baseDamage=player.damage*.42*(d.damageMult||1);
          d.attackTimer=Math.max(.12,1/((player.fireRate||1)*rate));
          if(d.coreId==='flash'){
            let from=d;
            const hit=new Set();
            for(let n=0;n<3;n++){
              const preferred=n===0&&target&&withinCoreRange(d,target)&&!hit.has(target)?target:null;
              const next=preferred||(enemies.filter(e=>e.hp>0&&!(e.delusion>0)&&!hit.has(e)&&withinCoreRange(d,e)&&dist(from,e)<RICOCHET_LINK_RANGE).sort((a,b)=>dist(from,a)-dist(from,b))[0]||(!hit.has(blackHole)&&blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole)&&dist(from,blackHole)<RICOCHET_LINK_RANGE?blackHole:null));
              if(!next)break;
              addLightningArc(from,next);
              applyDamage(next,baseDamage*(n===0?1:.58),'#ffe875',true,'MINI-CORE CHAIN LIGHTNING');
              if(next!==blackHole)burst(next.x,next.y,'#fff4a8',5);
              hit.add(next);
              from=next;
            }
          }else if(d.coreId==='nature'){
            const vineTarget=getPriorityTarget(d,CORE_TARGET_RANGE)||((blackHole&&!blackHole.inactive&&blackHole.hp>0&&withinCoreRange(d,blackHole))?blackHole:null);
            if(vineTarget){
              skillFx.push({type:'natureVine',x:d.x,y:d.y,tx:vineTarget.x,ty:vineTarget.y,life:.24,max:.24,radius:8,color:'#70e58a'});
              applyDamage(vineTarget,baseDamage,'#70e58a',true,'MINI-CORE VINE STRIKE');
              if(vineTarget!==blackHole){
                vineTarget.bound=Math.max(vineTarget.bound||0,2);
                vineTarget.vineBound=Math.max(vineTarget.vineBound||0,2);
              }
              burst(vineTarget.x,vineTarget.y,'#aaffb2',6);
            }
          }else if(d.coreId==='frost'||d.coreId==='ember'){
            const isFrost=d.coreId==='frost',color=isFrost?'#5bdcff':'#ff743d';
            bullets.push({
              x:d.x,
              y:d.y,
              vx:Math.cos(angle)*(isFrost?360:330),
              vy:Math.sin(angle)*(isFrost?360:330),
              r:isFrost?4:4.5,
              damage:baseDamage,
              color,
              el:isFrost?'FROST':'FIRE',
              type:isFrost?'ice':'fire',
              life:2.2,
              rangeLeft:760,
              pierce:0,
              hitEnemies:[],
              elementalSummon:true,
              sourceCore:d.coreId
            });
          }
        }
      }
    }
    elementalSummons=elementalSummons.filter(d=>d.lifeTimer>0);
  }
}
