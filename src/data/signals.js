// Optional calls between rooms. Use the same three channels as the campaign.
const pilot=(text,expression='dry')=>({speaker:'EXPLORER',role:'CLEANER · OPEN MIC',text,expression});
const ai=(text,expression='dry')=>({speaker:'I.G.P.A.',role:'PRIVATE CHANNEL',text,expression});
const corp=text=>({speaker:'V-CORP',role:'REMOTE DISPATCH',text,expression:'warm'});
const pass=(title,line)=>({title,desc:'Keep your current route and supplies.',line});
export const signals=[
 {
  id:'thirteen',title:'The Thirteenth Ship',shot:'convoy',color:'#ffd277',
  brief:'A distress call from a ship missing from the evacuation manifest.',
  lines:[ai('I’ve got a distress call from rescue ship thirteen.','worried'),
   pilot('Dock Nine only had twelve rescue ships. I counted them out myself.','worried'),
   ai('I know. Thirteen just sent its passenger list.','worried'),
   pilot('Who’s aboard?','alarmed'),ai('One passenger. You.','alarmed')],
  choices:[
   {title:'Investigate',desc:'Hunt a Stalker and a Collector in Room {step} for a rare perk.',hunt:['stalker','collector'],line:ai('I can see your suit on their camera. Two things just crawled out of it.','alarmed')},
   {title:'Destroy it',desc:'Take 85 Void Shards. The distress signal might survive.',shards:85,later:['leech','stalker'],line:pilot('We blew the ship apart. Why’s the distress call getting louder?','worried')},
   {title:'Ignore it',desc:'Leave the channel open. It might call back.',repeat:true,line:ai('I put the caller on hold. They’re humming along.')}
  ],
  returnLines:[ai('Ship thirteen’s calling back. This time the signal’s coming from inside our ship.','worried'),pilot('How long did we leave them on hold?'),ai('Two minutes for us. The caller says it was your eightieth birthday last week.','alarmed')],
  leave:pass('Hang up',pilot('Wish them a happy birthday for me. Then cut the line.')),
  ambush:ai('Thirteen broke into two pieces. Both just requested docking clearance.','alarmed')
 },
 {
  id:'fridge',title:'Break Room B',shot:'signal',color:'#79fbe0',
  brief:'A refrigerator floats past the airlock. Someone is knocking from the freezer.',
  lines:[pilot('Is that the break room fridge floating past us?','worried'),
   ai('Your lunch is still in the freezer. I can read your name on the lid.','warm'),
   pilot('What’s that knocking?','worried'),ai('Your lunch wants out.','worried')],
  choices:[
   {title:'Open the freezer',desc:'Hunt a Mimic and a Parasite in Room {step} for a rare perk.',hunt:['mimic','parasite'],line:pilot('Oh, hell. Something in there just swallowed the shelf.','alarmed')},
   {title:'Drain the battery',desc:'Recover 35 energy. Something inside will thaw in two rooms.',energy:35,later:['mimic'],line:ai('We’ve got the charge. Whatever’s in the freezer is starting to thaw.')},
   pass('Leave it sealed',pilot('Someone else can clean the fridge for once.'))
  ],
  ambush:pilot('That thing’s still got the freezer door stuck to its back.','worried')
 },
 {
  id:'payroll',title:'Double Deposit',shot:'signal',color:'#baabff',
  brief:'Two paychecks arrived for the same shift. Both employees used your badge.',
  lines:[corp('Good news. We’ve processed both of your paychecks.'),
   pilot('Both? I only worked one shift.'),
   ai('Same hours, same badge. Two different bank accounts.','worried')],
  choices:[
   {title:'Cash both',desc:'Take 110 Void Shards. Collections arrives in two rooms.',shards:110,later:['collector','warden'],line:corp('We have assigned two representatives to your case.')},
   {title:'Split it',desc:'Keep 45 Void Shards and send the rest to the second account.',shards:45,line:ai('The other account sent you a note. “Thanks. That covers rent.”','warm')},
   pass('Report the error',corp('Thank you. Both salaries have been corrected to zero.'))
  ],
  ambush:ai('Collections is here. They brought a shield for the accountant.')
 },
 {
  id:'parcel',title:'Return to Sender',shot:'signal',color:'#ff9ec8',
  brief:'A dented parcel is addressed to your ship. The return address is your childhood bedroom.',
  lines:[pilot('Who sent us a parcel from my old bedroom? Wait. Is that my night-light?','warm'),ai('The little moon with the chipped nose?','warm'),pilot('I never told you that.','worried'),ai('You’re telling me now. From inside the box.','alarmed')],
  choices:[
   {title:'Switch it on',desc:'Hunt a Leech and a Parasite in Room {step} for a rare perk.',hunt:['leech','parasite'],line:ai('That’s a lot of legs for one little moon.','alarmed')},
   {title:'Recycle it',desc:'Recover 25 energy and 20 Void Shards.',energy:25,shards:20,line:pilot('I remember the night that light went out. I was six.','worried')},
   pass('Send it home',ai('Delivered. Twenty-three years ago.','warm'))
  ]
 },
 {
  id:'survey',title:'Exit Interview',shot:'signal',color:'#8ddbff',
  brief:'V-Corp would like feedback about your recent death. Mandatory fields are marked in red.',
  lines:[corp('Our records show you died on this shift. How would you rate the experience?'),pilot('I’m still alive. Is there a box for that?'),corp('We’re looking for actionable feedback.')],
  choices:[
   {title:'One star',desc:'Receive 65 Void Shards. Quality Control follows in two rooms.',shards:65,later:['warden','rammer'],line:ai('I attached the bite marks as supporting documentation.')},
   {title:'Five stars',desc:'Receive a complimentary 40 energy.',energy:40,line:corp('Wonderful. We’ve booked the same experience for next week.')},
   pass('Unsubscribe',pilot('I’ll do it after I die. Apparently I’ll have time.'))
  ],
  ambush:ai('That’s Quality Control outside. So much for an anonymous survey.','alarmed')
 }
];

export function signalOptions(signal,returning){
 return returning?[...signal.choices.slice(0,2),signal.leave]:signal.choices;
}

// Roll a pair of quiet clear slots once. Never replace a boss, a station or
// a regular transmission. A missed call gets only one callback.
export function nextSignal(player,room,pick){
 const plan=player.signalPlan??={slots:[pick([2,6,7]),pick([11,12,16])],seen:[]};
 if(plan.callBack===room){
  delete plan.callBack;
  return {id:'thirteen',returning:true};
 }
 if(!plan.slots.includes(room))return null;
 const signal=pick(signals.filter(s=>!plan.seen.includes(s.id)));
 plan.seen.push(signal.id);
 return {id:signal.id};
}

export function decideSignal(player,call,index,room,random=Math.random){
 const entry=signals.find(s=>s.id===call.id);
 const option=signalOptions(entry,call.returning)[index];
 if(!option||call.choice!=null)return;
 call.choice=index;
 if(option.repeat&&random()<.68)player.signalPlan.callBack=room+2;
 if(option.hunt||option.later){
  const step=room+(option.hunt?1:2);
  player.signalJob={id:call.id,step:step%5===0?step+1:step,roles:option.hunt||option.later,hunt:!!option.hunt};
 }
 return option;
}

// Remember the ending the player saw so new runs don't rewrite a replay.
export function signalEnding(scene,decision){
 if(scene.id!=='campaign-pale-dawn')return scene;
 const line=[
  ai('The port gave us berth thirteen. Someone with your badge paid for it six months ago.','worried'),
  ai('The wreck of ship thirteen just checked in. It wants its pieces back.','alarmed'),
  ai('One missed call from berth thirteen. I’m going to let it ring.','worried')
 ][decision];
 if(!line)return scene;
 const lines=scene.lines.slice();
 lines.splice(lines.length-2,0,line);
 return {...scene,lines};
}
