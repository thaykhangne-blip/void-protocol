// Fictional campaign dialogue for Void Protocol. Archive IDs are part of the save format.
import {worlds} from './worlds.js?v=17';

const voice=(speaker,role,text)=>({speaker,role,text});
const pilot=(text,role='RELIQUARY · OPEN MIC')=>voice('EXPLORER',role,text);
const thought=(text,byCore)=>({...pilot(text,'PRIVATE CHANNEL'),byCore});
const ops=text=>voice('V CORP','REMOTE DISPATCH',text);
const care=text=>voice('V CORP','AUTOMATED CARE',text);
const board=text=>voice('V CORP','PUBLIC BROADCAST',text);
const core=(text,role='INTERCEPT · SINGULARITY')=>voice('THE SINGULARITY',role,text);
const mara=text=>voice('MARA','DOCK NINE · RADIO',text);
const garden=text=>voice('THE GARDEN','VERDANT · ROOT RELAY',text);
const belt=text=>voice('BELT RADIO','OPEN FREQUENCY',text);
const pad=n=>String(n).padStart(2,'0');

function scene(worldIndex,id,chapter,title,subtitle,lines,cta,shot){
 const {accent,symbol}=worlds[worldIndex];
 return {id,worldIndex,presentation:'field',chapter,title,symbol,accent,subtitle,lines,cta,shot};
}
function intro(w,subtitle,lines){
 return scene(w,'world-'+(w+1)+'-intro','SECTOR CLEARANCE '+pad(w+1)+' · V CORP',worlds[w].name,subtitle,lines,'LAUNCH →','boarding');
}
function field(w,room,title,...lines){
 const suffix=[3,8,13,18].includes(room)?'-expansion':'';
 const id='w'+(w+1)+'-comms-room-'+room+suffix;
 return {...scene(w,id,worlds[w].name+' · FIELD COMMS '+pad(room),title,'',lines,'RESUME FLIGHT →',
   [5,10,15].includes(room)?'defeat':undefined),room};
}
function flashback(w,room,title,shot,...lines){
 return {...field(w,room,title,...lines),shot,flashback:true};
}
function outro(w,title,subtitle,lines){
 return {...scene(w,'world-'+(w+1)+'-outro','AFTER ACTION '+pad(w+1),title,subtitle,lines,'OPEN CHANNEL →','defeat'),encounter:20};
}
function transit(w,title,subtitle,lines){
 return scene(w,'campaign-interlude-'+(w+1),'TRANSIT · '+worlds[w].name,title,subtitle,lines,'END CALL →');
}

const ashen=[
 intro(0,'Six months since V Corp switched on the Singularity. Five sectors overrun. One Cleaner on the payroll.',[
  ops('Explorer, confirm boarding. How many aboard the Astral Reliquary?'),
  pilot('Just me. Where’s the rest of the clearance wing?'),
  ops('You’ve been promoted. You are the wing.'),
  pilot('Right. Kill the monsters, break the Singularities, get the shipping lanes open. Anything else?'),
  ops('Boarding the elemental Core wakes it. Exposure to each world draws out its true power. Please remain inside while it grows.'),
  pilot('I’d bloody well better. We’ve just left the dock.')
 ]),
 field(0,1,'PIECEWORK',
  pilot('First pack down. One of the little bastards split into six.'),
  ops('We pay per original organism.'),
  pilot('Of course you do.')),
 flashback(0,3,'KNOCK BEFORE ENTRY','door',
  voice('MARA','DOCK NINE · CLEARANCE SCHOOL','Radio’s dead. You’ve got a sealed hatch and something breathing on the other side. Show me.'),
  thought('I remember my first assignment. Mara locked me outside the training bay.',{
   ember:'Ember brings back the heat of the hatch. Mara had set the training bay on fire again.',
   frost:'Frost seals the glass. I used to write CHEAT in the ice where Mara could see it.',
   flash:'A spark jumps to my glove. Mara made me do the drill with a dead suit battery.',
   nature:'A root taps my wrist twice. Mara’s old signal. I can feel the dents in my first suit.',
   elemental:'Prism shows me three hatches. Mara painted two of them on the wall. I tried both.',
   vengeance:'Crimson finds the little scar across my palm. I got it forcing a hatch on my first drill.',
   remielle:'Auralis picks out a handprint beside the latch. Mara always stood there with the override.',
   corvus:'A crow taps the canopy with its beak. For a second I’m nineteen and late for Mara’s drill.',
   nova:'Aether bends the hatch light into a ring. My first instructor is grinning through it.'
  }),
  pilot('Two taps and a scrape. One knock back means a survivor. Hold the corridor until they’re out.','DOCK NINE · CADET MIC'),
  voice('MARA','DOCK NINE · CLEARANCE SCHOOL','Good. You can tell Dispatch why you’re over time.')),
 field(0,5,'THE JUGGERNAUT',
  pilot('Juggernaut’s down. There’s a Dock Nine transit pass wedged between its teeth.'),
  ops('Dock Nine was lost at ignition. Please dispose of any personal effects.'),
  pilot('It’s still warm.')),
 field(0,8,'AN ANSWER',
  pilot('Something’s moving in the coolant main. Two taps. One scrape.','PRIVATE CHANNEL'),
  voice('HULL PICKUP','OUTER SKIN','One knock. The pipe keeps vibrating long after the sound stops.'),
  pilot('Dispatch, I have a survivor.'),
  ops('Our condolences.')),
 field(0,10,'THE STEEL BASILISK',
  pilot('Basilisk broke apart around an airlock. I can see a nine on the door.'),
  core('Please stand clear of the doors.'),
  pilot('That voice is coming from the Singularity.')),
 field(0,13,'QUALITY ASSURANCE',
  care('Would you recommend joining V Corp’s Cleaners to a friend?'),
  pilot('Depends. Do I like the friend?'),
  care('We’ll put you down as open to referrals.')),
 field(0,15,'UNDER THE WING',
  pilot('The Seraph was brooding on the wreck. Every egg has a tiny speaker in it.'),
  voice('NEST AUDIO','DISTRESS BAND','One hundred and twelve little voices ask for permission to dock.'),
  pilot('Oh, fuck me. They’re learning the radio.')),
 field(0,18,'THE LAST LAUNCH',
  pilot('How many ships made it out of Dock Nine?'),
  ops('Twelve rescue launches were written off. Recovery would cost more than replacement.'),
  pilot('I was asking about the people.')),
 field(0,19,'OPEN A LANE',
  voice('UNKNOWN','DOCK NINE · WEAK SIGNAL','Cleaner, we’re caught in the gravity well. Kill the thing in the middle.'),
  pilot('Keep your engines hot. You’ll have one clear lane.')),
 outro(0,'TWELVE LIGHTS','The Ashen Singularity collapses. Twelve engine flares cut through the ash.',[
  pilot('I see you. All twelve. Who’s leading?'),
  mara('The woman who taught you to check behind a door.'),
  pilot('Mara? I went to your funeral.'),
  mara('Did they let you expense the trip?')
 ]),
 transit(0,'THE ESCORT','The launches bank toward Cryo Archive. Something vast turns with them.',[
  pilot('I buried an empty suit six months ago.'),
  mara('We left the dock nine minutes ago. What happened to the stars?'),
  pilot('Something ate a few. I’ll take point.'),
  mara('Watch our tail. Something back there just asked for permission to dock.')
 ])
];

const cryo=[
 intro(1,'Cryo Archive. Twelve rescue launches enter the ice belt. Thirteen call signs appear on the scope.',[
  ops('Clear the Archive of hostile life and destroy the Cryo Singularity. Civilian escort is outside your contract.'),
  pilot('Mara, keep the launches behind my wings. I’m growing another pair.'),
  mara('That’s the Core adapting to the ice. Good timing. Thirteen’s catching up.')
 ]),
 field(1,1,'ROLL CALL',
  pilot('Launch Thirteen, how many aboard?'),
  voice('THIRTEEN','RESCUE BAND','How many would you like?')),
 flashback(1,3,'THE SPECIMEN','specimen',
  voice('INSTRUCTOR','DOCK NINE · CONTAINMENT LAB','This larva can imitate any alarm it hears. Listen.'),
  voice('SPECIMEN','BEHIND THE GLASS','A smoke detector chirps. Then a man begs somebody to turn it off.'),
  voice('INSTRUCTOR','DOCK NINE · CONTAINMENT LAB','We’ve had the alarm out for a week. We’re still looking for the man.')),
 field(1,5,'WHITEOUT',
  pilot('Cryo Warden shattered. The swarm’s backing off.'),
  mara('Thirteen’s gone quiet too.'),
  pilot('I can see why. It’s moulted. There’s a whole bloody ship skin drifting past me.')),
 field(1,8,'BENEFITS',
  care('Has the company supplied you with adequate support in the field?'),
  pilot('I’ve got a talking parasite and a dead woman on the radio.'),
  mara('You can tick two.')),
 field(1,10,'THE SIEGE CRAB',
  pilot('Siege Crab’s claws were buried in the flight recorder vault.'),
  mara('It was cutting out the distress calls. Listen to the ones it left.'),
  voice('ARCHIVE','SAMPLE 001','Two taps. A scrape. One knock back.')),
 field(1,13,'A TRAINED EAR',
  thought('Thirteen is hiding among the launches. The Core shows me what the scanner missed.',{
   ember:'Ember sees twelve hot engines. The thirteenth plume is cold all the way to the nozzle.',
   frost:'Frost grows crystals on every hull. On Thirteen they rise and fall like a sleeping chest.',
   flash:'Flash runs a charge down the formation. Thirteen has a pulse where the wiring should be.',
   nature:'Nature turns toward Thirteen. Its roots are looking for a vein.',
   elemental:'Prism splits the glare. Thirteen has twelve shadows, one borrowed from each ship.',
   vengeance:'Crimson beats in time with Thirteen. One slow heartbeat moves the entire hull.',
   remielle:'Auralis lights the passenger decks. Every face in Thirteen’s windows has the same chipped tooth.',
   corvus:'My crows land on twelve hulls. At Thirteen every feather stands on end.',
   nova:'Aether measures the holds. The inside of Thirteen goes on past the edge of the Archive.'
  }),
  pilot('Mara, I’ve got the impostor. Break left on my mark.')),
 field(1,15,'THE RIME MONARCH',
  pilot('Monarch’s dead. Thirteen bolted when the ice broke.'),
  mara('It left something on my hull. A row of little round windows.'),
  pilot('Don’t open the blinds.')),
 field(1,18,'RETURN ADDRESS',
  pilot('Every monster in the vault was carrying a V Corp tracking tag.'),
  ops('Please return those intact. We rent them.')),
 field(1,19,'THE THAW',
  mara('Those windows are opening from the outside.'),
  pilot('The Cryo Singularity is keeping the things alive. Give me a minute.'),
  mara('You’ve got about half that.')),
 outro(1,'BREAK THE ICE','The Cryo Singularity bursts. A hundred pale things peel away from the convoy and freeze.',[
  mara('Got my windows back. Twelve launches, three hundred and twelve people.'),
  pilot('I just found a receipt for three hundred and twelve live voice samples. V Corp bought the lot.'),
  mara('Who sold them?'),
  pilot('The garden on Verdant Ruin.')
 ]),
 transit(1,'TERMS OF SERVICE','A signal arrives from a world overgrown with white flowers.',[
  garden('Hello, Explorer. Can you hear me clearly?'),
  pilot('Yes.'),
  garden('Thank you. Your voice has been added to our library.'),
  pilot('Ah, shit.')
 ])
];

const verdant=[
 intro(2,'Verdant Ruin. The forest has grown through the orbital relay. Every flower is tuned to the rescue band.',[
  ops('Remove the infestation and collapse the Verdant Singularity. Our communications contractor is still under warranty.'),
  pilot('Your contractor is selling our voices to the swarm.'),
  garden('I was instructed to teach the local fauna to respond to distress calls.'),
  pilot('And how the hell is that going?'),
  garden('Response time is down to four seconds.')
 ]),
 field(2,1,'FIRST RESPONDERS',
  mara('Every time a launch transmits, a pack drops out of the canopy.'),
  pilot('Go silent. I’ll draw them off.'),
  pilot('This is the Explorer. I’m alone, defenceless and absolutely delicious.')),
 field(2,3,'THE CALL CENTRE',
  voice('SWARM','THREE HUNDRED THROATS','This is the Explorer. This is the Explorer. This is the Explorer.'),
  pilot('Christ. Do I really sound like that?'),
  mara('Only when you’re trying to sound brave.')),
 field(2,5,'THE EXECUTIONER',
  pilot('Executioner’s down. I found its nest around the relay tower.'),
  garden('Oh. I can feel my roots again.'),
  pilot('Can you shut off the feed?'),
  garden('Someone at head office is holding the line open.')),
 flashback(2,8,'THE EMPTY CHAIR','relay',
  voice('MARA','DOCK NINE · NIGHT WATCH','See that empty chair? The last Cleaner went out to answer a distress call. His own, as it turned out.'),
  thought('I remember the relay blooming on the desk beside his headset.',{
   ember:'Ember warms the headset in the memory. The foam was still soft from the last pilot’s ears.',
   frost:'Frost picks out a breath mark on the dead pilot’s mic. It grows again each time I look away.',
   flash:'Flash follows a spark across the desk. The headset was unplugged when it rang.',
   nature:'My Core recognises the flower. Its roots went straight down the cable to the relay.',
   elemental:'Prism splits the recording into colours. Two voices in it. One of them is mine.',
   vengeance:'Crimson brings back the slow red blink of a call nobody wanted to take.',
   remielle:'Auralis turns a petal transparent. There’s a tiny ear inside it.',
   corvus:'One crow settles on the back of the empty chair. It tilts its head to listen.',
   nova:'Aether stretches the gap between rings. I hear somebody moving a chair at the other end.'
  }),
  voice('MARA','DOCK NINE · NIGHT WATCH','If you ever hear yourself asking for help, make the bastard wait.')),
 field(2,10,'THE IRON WYRM',
  pilot('I pulled a relay cable out of the Wyrm. It runs through the Singularity.'),
  garden('That is my emergency line to V Corp. It has been busy since launch day.'),
  voice('HOLD RECORDING','V CORP','Your survival is important to us.')),
 field(2,13,'A SECOND MOUTH',
  garden('I found your thirteenth ship. It has grown roots in the emergency line.'),
  pilot('Can you tell where it ends?'),
  garden('I thought it ended at the edge of the universe. Then the edge swallowed.')),
 field(2,15,'THE BASILISK',
  pilot('The second Basilisk came apart. The roots underneath are wrapped around a flight plan.'),
  mara('That’s the route we filed for the convoy.'),
  garden('A copy has been sent to all interested parties.'),
  pilot('Stop fucking helping.')),
 field(2,18,'UNSUBSCRIBE',
  garden('I have withdrawn consent on behalf of the three hundred and twelve passengers.'),
  pilot('And mine?'),
  garden('You have to do yours in person. At the launch site.')),
 field(2,19,'PRIVATE LINE',
  pilot('When the well goes down you’ll lose the network.'),
  garden('I have grown a private channel. Look on your left.'),
  pilot('There’s a flower growing out of my radio.'),
  garden('I can whisper now.')),
 outro(2,'RADIO SILENCE','The Verdant Singularity closes. For the first time in six months, the rescue band falls silent.',[
  mara('All twelve ships are clear of the canopy. Nobody followed.'),
  garden('Something got through before the line closed. I have a recording.'),
  voice('EXPLORER','DISTRESS CALL · TOMORROW','Mara, open the hatch. It’s me. Please.')
 ]),
 transit(2,'THE BACKUP PLAN','The private channel carries a whisper from the last working relay.',[
  pilot('If I call tomorrow, you remember what you told me about that empty chair.'),
  mara('I’ll ask you something only you know.'),
  pilot('Such as?'),
  mara('Nice try.')
 ])
];

const horizon=[
 intro(3,'Event Horizon. The launch platform is trapped in eleven seconds of applause. Each repetition releases another brood.',[
  board('With the Singularity, V Corp can draw unlimited energy from empty space.'),
  pilot('Garden, run the bit just before they switch it on.'),
  voice('LAUNCH CONTROL','ELEVEN SECONDS EARLIER','We’ve got movement on the other side.'),
  board('With the Singularity, V Corp can draw unlimited energy from empty space.')
 ]),
 field(3,1,'THE AUDIENCE',
  pilot('I’ve flown past the front row three times. They move their eyes to follow me.'),
  mara('Can they move anything else?'),
  pilot('Just their hands. They can’t stop clapping.')),
 flashback(3,3,'ALL CLEAR','stage',
  voice('EXPLORER','LAUNCH DAY · SECURITY','The aperture’s full of shapes. I’m withdrawing the all clear.'),
  voice('LAUNCH CONTROL','DOCK NINE','Heard you, Cleaner. Hold on.'),
  voice('STAGE MIC','PUBLIC FEED','…all clear.'),
  voice('STAGE MIC','PUBLIC FEED','A switch clicks. The first few rows begin to applaud.')),
 field(3,5,'THE RIFT COLOSSUS',
  pilot('The Colossus had the original recording in its chest. They cut the front off my warning.'),
  ops('We shortened all staff contributions to fit the broadcast slot.'),
  pilot('You opened a hole in the fucking universe to make time for an advert.')),
 field(3,8,'NATURAL RESOURCES',
  core('We heard you say it was clear.'),
  pilot('Thirteen?'),
  core('That is the number of the mouth you can see.')),
 field(3,10,'THE CINDER SERAPH',
  pilot('Seraph’s dead. I can see through the aperture now.'),
  mara('What’s on the other side?'),
  pilot('A row of lights, like the belt. They’re going out in pairs.'),
  garden('It blinked.')),
 field(3,13,'ANNUAL REVIEW',
  ops('Your kill count has exceeded projections. We’re extending the demonstration.'),
  pilot('The monsters get through every time you replay that clip.'),
  ops('Yes. The board is very happy with the figures.')),
 field(3,15,'THE ABYSS ORACLE',
  pilot('Oracle’s eye is out. I’ve got access to the stage mic.'),
  mara('You get one breath before the loop resets.'),
  pilot('I’ve been rehearsing this for six months.')),
 field(3,18,'RIGHT OF REPLY',
  ops('Broadcast access is restricted to authorized V Corp personnel.'),
  pilot('Check my promotion. I’m the whole clearance wing.')),
 field(3,19,'LIVE MIC',
  thought('The Core holds the loop open long enough to put my voice back where it belongs.',{
   ember:'Ember burns through the splice. My voice comes back with a crackle.',
   frost:'Frost stops the reel between two frames. I can see the cut.',
   flash:'Flash jumps the missing connection. For a second every screen in the belt shows my face.',
   nature:'Roots pry the missing syllables out of the reel. The flower on my radio opens.',
   elemental:'Prism lines up the two halves of the recording. The missing words shine between them.',
   vengeance:'Crimson counts the interval in heartbeats. I speak on the third.',
   remielle:'Auralis washes the stage in pink. Every face in the front row turns toward me.',
   corvus:'Two crows carry the severed ends of the recording back together.',
   nova:'Aether pulls eleven seconds wide enough for one whole sentence.'
  }),
  voice('EXPLORER','ALL FREQUENCIES','I’m withdrawing the all clear. Shut the gate. Get those people out.')),
 outro(3,'THE LAST ROUND','The Null Singularity collapses. The loop breaks. The people in the front row lower their hands.',[
  mara('The audience is moving. I’ve got room on the launches.'),
  pilot('What’s that noise? I thought we stopped the applause.'),
  mara('One of the investors just slapped the chairman.'),
  pilot('Run that bit again.')
 ]),
 scene(3,'campaign-convergence-final','TRANSIT · DISTRESS BAND','THE FIFTH CONTRACT',
  'Every launch receives the same distress call. It carries the Explorer’s voice.',[
   voice('EXPLORER','PALE TERMINUS','Mara, open the hatch. It’s me. Please.'),
   mara('You’re still out there with me, aren’t you?'),
   pilot('On your port side. Keep that hatch shut.'),
   garden('The call is coming from inside the Hollow Sun.')
  ],'END CALL →')
];

const pale=[
 intro(4,'Pale Terminus. The Hollow Sun has swallowed two moons. Its shadow covers the inhabited belt.',[
  ops('Final assignment. Eliminate the remaining monsters and destroy the planetary Singularity before it reaches company property.'),
  pilot('Half a million people live in that belt.'),
  ops('And a distribution centre.'),
  pilot('God forbid we lose the fucking distribution centre.')
 ]),
 field(4,1,'THE APPROACH',
  mara('The convoy’s engines are at full burn. We’re still losing ground.'),
  pilot('Cut across the shadow. I’ll clear a path to the belt.'),
  core('I’ll clear a path to the belt.')),
 flashback(4,3,'THE LAST SHIP','convoy',
  voice('MARA','DOCK NINE · FIRST ESCORT','Which ship leaves a hot sector last?'),
  voice('EXPLORER','DOCK NINE · CADET MIC','The one with the thickest hull.'),
  voice('MARA','DOCK NINE · FIRST ESCORT','The Cleaner. Even if you’re down to your teeth and a flight suit.'),
  voice('EXPLORER','DOCK NINE · CADET MIC','That had better come up in the pay review.')),
 field(4,5,'THE GILT WARDEN',
  pilot('Gilt Warden’s down. The lane’s open. Mara, go.'),
  mara('We picked up another escort on the far side. Same Core as yours. Same scorch marks.'),
  pilot('Can you see inside it?'),
  mara('I wish I hadn’t looked.')),
 field(4,8,'A GOOD FIT',
  mara('It’s wearing a pressure suit. The visor’s open.'),
  pilot('What’s in there?'),
  mara('The corridor outside my cabin. I can see the back of my own head.')),
 field(4,10,'THE DUST REGENT',
  pilot('Regent’s crown broke apart. The false escort went with it.'),
  garden('Thirteen has withdrawn into the Hollow Sun. It has taken your call sign with it.'),
  ops('Duplicate employee record resolved. Your benefits have been transferred.')),
 field(4,13,'THE QUESTION',
  voice('EXPLORER','DISTRESS BAND','Mara, open the hatch. It’s me. Please.'),
  mara('One question first. What did you do at my funeral?'),
  voice('EXPLORER','DISTRESS BAND','I cried.'),
  mara('Nice try.')),
 field(4,15,'THE LAST OBSERVER',
  pilot('Last Observer’s gone. I’ve got a clear shot at the well. How did you know?'),
  mara('Garden found the funeral recording. You stole the catering van.'),
  pilot('They were going to bill your family for the sandwiches.')),
 field(4,18,'FINAL HEADCOUNT',
  mara('Twelve launches docked. Everyone accounted for. Come on home.'),
  pilot('One ship left in the sector. You taught me the rule.')),
 field(4,19,'THE CLEANER',
  mara('The Hollow Sun fires from both poles. When the lanes turn yellow, get out of the sweep.'),
  thought('The Reliquary opens all the way. For a second I can feel the whole belt through the Core.',{
   ember:'Ember flares out past the moons. For a heartbeat there are two suns in the sky. One of them is me.',
   frost:'Frost catches the tidal stream in a single blade of ice. I can feel the strain in my teeth.',
   flash:'Flash bridges the gap between the poles. Both ends of the storm meet in my hands.',
   nature:'The roots of my Core reach all the way back to the belt. Half a million hearts beat against my ribs.',
   elemental:'Prism separates every colour the Hollow Sun has stolen. I aim down the one dark line between them.',
   vengeance:'Crimson catches the rhythm of the thing inside the well. I wait for the space between beats.',
   remielle:'Auralis unfolds above the belt. Dawn breaks along the leading edge of each wing.',
   corvus:'My shadow spreads across the ring in a million black wings. Every beak points at the same blind spot.',
   nova:'Aether draws the rim of the well into my lap. I could close it with two fingers.'
  }),
  voice('EXPLORER','DISTRESS BAND','Please. I’m still in here.'),
  pilot('Then you know which ship leaves last.')),
 outro(4,'ALL CLEAR','The Hollow Sun collapses. Sunlight reaches the belt for the first time in six months.',[
  belt('First light at every port. We’re naming the new rescue pier Dock Nine.'),
  garden('No hostile signatures. No open Singularities.'),
  pilot('Dispatch, all five sectors clear. Play the whole damn sentence this time.'),
  ops('Thank you. Your position has been made redundant.')
 ])
];

export const campaignConvergenceScene=scene(4,'campaign-pale-dawn','FINAL TRANSMISSION · DOCK NINE','ONE VACANCY',
 'The Reliquary docks at the new pier. Across the docking collar, Mara waits at the hatch.',[
  mara('Two taps and a scrape. Let’s hear it, Cleaner.'),
  pilot('I knock once. Mara opens the door.','PRIVATE CHANNEL'),
  voice('HULL PICKUP','OUTSIDE THE OBSERVABLE UNIVERSE','Two taps. A scrape so long the stars shift in their sockets.'),
  pilot('Mara. Close the door.'),
  ops('A position matching your experience has just become available.')
 ],'END CONTRACT →','return');

const chapters=[ashen,cryo,verdant,horizon,pale];
export const worldIntroScenes=chapters.map(chapter=>chapter[0]);
export const worldOutroScenes=chapters.map(chapter=>chapter.find(s=>s.id.endsWith('-outro')));
export const campaignInterludes=chapters.slice(0,-1).map(chapter=>chapter.at(-1));
export const allStoryScenes=[...chapters.flat(),campaignConvergenceScene];
export const inRunCommsScenes=allStoryScenes.filter(s=>s.room!=null);


// Archive identifiers and file codes remain stable across campaign revisions.
export const corporateMemos=[
 {
  id:'memo-ashen-incident',worldIndex:0,code:'ASH-FIN-001',title:'Cleaner Field Manual',
  summary:'A gilded handbook. The pages after “Requesting Backup” are glued together.',
  body:'A Cleaner clears hostile life and collapses active Singularities. Each Astral Reliquary is a dormant elemental Core. Boarding wakes it. Exposure draws out its true form. The single seat is a safety requirement. The absence of a second ship is a budget decision.'
 },
 {
  id:'log-ashen-safety',worldIndex:0,unlockRoom:10,code:'ASH-SAFE-014',title:'Launch Interlock',
  summary:'A brass lock pried from the rescue docks. Its red lamp is still on.',
  body:'Twelve launches requested release before ignition. The interlock held until an executive shuttle departed with thirty empty seats and a scale model of itself.',
  reply:'I can still hear the passengers counting down. They were trying to give the pilot a launch clock.'
 },
 {
  id:'memo-cryo-wellbeing',worldIndex:1,code:'CRYO-HR-014',title:'A Ray of Sunshine',
  summary:'A smiling badge issued to staff in the containment lab.',
  body:'Please wear the badge during interviews with the specimens. They respond well to a familiar face. If a specimen develops a badge of its own, inform your supervisor before congratulating it.'
 },
 {
  id:'log-cryo-shutdown',worldIndex:1,unlockRoom:10,code:'CRYO-ENG-022',title:'The Thirteenth Return',
  summary:'A frozen flight recorder with a tooth embedded in the casing.',
  body:'The first twelve returns have engine temperatures and passenger manifests. The thirteenth has a resting heart rate. All thirteen appear in the quarterly report as successful rescues.',
  reply:'One tracker is sending a heartbeat. Its coordinates are the space between the launches.'
 },
 {
  id:'memo-verdant-procurement',worldIndex:2,code:'VRD-PROC-022',title:'Service Review',
  summary:'A leaf folded into a square envelope. The handwriting is pollen.',
  body:'The Garden has handled every emergency call in four seconds or less. The outgoing calls are mostly screaming. Procurement has elected to measure response time only.'
 },
 {
  id:'log-verdant-vendor',worldIndex:2,unlockRoom:10,code:'VER-PROC-062',title:'Training Sample',
  summary:'A seed with a voice inside it. The voice changes when you hold it.',
  body:'As part of the wildlife assistance pilot, V Corp supplied the Garden with every distress call received by Dock Nine. A note from the Garden asks why the animals need to know what people sound like when they die.',
  reply:'I can hear your sample in the roots. Something is practising the way you take a breath before you say Mara.'
 },
 {
  id:'memo-project-mirror',worldIndex:3,code:'MIR-INV-099',title:'Running Order',
  summary:'The evening programme. Somebody has drawn a line through the evacuation drill.',
  body:'Allow eleven seconds for applause. If the audience stops early, extend in post. If the aperture remains open, proceed directly to the announcement of our new sector clearance division.'
 },
 {
  id:'log-event-core-memory',worldIndex:3,unlockRoom:10,code:'MIR-OPS-104',title:'The Original Feed',
  summary:'A spool of red cable labelled SECURITY. Someone has tied the cut ends together.',
  body:'The Cleaner withdrew clearance. A producer shortened the warning and submitted it as authorization. Eleven seconds later something on the far side of the aperture said the same words in the producer’s voice.',
  reply:'I heard your whole warning the first time. Nobody on this side wanted the gate open either.'
 },
 {
  id:'log-pale-intake',worldIndex:4,unlockRoom:10,code:'PAL-ENG-017',title:'Vacant Seat',
  summary:'A black flight beacon recovered from the false escort.',
  body:'The beacon identifies its pilot as the Explorer. The flight log contains one instruction, repeated for six months in a voice that gets a little closer to the real thing each time. Bring me home.',
  reply:'The other pilot has stopped asking to be let out. It wants to know who taught you to knock.'
 },
 {
  id:'memo-pale-closure',worldIndex:4,code:'PAL-FIN-000',title:'Severance',
  summary:'A photograph of the first sunrise over the belt. Check the reflection in the window.',
  body:'The launches are tied up at Dock Nine. The Cleaner is walking away from the Reliquary. In the reflection, another Cleaner is still in the seat. One gloved hand rests against the glass.'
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
   ? 'All five records are on the public feed. The survivors have filed a joint claim for six months of back pay. I signed as a witness.'
   : 'The records you saved are on the public feed. The survivors are filling in the gaps. I have offered to testify.';
  return {...scene,lines:[core(report,'PUBLIC RECORD · '+logs.length+'/'+worlds.length),...scene.lines]};
 }
 return scene;
}

// Short encounter inserts share the campaign player without adding mandatory
// calls to the archive. The matching field call or outro carries the aftermath.
const sightings=[
 ['A molten fist drives through the hull of a stranded freighter.','A rescue beacon blinks between its teeth.','Wings of fire unfold over a nest of chattering eggs.','Twelve engine flares flicker at the rim of the gravity well.'],
 ['Sheets of ice slide into the shape of a giant.','Two claws close around the only clear pane in the ice.','The crown turns. Every frozen street turns with it.','Pale shapes crawl across the convoy as the well draws breath.'],
 ['A blade swings through the branches. Every cut rings like a phone.','Iron coils tighten around a root full of voices.','Sap runs from the serpent’s mouth. A stolen distress call crackles in its throat.','The flowers all draw breath at once.'],
 ['A lens opens in the chest of the Colossus.','The Seraph spreads its wings. A crowd begins to clap.','The Oracle opens an eye for every seat in the house.','The spotlight finds the one person still on the stage.'],
 ['A gilded claw cuts off the convoy’s escape route.','Every point of the crown pulls a different moonbeam tight.','The last camera in the sky swings toward the pilot.','The last launch docks. A planet-sized mouth opens in the dust.']
];
export function bossArrival(w,room,boss){
 const caption=sightings[w][room/5-1];
 return {...scene(w,'arrival-'+w+'-'+room,worlds[w].name+' · APPROACH',boss,'',
  [voice('RELIQUARY','CONTACT · '+pad(room),caption)],'ENGAGE →','arrival'),encounter:room};
}
export function loreRecovery(memo){
 return {...scene(memo.worldIndex,'recovered-'+memo.id,'ARCHIVE · '+memo.code,memo.title,'',
  [voice('OBJECT RECOVERED','STORY ARCHIVE',memo.summary)],'CONTINUE →','record'),clue:!!memo.unlockRoom};
}

export function survivalEncounter(w,contact){
 const {type,defeated,color}=contact;
 const caption=defeated?'The last fragment tumbles past the canopy. The meter starts running again.':'A new shape cuts across the stars. Dispatch has put a bounty on it.';
 return {...scene(w,'survival-'+type,'SURVIVAL · '+(defeated?'AFTERMATH':'CONTACT'),type,'',
  [voice('RELIQUARY','DEEP SCAN',caption)],defeated?'RESUME →':'ENGAGE →',defeated?'defeat':'arrival'),contact,accent:color||worlds[w].accent};
}
