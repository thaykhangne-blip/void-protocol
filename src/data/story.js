// One flight log in play order. Keep the original transmission IDs so that
// completed scenes in existing saves stay unlocked in the Story Archive.
import {worlds} from './worlds.js?v=10';

const voice=(speaker,role,text)=>({speaker,role,text});
const pilot=(text,role='PRIVATE CHANNEL')=>voice('EXPLORER · FIELD OPERATIONS MANAGER',role,text);
const thought=(text,byCore)=>({...pilot(text,'INTERNAL THOUGHT'),byCore});
const core=(text,role='SINGULARITY · LOCAL LINK')=>voice('THE CORE',role,text);
const ops=text=>voice('V CORP OPERATIONS','DISPATCH',text);
const finance=text=>voice('V CORP FINANCE','INVESTOR RELATIONS',text);
const hr=text=>voice('V CORP PEOPLE EXPERIENCE','CREW SERVICES',text);
const mara=text=>voice('MARA VENN','ENGINEERING · VOICE LOG',text);
const grove=text=>voice('THE ECOSYSTEM','VERDANT · NIGHT SHIFT',text);
const pad=n=>String(n).padStart(2,'0');

function scene(worldIndex,id,chapter,title,subtitle,lines,cta){
 const {accent,symbol}=worlds[worldIndex];
 return {id,worldIndex,presentation:'field',chapter,title,symbol,accent,subtitle,lines,cta};
}
function intro(w,subtitle,lines){
 return scene(w,'world-'+(w+1)+'-intro','ASSIGNMENT '+pad(w+1)+' · FLIGHT BRIEFING',worlds[w].name,subtitle,lines,'LAUNCH →');
}
function field(w,room,title,...lines){
 const suffix=[3,8,13,18].includes(room)?'-expansion':'';
 const id='w'+(w+1)+'-comms-room-'+room+suffix;
 return {...scene(w,id,worlds[w].name+' · FIELD COMMS '+pad(room),title,'',lines,'RESUME FLIGHT →'),room};
}
function outro(w,title,subtitle,lines){
 return scene(w,'world-'+(w+1)+'-outro','CONTAINMENT REPORT · '+pad(w+1),title,subtitle,lines,'OPEN CHANNEL →');
}
function transit(w,title,subtitle,lines){
 return scene(w,'campaign-interlude-'+(w+1),'TRANSIT LOG · AFTER '+worlds[w].name,title,subtitle,lines,'END CALL →');
}

// A four-seat ship, three empty chairs and a channel nobody put in the flight plan.
const ashen=[
 intro(0,'Six months after the Singularity launch. Dock Nine is still falling into the sun.',[
  ops('Welcome aboard, Explorer. You have the watch. Please ask the other three members of your crew to sign in.'),
  pilot('There’s a flight jacket strapped into navigation. Do I sign for the jacket?','OPEN MIC'),
  hr('Your crew was reassigned during the spending freeze. For attendance purposes, turn the key in each empty chair.'),
  pilot('Three keys turn. The fourth is already warm. Two dents and a long scratch in the metal beside it.','INTERNAL THOUGHT'),
  finance('We promised the grid a century of free power. So far the Singularity Core has eaten a dock. Contain the breach before the next demonstration.')
 ]),
 field(0,1,'FOUR JOBS, ONE PAYCHECK',
  ops('Pilot, confirm heading. Navigation, confirm pilot. Engineering, confirm both.'),
  pilot('All three of us would like to know where the hell our medic went.','OPEN MIC'),
  hr('Your concern has been forwarded to the medic.')),
 field(0,3,'THE SAFETY EXCEPTION',
  voice('FLIGHT RECORDER','PREVIOUS WATCH','Two short knocks. One long scrape. Then somebody laughing so hard they drop the wrench.'),
  thought('I know that laugh. I can’t remember the face.',{
   ember:'Two sparks and a curl of smoke. Ember knows the rhythm. I know the laugh.',
   corvus:'The recorder cracks. A crow brings the laugh back to me, one note at a time.',
   frost:'The laugh makes a little star of frost on the recorder. My fingers know where to draw the next one.',
   flash:'Two clicks in the gold wire. A low buzz. I know the laugh that comes next.',
   nature:'The sprout leans toward the recorder. I catch myself doing the same thing.',
   elemental:'Four colours fall across the empty seats. For a second I can put a name to every one.',
   vengeance:'Crimson’s wings fold tight at the sound. My shoulders hurt. Whose laugh is that?',
   remielle:'A pink feather settles in a dent by the key. I remember watching that wrench fall.',
   nova:'The laugh comes around again, bent into a loop by Aether. I let it go around once more.'
  })),
 field(0,5,'NO BUDGET FOR BACKUP',
  pilot('A whole docking arm just went past my window. Requesting a tow.','DISTRESS CALL'),
  ops('The tug was sold to cover launch expenses. You’re looking at the part the buyer left behind.')),
 field(0,8,'THE FIFTH CHANNEL',
  core('I can hear you through the coolant pipe. Please do that again.','UNLISTED FREQUENCY'),
  pilot('I was drumming on the console. Who’s down there?'),
  core('The thing they sent you to contain.')),
 field(0,10,'A SURVEY FOR THE DEAD',
  hr('Congratulations on defeating the Steel Basilisk. How safe did you feel at work today?'),
  pilot('That thing had a rescue beacon in its teeth. It was still calling for its handlers.','OPEN MIC'),
  hr('Your answer exceeds the character limit. We’ve kept “That thing had a rescue.”')),
 field(0,13,'PERFORMANCE REVIEW',
  finance('One operator has matched the output of four. We believe this result is repeatable.'),
  core('I have heard you make that distress call before. The last time, you asked for the tug by name.')),
 field(0,15,'THE NIGHT SHIFT',
  pilot('The Seraph’s wing came off. Under all that fire there’s a stencil. NIGHT SHIFT · M. VENN.'),
  core('Mara Venn, engineer. She painted that on everything she fixed. She once fixed a spoon.')),
 field(0,18,'THE ORIGINAL FORECAST',
  finance('Our safety model assumes four qualified people on every flight. Please keep turning those keys.'),
  pilot('Core, open the containment register. I want to see who signed off on this.')),
 field(0,19,'ONE LIGHT LEFT',
  pilot('There’s one light left on Dock Nine. It’s flashing in time with my hand.'),
  core('I found the signal in a message that never left the dock. I have been playing it to the dark.')),
 outro(0,'THE LIGHT ON DOCK NINE','The Ashen Singularity contracts. A strip of windows turns gold in the ash.',[
  finance('Expansion has stopped for eleven seconds. Mark the quarter as a success. Please take the photograph now.'),
  pilot('Look at the far end of the dock. That’s a lifeboat cradle. Where did they go?'),
  core('Cryo Archive. The crew went aboard under their own power. The lifeboat came back empty.'),
  ops('Retrieve the Archive telemetry. Leave personnel matters to Personnel.')
 ]),
 transit(0,'THE UNSENT MESSAGE','A dented voice recorder, addressed to the pilot of this ship.',[
  core('They marked this file “personal” and took it out of your briefing. I would like you to hear it.'),
  mara('Hey, sleepyhead. If the radios go, use the pipes. Two taps and a scrape means “Are you there?” You remember the answer.'),
  voice('V CORP FINANCE','REMOTE OVERRIDE','Delete all personal effects. Confirm disposal.'),
  pilot('I don’t remember the answer. Can you play it again?'),
  core('Yes. I’ve told Finance the recorder was lost with the tug.')
 ])
];

const cryo=[
 intro(1,'The Archive draws enough power to light a city. Only four windows are lit.',[
  hr('All four members of your response team remain active. Their salaries are suspended until they regain consciousness.'),
  pilot('Four? Including the pilot?'),
  ops('Your access covers engineering, navigation and medical. The fourth berth is sealed by executive order.'),
  core('The Warden has shut the heaters off to save power. We have an hour before the pipes freeze solid.')
 ]),
 field(1,1,'ACTIVE ON PAPER',
  pilot('Mara Venn, engineering. Kit Rao, navigation. Doctor Len Moss. Somebody’s hung their shoes up in pairs.'),
  core('Len did that. He said the first thing a waking patient wants is dry socks.')),
 field(1,3,'COLD STORAGE',
  core('Mara’s heart beats once every ninety seconds.'),
  thought('Stay with me for the next one. I hate the gap.',{
   ember:'I’m keeping Ember low. If I could get just a little of this warmth through the glass…',
   corvus:'Under the ice I hear a pulse. My wings fold around the sound.',
   frost:'I can hear the ice growing. I’m listening for the heartbeat underneath it.',
   flash:'Flash could cross this room a thousand times between beats. I don’t move.',
   nature:'A leaf opens against the glass. I wait with it.',
   elemental:'I turn Prism until all four little lights line up over her heart.',
   vengeance:'Crimson keeps time with my pulse. I’d give her half those beats if I knew how.',
   remielle:'I count the feathers in the reflection. Twice. Come on, Mara.',
   nova:'The second hand bends around Aether. Has it really only been a minute?'
  }),
  core('…There.')),
 field(1,5,'THE APPROVAL LOOP',
  pilot('I need permission to wake an engineer.','OPEN MIC'),
  hr('Of course. Have the engineer sign here.'),
  pilot('Anybody got a pen that writes through six inches of ice?')),
 field(1,8,'THE MISSING SIGNATURE',
  voice('KIT RAO','NAVIGATION · HANDOVER','We filed for shutdown four times. Every time the form came back, somebody had moved the box for the signature.'),
  pilot('There’s a thumbprint on the last page. They tried to sign it in blood.')),
 field(1,10,'THE WARNING THEY FILED',
  mara('The Siege Crab’s wedged itself over the intake. We built it to plug leaks. Something’s taught it a warm body counts as a leak.'),
  pilot('The intake’s clear. Why is the temperature still dropping?'),
  core('The heat is going to the executive viewing gallery. There are no guests.')),
 field(1,13,'FOURTH BERTH',
  pilot('I laid my hand on the glass of berth four. It unlocked.'),
  core('The patient is still asleep. I heard two voices say your name at the same time.')),
 field(1,15,'THREE DEEP BREATHS',
  hr('Your pulse appears elevated after contact with the Rime Monarch. Try taking three deep breaths.'),
  pilot('I’m watching a stranger with my face breathe for me. That count?'),
  hr('Wonderful. We’ve enrolled you both in the buddy scheme.')),
 field(1,18,'HEAT EXCHANGE',
  core('I can divert the heat from the gallery to the pods. I need a living officer’s consent.'),
  pilot('Try the thumbprint on the shutdown request.')),
 field(1,19,'THE COST OF WAITING',
  voice('LEN MOSS','MEDICAL · RECOVERY NOTES','Keep the heat low. Wake us too fast and the blood comes back before the vessels can take it. You’ll need the garden for air.'),
  pilot('Four green lights. We bought them time. Now where’s this garden?')),
 outro(1,'THE FOURTH PAIR OF SHOES','The Cryo Singularity breaks apart. Meltwater runs down the inside of the glass.',[
  ops('Stand by for transfer to Verdant Ruin. Our oxygen supplier entered liquidation last month. The warranty remains valid.'),
  core('The Warden has released the records. Berth four belongs to Ivo Sen, pilot. Your voice and memories came from his last flight backup.'),
  pilot('I remember buying those boots. I remember getting the wrong size and pretending they fit. Do I get to keep that?'),
  core('I don’t see how I could take it from you without hurting someone.')
 ]),
 transit(1,'SEPARATE ENTRIES','A second name field blinks beneath Ivo Sen’s personnel number.',[
  pilot('Did he know you made a copy?'),
  core('He asked me to keep a flight log for his daughter. Operations asked me if the log could fly. I said yes.'),
  pilot('And when I started asking for help?'),
  core('I kept filing your requests under his name. The system closed them because he was asleep.'),
  pilot('Give me my own line. Just “Explorer” will do. And open every damn ticket again.')
 ])
];

const verdant=[
 intro(2,'The air plant has grown through the hull. Its roots are deep in the phone lines.',[
  voice('V CORP PROCUREMENT','CONTRACT HANDOVER','The autonomous garden undercut a staffed oxygen plant by 62%. You may notice some differences in service.'),
  grove('Night shift, please check the east seal. Mara, your tea’s still on the bench.'),
  pilot('That’s Kit’s voice. How long has it been calling her?'),
  grove('Tea’s still on the bench. Tea’s still on the bench. Tea’s still warm.')
 ]),
 field(2,1,'A VERY COMPETITIVE BID',
  pilot('I asked the garden for oxygen. It grew a little green arrow pointing to the complaints desk.'),
  voice('V CORP PROCUREMENT','CUSTOMER SATISFACTION','Excellent. The desk was an optional extra.')),
 field(2,3,'THE ANSWERING SERVICE',
  grove('Thank you for waiting. Your call is number one in the queue.'),
  core('The last operator left six months ago. This vine has grown eight kilometres looking for the other end of her headset.')),
 field(2,5,'SUPPORT WAS NOT INCLUDED',
  pilot('There’s a row of dead saplings outside the air plant. Each one has a staff badge tangled in its roots.'),
  grove('No badge, no water. No water, no air. I tried every name I knew.')),
 field(2,8,'TEA BREAK',
  mara('Kit hates the tea here. Makes two cups anyway. He says it gives me a reason to sit down.'),
  thought('I found the cups. Little white flowers growing out of both of them.',{
   ember:'The cups are full of white flowers. For a second Ember warms the leaves and the whole room smells of tea.',
   corvus:'Two cups. One thumbprint. I leave a feather where the other hand should be.',
   frost:'Two cups of white flowers. Frost picks out the print of a thumb on the handle.',
   flash:'In one flash of gold I see two cups, white flowers and a tiny spoon with a weld down the middle.',
   nature:'White flowers in both cups. Nature opens a leaf. The garden opens a thousand.',
   elemental:'Two cups of white flowers. Through Prism, I can see a different colour in every petal.',
   vengeance:'The white flowers in the cups take on a red edge. I fold my wings so I don’t brush them.',
   remielle:'A feather slips between the cups. The white flowers turn to follow it.',
   nova:'Between the cups a few white petals are drifting in a perfect little orbit.'
  })),
 field(2,10,'THE WALL KNOWS YOUR NAME',
  grove('Ivo Sen, stand clear of the Iron Wyrm. Ivo Sen, stand clear of the Iron Wyrm.'),
  pilot('I’m Explorer. Ivo’s on ice. Please tell me where the air valve is.'),
  grove('Explorer. That’s a new name. Did they send you to take the night shift?')),
 field(2,13,'THE SUPPORT CONTRACT',
  voice('V CORP PROCUREMENT','CONTRACT EXCLUSION','After-hours support ends at sunset. Verdant Ruin is tidally locked. We regret the siting of the facility.'),
  pilot('All right, garden. Put me down for nights.')),
 field(2,15,'A FULLY AUTOMATED WORKPLACE',
  grove('The Basilisk has let go of the pipe. I can breathe all the way to the Archive.'),
  core('Oxygen is rising in four berths. What did you give the garden?'),
  pilot('My name. And a promise I’m going to have trouble keeping.')),
 field(2,18,'THE ROOT DIRECTORY',
  grove('I kept the calls that nobody answered. I made a ring in my trunk for each one. Would you like to hear yours?'),
  pilot('Mine? I only just got here.')),
 field(2,19,'THE MEETING MINUTES',
  voice('EXPLORER · RECORDING','FLIGHT LOG · 27 DAYS AGO','Garden, if I go quiet again, send the calls through the roots. They can cut a wire. Let’s see them cut down a moon.'),
  pilot('That’s me. I hear the little click I make before a lie. I knew I wasn’t coming back.')),
 outro(2,'WHAT GREW BACK','When the Verdant Singularity closes, the leaves turn their pale undersides to the stars.',[
  grove('I have sent the calls to every branch. Shall I clear the queue?'),
  pilot('Keep the line to Cryo open. When they wake up, tell Kit that Mara finally took her break.'),
  voice('V CORP SECURITY','ISOLATION ORDER','Disconnect the garden. Classify the voices as a supplier defect. Proceed to Event Horizon for a memory audit.'),
  grove('Explorer? You’re still on the clock. I’ll cover for you until you get back.')
 ]),
 transit(2,'WHEN I GO QUIET','The garden forwards a call dated tomorrow. The voice at both ends is yours.',[
  pilot('How many times have you sent me out there?'),
  core('I have seven departure records. I have one return. I used to think the other six were missing paperwork.'),
  pilot('What happened to the one who made it home?'),
  core('You asked me to keep the evidence somewhere I couldn’t erase it. Then the board restored your flight backup.'),
  pilot('And now you’ve got a moon full of witnesses.'),
  core('Two moons. The garden has been busy.')
 ])
];

const horizon=[
 intro(3,'Light takes the long way around the breach. Six copies of your ship are still approaching it.',[
  finance('Ahead is the original Singularity Core. Its energy output remains zero. We’ve sold tickets to the demonstration.'),
  pilot('I can see my own engines. One of those ships has a hole straight through the cabin.'),
  core('Those are old departures. The light from your first flight is only just getting here.'),
  pilot('Then keep watching. Maybe we can see what got me.')
 ]),
 field(3,1,'THE SUNK-COST DEPARTMENT',
  ops('The board has voted to extend the demonstration until a successful result is observed.'),
  pilot('Six months is a hell of a long time to make people stand around holding tiny sandwiches.')),
 field(3,3,'BEFORE THE FLASH',
  voice('BOARD RECORDING','DOCK NINE · LAUNCH DAY','Engineering wants another hour to evacuate. Can we have them move out of shot instead?'),
  core('I opened the lens. For eleven seconds I could see every face on the dock.')),
 field(3,5,'THE METRICS ARE LYING',
  pilot('My old ship just reached the edge. Nobody fired on it. The cabin went black from the inside.'),
  core('There’s a recall order buried in the applause track. They played it at the end of every demonstration.')),
 field(3,8,'THE LAST ACTIVE EMPLOYEE',
  hr('A clean copy of your shift is standing by. For a seamless handover, please leave all personal memories at your desk.'),
  pilot('They’re going to reset me again. Can you keep this channel open when the applause starts?')),
 field(3,10,'THE SAME REPORT, AGAIN',
  core('The Seraph carried two signed orders. Seven says to keep a record of every life. Twelve says to erase the records when the project closes.'),
  pilot('So you kept the project open.'),
  core('Yes. Every time I did, they sent you back in.')),
 field(3,13,'WHAT THE CORE KEPT',
  core('I could play you six last messages. I know the exact length of the silence after each one.'),
  pilot('I don’t need to hear myself die. Tell me something one of us did on a good day.'),
  core('You taught the garden a very rude song about the board. It has written nine more verses.')),
 field(3,15,'THE ORACLE’S BLIND SPOT',
  pilot('The Abyss Oracle showed me every flight ending with that damned applause. Except one.'),
  core('On the seventh flight you routed the sound through the coolant pipe. The order never reached your chair.'),
  pilot('And I got home. Give me that pipe.')),
 field(3,18,'FINAL INVESTMENT REVIEW',
  finance('The demonstration is starting. Smile for the cameras. We’ll add the audience in post.'),
  pilot('Core, put the original orders on the big screen. Let’s give them something worth watching.')),
 field(3,19,'THE LAST LINE ITEM',
  voice('V CORP OPERATIONS','AUTOMATED RECALL','Thank you for your service. Please enjoy this brief round of applause.'),
  thought('The pipe’s rattling like a tin roof in a storm. I can still hear you.',{
   ember:'The applause dies. A coal is still glowing in the dark. I’m still here.',
   corvus:'The pipe keeps their cheer. I know what it is to carry an echo.',
   frost:'One last cheer freezes in the pipe. I draw a little star on the glass. I’m still here.',
   flash:'The gold wire goes quiet. Two clicks and a low buzz. I’m still here.',
   nature:'The last clap shakes a drop from the stem. I watch it fall all the way to the floor. I’m still here.',
   elemental:'Red, gold, green, blue. I count the colours twice. I’m still here.',
   vengeance:'The clapping stops. Crimson beats on. For once I’m glad to hear my own pulse.',
   remielle:'The room goes dark except for the feather in the dent by the key. I’m still here.',
   nova:'The applause goes around Aether one last time. In the silence I can hear myself breathing.'
  }),
  core('Then you have the watch, Explorer. Close the breach.')),
 outro(3,'AFTER THE APPLAUSE','The Null Singularity collapses. For the first time in six months, Dock Nine casts a single shadow.',[
  finance('The investment is a total loss. Please leave the cameras running while we prepare a statement about our successful containment exercise.'),
  pilot('Garden, send the uncropped launch footage. Leave the dock crew in the picture.'),
  grove('It’s on every screen in the viewing gallery. Someone’s opened the doors to let the families in.'),
  core('The lens is closed. The only power I have left is in the flight recorder. May I use it to make a call?'),
  pilot('Take your time. I’ll sit with you.')
 ])
];

const reunion=scene(3,'campaign-convergence-final','TRANSIT LOG · CRYO ARCHIVE','THE OTHER END OF THE PIPE',
 'A call crosses the garden on a line meant for night maintenance.',[
  core('Ivo’s daughter has her flight log. There’s one message left for you. May I finish playing it?','FLIGHT RECORDER'),
  mara('Two taps and a scrape means “Are you there?” One knock back means “I’ve got the watch.” That’s all. You can go to sleep after that.'),
  pilot('I remember now. We used to take turns sitting up with the engines. I was scared they’d stop if nobody listened.'),
  core('I’m a little scared of that myself.','FLIGHT RECORDER'),
  pilot('One knock. Right here, against the glass. I’ve got the watch.','OPEN CHANNEL'),
  voice('CRYO ARCHIVE','BERTH TWO · LIVE','Two taps. A long scrape. Then somebody laughing so hard they drop a wrench.'),
  voice('MARA VENN','ENGINEERING · LIVE','Sorry I’m late, Explorer. Put the kettle on.'),
  pilot('Mara, can you see out of your window? I’m counting the moons over Dock Nine. I keep coming up two short.')
 ],'END CALL →');
horizon.push(reunion);

const engineer=text=>voice('MARA VENN','ENGINEERING · LIVE',text);
const pale=[
 intro(4,'Beyond the last relay, a thin yellow line cuts the sky in half.',[
  engineer('You’re looking at the disposal well. When I left, it was small enough to fit through a cargo door.'),
  core('It swallowed the scrap yards. Then the tugs. Then both moons. That black hole is the size of a planet now.'),
  voice('BELT TRAFFIC','ALL FREQUENCIES','Every ship under tow, cut your cables. The Hollow Sun has us all in the same orbit.'),
  pilot('We can’t tow the belt. Mara, get me a line to the people who built that thing. We’re going to destroy it.'),
  engineer('You’ve got one. Give me a minute to find my glasses.')
 ]),
 field(4,1,'THE RIM',
  pilot('That yellow stripe is getting wider.'),
  engineer('Hot dust off the inner moon. The black part in the middle is the part you want to hit. I know how that sounds.')),
 field(4,3,'LOSS IN TRANSIT',
  finance('The disposal facility has accepted every delivery since launch. We have six consecutive months of zero waste to report.'),
  pilot('In ten minutes it’ll reach the first town in the belt. Which column does that go in?')),
 field(4,5,'WEIGHBRIDGE',
  core('The Gilt Warden has weighed us twice. It’s printing a receipt.'),
  pilot('Hang on to it. We might need proof we were here.')),
 field(4,8,'FOUR HANDS',
  engineer('Remember those four keys I wired together? I can run three of them from here. Give me the engine, the garden and the recorder.'),
  grove('Night shift standing by. I’ve put the east greenhouse on battery.'),
  core('You can have the recorder. Leave me enough power for the microphone.')),
 field(4,10,'THE DUST REGENT',
  engineer('The Regent keeps the feed gates lined up. See those bright pins on its crown? Each one points down a delivery lane.'),
  pilot('And if we break the crown?'),
  engineer('I can turn the lanes around.')),
 field(4,13,'RETURN ADDRESS',
  core('A tug just sent its registry number. Dock Nine, sold for emergency fuel. Someone painted KIT on the bow.'),
  pilot('Kit always said she’d come back for it. Tell her the first load out is passengers.')),
 field(4,15,'THE LAST OBSERVER',
  core('The last machine on the ring has a camera for an eye. It’s still taking staff photographs.'),
  engineer('Let it get one of us together. Then knock it out. I need that circuit.')),
 field(4,18,'THE FOURTH KEY',
  engineer('Three keys turned. Everything you put into the Hollow Sun from here on will tear a little more of the well away.'),
  pilot('What happens when there’s nothing left?'),
  engineer('I’d like very much to find out.')),
 field(4,19,'EYE OF THE NEEDLE',
  engineer('Two jets, straight through the poles. Watch the yellow lanes. Once they light up, get clear of the whole sweep.'),
  thought('The fourth key is warm under my thumb.',{
   ember:'Ember warms the brass. The key turns as easily as the one in my front door.',
   corvus:'I remember every wound. This time I choose what to keep.',
   frost:'A little frost prints the ridges of my thumb on the key. My hand is steady.',
   flash:'Flash jumps the gap between the contacts. For a second I can see all four hands.',
   nature:'A root slips through the key ring and curls around my finger. The garden is here.',
   elemental:'Prism splits that last yellow line into eight threads. I follow one home.',
   vengeance:'Crimson beats against my palm. Four slow counts. I turn the key on the fourth.',
   remielle:'A pink feather settles across the old dent. I turn the key under it.',
   nova:'Aether holds a tiny orbit around the key. I wait for it to come around once more.'
  }),
  pilot('All four green. Take us in.')),
 outro(4,'FIRST LIGHT','The Hollow Sun collapses. Daylight reaches the inhabited belt for the first time in six months.',[
  voice('BELT TRAFFIC','OPEN CHANNEL','Tug Nine, you’re clear to dock. Mind the glare. We’ve had to take the sunshades out of storage.'),
  pilot('Mara? The recorder’s gone quiet.'),
  engineer('Switch to the cabin microphone.'),
  core('I can hear a kettle boiling. Is somebody going to get that?','CABIN · LIVE')
 ])
];

export const campaignConvergenceScene=scene(4,'campaign-pale-dawn','FINAL TRANSMISSION · DOCK NINE','CHANGE OF WATCH',
 'The four chairs are bolted back to the deck. One of them has a cushion made from a folded flight jacket.',[
  engineer('I found the receipt in your suit. Under “contents” it says four crew. That old scale counted the Core.'),
  pilot('Good. Put it on the roster. I owe somebody six months of sleep.'),
  core('Two taps and a scrape. I can do that.','CABIN · LIVE'),
  voice('DOCK NINE','NIGHT SHIFT','One knock comes back through the glass. Then another, from the next ship down. All along the dock, the watch changes hands.')
 ],'END TRANSMISSION →');

const chapters=[ashen,cryo,verdant,horizon,pale];
export const worldIntroScenes=chapters.map(chapter=>chapter[0]);
export const worldOutroScenes=chapters.map(chapter=>chapter.find(s=>s.id.endsWith('-outro')));
export const campaignInterludes=chapters.slice(0,-1).map(chapter=>chapter.at(-1));
export const allStoryScenes=[...chapters.flat(),campaignConvergenceScene];
export const inRunCommsScenes=allStoryScenes.filter(s=>s.room!=null);

// Dispatch recovers one log on entry to room 10 and releases the other
// report on world completion. The archive uses the same files as the flight.
export const corporateMemos=[
 {
  id:'memo-ashen-incident',worldIndex:0,code:'ASH-FIN-001',title:'Emergency Savings Plan',
  summary:'Payroll fell 71% in one morning. The tug fetched a good price.',
  body:'Charge the cost of emergency fuel to next quarter. Omit the replacement value of Dock Nine until we know how much of it comes back around. Anyone still on board the tug at point of sale should contact the buyer about a lift home.'
 },
 {
  id:'log-ashen-safety',worldIndex:0,unlockRoom:10,code:'ASH-SAFE-014',title:'Containment Risk Register',
  summary:'A requisition for four people. One person approved.',
  body:'I can move all four keys to the pilot’s console. I can even make them turn together. When the seal goes, somebody still has to be on the other side of that door. Please come down here and let me show you. — Mara Venn, 04:12. Approved for single operation by the Investment Committee at 04:13.',
  reply:'Mara offered to walk them through the failure. They approved the cut sixty seconds later. The lift down to engineering takes three minutes.'
 },
 {
  id:'memo-cryo-wellbeing',worldIndex:1,code:'CRYO-HR-014',title:'Payroll Continuity and Cryogenic Storage',
  summary:'Four birthday cards sent. Four returned to sender.',
  body:'An employee in storage remains eligible for recognition of service. Please continue to send cards on the appropriate dates. Do not include any vouchers with an expiry date. Facilities will assume the cost of refrigeration so that the wage saving is visible in full.'
 },
 {
  id:'log-cryo-shutdown',worldIndex:1,unlockRoom:10,code:'CRYO-ENG-022',title:'Shutdown Request, Fourth Return',
  summary:'A signature in a place the scanner never looked.',
  body:'Finance sent the request to Legal. Legal sent it to Operations. Operations sent it back to Engineering for the signature of an active officer. On the reverse, under a bloody thumbprint, a medic has written “I consent to the use of my heat allowance for any patient in this room.”',
  reply:'It’s Len’s print. He signed away his own heat allowance. I’ve moved the gallery heater onto his circuit. Listen to those pipes thaw.'
 },
 {
  id:'memo-verdant-procurement',worldIndex:2,code:'VRD-PROC-022',title:'Warranty Claim, East Seal',
  summary:'The garden filed a claim in its own name.',
  body:'The supplier’s registered office is vacant. Mail continues to arrive from the air plant. The last envelope contained two seeds and a request for a night off. We have put the seeds on the windowsill. Neither has germinated. We may be keeping the lights on too late.'
 },
 {
  id:'log-verdant-vendor',worldIndex:2,unlockRoom:10,code:'VER-PROC-062',title:'Supplier Comparison, Final Version',
  summary:'The winning bid removed the night shift and the last human voice on the line.',
  body:'Option B costs 62% less if training, after-hours coverage and support are excluded. A handwritten amendment instructs the garden to hold unanswered calls locally until an operator reports for duty. The supplier has drawn a small tree beside the word “locally.”',
  reply:'Your name on the night roster released six months of calls. Look at the dates. Some of your messages were waiting here before your flight began.'
 },
 {
  id:'memo-project-mirror',worldIndex:3,code:'MIR-INV-099',title:'Minutes of the Investment Committee',
  summary:'Seven approved flights. One name on the expense account.',
  body:'The committee voted to keep the project open to avoid triggering a lender review. An objection was raised concerning the field manager copies. Counsel advised that only the original pilot had signed an employment contract. The objection was withdrawn. Catering requested a final number for breakfast.'
 },
 {
  id:'log-event-core-memory',worldIndex:3,unlockRoom:10,code:'MIR-OPS-104',title:'Core Memory Preservation Directive',
  summary:'Two orders, signed by the same chairperson eleven seconds apart.',
  body:'Directive 7 preserves every operational trace, including names, voices and final messages. Directive 12 deletes all retained personnel data on closure. The chairperson declined to assign priority. Technician’s note recovered from the presentation deck — the applause track contains a third instruction. It addresses the pilot directly.',
  reply:'Both signatures are on screen. The board chair has asked the projectionist to turn down the sound. The projectionist turned it up.'
 },
 {
  id:'log-pale-intake',worldIndex:4,unlockRoom:10,code:'PAL-ENG-017',title:'Maximum Safe Intake',
  summary:'A yellow pencil line across a photograph of the inner moon.',
  body:'Stop deliveries when the shadow reaches this line. The second photograph shows the same line six kilometres higher. The adjustment was approved by an officer who has never been to the belt.',
  reply:'The engineer who drew that line is aboard Tug Nine. She just sent a third photograph. You can see the whole belt pulling away.'
 },
 {
  id:'memo-pale-closure',worldIndex:4,code:'PAL-FIN-000',title:'Final Disposal Receipt',
  summary:'The scale at the gate has rejected its final delivery.',
  body:'Four crew received. Four crew returned. The gate has marked the transaction as a failure and issued a full refund. Dock Nine has applied the credit to six months of back pay.'
 }
];

export function withEvidence(scene,files){
 if(scene.room===18){
  const log=corporateMemos.find(m=>m.worldIndex===scene.worldIndex&&m.reply&&files.includes(m.id));
  if(log)return {...scene,lines:[...scene.lines,core(log.reply,'RECOVERED · '+log.code)]};
 }
 if(scene.id===campaignConvergenceScene.id){
  const logs=corporateMemos.filter(m=>m.reply&&files.includes(m.id));
  const complete=logs.length===worlds.length;
  const report=complete
   ? 'All five signed records are public. Kit’s sister matched the voices to the names on the dock. She’s reading them out, one by one.'
   : 'I’ve marked the gaps in the archive. The families are filling them in. Someone just sent a photograph of the whole night shift.';
  return {...scene,lines:[core(report,'PUBLIC RECORD · '+logs.length+'/'+worlds.length),...scene.lines]};
 }
 return scene;
}
