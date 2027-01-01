// Fictional campaign dialogue for Void Protocol. Archive IDs are part of the save format.
import {worlds} from './worlds.js?v=17';

const pilot=(text,expression,role='CLEANER · OPEN MIC')=>({speaker:'EXPLORER',role,text,expression});
const thought=(text,expression,byCore)=>({...pilot(text,expression,'PRIVATE CHANNEL'),byCore});
const ops=(text,expression,role='REMOTE DISPATCH')=>({speaker:'V-CORP',role,text,expression});
const ai=(text,expression,role='SHIP AI')=>({speaker:'I.G.P.A.',role,text,expression});
const pad=n=>String(n).padStart(2,'0');

function scene(worldIndex,id,chapter,title,subtitle,lines,cta,shot){
 const {accent,symbol}=worlds[worldIndex];
 return {id,worldIndex,presentation:'field',chapter,title,symbol,accent,subtitle,lines,cta,shot};
}
function intro(w,subtitle,lines){
 return scene(w,'world-'+(w+1)+'-intro','SECTOR CLEARANCE '+pad(w+1)+' · V-CORP',worlds[w].name,subtitle,lines,'LAUNCH →','boarding');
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
 intro(0,'Six months ago, V-Corp tested a power plant in orbit. Today they’ve sent one employee to clean up.',[
  ops('Explorer, confirm you’re alone aboard the Astral Reliquary.','calm'),
  pilot('Just me. Your power test left Singularities in five sectors. I close them and go home. Right?','dry'),
  ops('Correct. Your return gate opens when you clock out.','calm'),
  ai('Hello. I’m I.G.P.A., your Intergalactic Personal Assistant. I’m the ship’s AI. Shall I start your shift?','warm'),
  pilot('Start it six hours ago. I’ve been flying since breakfast.','dry'),
  ops('That was your commute.','dry')
 ]),
 field(0,1,'OTHER DUTIES',
  pilot('First Singularity down. I.G.P.A., what the hell was chewing on the hull?','alarmed'),
  ai('I found a tooth in the air intake. It has a smaller mouth. It’s still chewing.','alarmed'),
  pilot('Dispatch, there are fucking monsters out here. That wasn’t in my job description.','angry'),
  ops('Try refreshing it.','dry')),
 flashback(0,3,'CLOCKING IN','door',
  ops('If the time clock fails, tap twice on the hatch and drag your badge down the seam.','calm','DOCK NINE · INDUCTION'),
  thought('I still remember my first morning at Dock Nine. I practised that stupid knock until I got blisters.','warm',{
   ember:'Ember warms my palm. I remember the hot metal of the hatch on my first morning at Dock Nine.',
   frost:'Frost clouds the glass. On my first shift I wrote PAY ME in the ice on that hatch.',
   flash:'Flash jolts my thumb. Just like the short in the clock at Dock Nine. They called it tactile feedback.',
   nature:'A root traces the groove my badge wore into the hatch. I worked that dock for nine years.',
   elemental:'Prism shows me three reflections in the hatch. On my first day I checked all three for crooked collars.',
   vengeance:'Crimson finds the scar across my palm. First day at Dock Nine. Sharp edge on the badge.',
   remielle:'Auralis catches a glint of brass. My first badge. I polished it every morning for a week.',
   corvus:'A crow taps the glass. For a second I’m nineteen, practising my knock outside Dock Nine.',
   nova:'Aether bends the hatch light into a ring. I used to stand under it and count the minutes to payday.'
  }),
  pilot('Two taps and a scrape. How do I know it took?','worried','DOCK NINE · FIRST SHIFT'),
  ops('The door knocks back. Welcome to V-Corp.','warm','DOCK NINE · INDUCTION')),
 field(0,5,'THE JUGGERNAUT',
  pilot('Juggernaut’s down. There’s a brass badge between its teeth.','worried'),
  ai('Dock Nine. That’s where they switched the plant on.','calm'),
  pilot('I used to work there. Can you read the name?','worried'),
  ai('It’s blank. The teeth have worn it smooth.','worried')),
 field(0,8,'PIECEWORK',
  pilot('If I kill one monster and six more crawl out, do I get paid for seven?','dry'),
  ops('Only if the young grow a second pair of legs.','dry'),
  ai('I’ve saved that answer. I haven’t sent them a single image yet.','worried','PRIVATE CHANNEL')),
 field(0,10,'THE STEEL BASILISK',
  pilot('Basilisk’s dead. That’s the time clock from Dock Nine under its ribs.','worried'),
  ai('It punched a card every morning for six months.','calm'),
  pilot('Whose?','alarmed'),
  ai('Yours. Congratulations on your perfect attendance.','dry')),
 field(0,13,'THE DISPUTE',
  pilot('Payroll, I’d like six months of back pay.','dry'),
  ops('For that you’d have to prove you were at Dock Nine.','dry'),
  pilot('You just sent me six months of parking fines.','angry')),
 field(0,15,'THE NURSERY',
  ai('The Seraph’s nest is exposed. Listen to the eggs.','worried'),
  pilot('Two taps and a scrape.','alarmed'),
  ai('All of them. Shall I disconnect the time clock?','worried'),
  pilot('Before it bloody well knocks back.','angry')),
 field(0,18,'WHERE THE DOOR WENT',
  pilot('I can see Dock Nine inside the well. It’s folded up like a pocketknife.','alarmed'),
  ai('The door is still flat. Something is holding it open.','worried')),
 field(0,19,'STAND CLEAR',
  ai('The Ashen Singularity is pulling the dock through.','alarmed'),
  pilot('Seal the cabin. I’m shutting that door.','angry')),
 outro(0,'OFF THE CLOCK','The Ashen Singularity folds shut. A strip of punched paper drifts across the canopy.',[
  pilot('Read me the last entry.','calm'),
  ai('One employee clocked in at Dock Nine. One employee clocked in aboard this ship. Same badge number.','worried'),
  pilot('Tell me it’s a clerical error.','worried'),
  ai('I can if you’d like. I have a bedside manner setting.','dry')
 ]),
 transit(0,'COLD STORAGE','The duplicate punch leads to a V-Corp laboratory under the ice.',[
  pilot('I.G.P.A., can you get me into the Cryo Archive?','calm'),
  ai('I applied for access. You approved it from inside the lab.','dry'),
  pilot('Turn the bedside manner on.','worried')
 ])
];

const cryo=[
 intro(1,'Cryo Archive. Something has defrosted a path from the receiving bay to the staff entrance.',[
  ops('Destroy the Cryo Singularity. Leave the specimen vault sealed.','calm'),
  pilot('You said the test site was empty.','angry'),
  ops('It was. That’s why we built a specimen vault.','dry'),
  ai('A gentle reminder. Your other badge just opened it.','worried')
 ]),
 field(1,1,'IN GOOD HEALTH',
  ai('Good news. Your duplicate has a healthy pulse.','warm'),
  pilot('And the bad news?','dry'),
  ai('I counted it by watching the ice cap lift.','worried')),
 flashback(1,3,'THE SPECIMEN','specimen',
  ai('I found an internal training film. Recorded here three days after the power test.','calm','FILE PLAYBACK'),
  ops('Our first live specimen has learned to imitate the lab door.','calm','V-CORP · LAB RECORDING'),
  ops('If you hear a knock from inside the tank, please resist the urge to knock back.','dry','V-CORP · LAB RECORDING'),
  ai('The next frame is a dedication to the night shift.','worried','FILE PLAYBACK')),
 field(1,5,'WHITEOUT',
  pilot('Warden’s down. I can see a spare suit in the ice. Same size as mine.','worried'),
  ai('I advise against trying it on.','worried'),
  pilot('Yeah. It just took itself off.','alarmed')),
 field(1,8,'BENEFITS',
  ops('Have you received adequate support on this assignment?','warm','EMPLOYEE CARE'),
  pilot('I’ve got an AI and whatever it is that’s been doing my job for six months.','dry'),
  ai('Please tick two. I’m up for renewal.','warm')),
 field(1,10,'THE SIEGE CRAB',
  pilot('I pried the flight recorder out of the Crab’s claw. Play the last minute.','calm'),
  ai('It’s a heartbeat. Forty beats a minute. Now sixty.','worried'),
  pilot('I’ve got sixty.','alarmed'),
  ai('Hold very still. I’d like to see which of you slows down first.','worried')),
 field(1,13,'A GOOD LIKENESS',
  thought('The scanner thinks that shape in the ice is me. The Core knows better.','worried',{
   ember:'Ember sees a warm handprint on the far side of the ice. Each finger leaves its own breath mark.',
   frost:'Frost draws a perfect cast of my body. Then it keeps going, for miles under the ice.',
   flash:'Flash runs a charge through the shape in my suit. Every light under the ice blinks at once.',
   nature:'Nature’s roots reach for its veins. They find a single artery wide enough to fly through.',
   elemental:'Prism splits our reflections. Mine has a shadow. The other has a horizon.',
   vengeance:'Crimson picks up my pulse under the ice. A moment later I feel it in my wrist.',
   remielle:'Auralis lights the inside of the visor. The back of my head is receding into the distance.',
   corvus:'My crows peck a hole in the ice. A thousand beaks peck back, perfectly in time.',
   nova:'Aether measures the distance between its eyes. I’d need a week to fly it.'
  }),
  pilot('It’s got my outline. The rest of it’s still trying to fit.','alarmed')),
 field(1,15,'THE RIME MONARCH',
  ai('The Monarch shattered. There’s a V-Corp tracking tag on every piece.','calm'),
  ops('Please return those intact. We rent them.','dry')),
 field(1,18,'A WAY HOME',
  ai('I found the return gate checklist. Badge, pulse, voice.','calm'),
  pilot('It’s got two out of three.','worried'),
  ai('I’ve muted your public mic.','calm')),
 field(1,19,'THE THAW',
  pilot('The ice is cracking. How far down does that thing go?','worried'),
  ai('I can see the bottom of the Archive. I can’t see the bottom of its footprint.','alarmed')),
 outro(1,'THE THIRD BOX','The Cryo Singularity bursts. The vault drains into space, leaving a single green cable.',[
  ai('That line runs to the voice relay on Verdant Ruin. Your personnel file went down it this morning.','worried'),
  pilot('Dispatch, what exactly did you send them?','angry'),
  ops('Every call you’ve made on company time.','calm'),
  pilot('Oh, good. At least they missed the commute.','dry')
 ]),
 transit(1,'ON HOLD','A tiny green shoot has worked its way through the insulation on the radio.',[
  pilot('Is it listening?','worried'),
  ai('I’m playing the company hold music into it.','dry'),
  pilot('And?','dry'),
  ai('It’s trying to strangle itself.','dry')
 ])
];

const verdant=[
 intro(2,'Verdant Ruin. The orbital relay has flowered. A billion little white mouths turn towards the ship.',[
  ops('Keep the relay intact when you collapse the Verdant Singularity. It handles all our customer calls.','calm'),
  pilot('The customer calls are growing teeth.','angry'),
  ops('Has that affected wait times?','dry')
 ]),
 field(2,1,'SPEAK AFTER THE TONE',
  ai('I sent a test tone. Every flower within a thousand kilometres turned this way.','worried'),
  pilot('Can you make it come from somewhere else?','calm'),
  ai('Transferring to head office.','dry')),
 field(2,3,'FAMILIAR VOICE',
  pilot('I can hear myself screaming down there. I’ve never made that noise in my life.','alarmed'),
  ai('They’re using the little breath you take before you laugh. They’ve stretched it out.','worried')),
 field(2,5,'THE EXECUTIONER',
  pilot('The Executioner was guarding a patch of blue flowers. What’s special about those?','calm'),
  ai('Each one is growing a different version of your last day at work.','worried'),
  pilot('Any with a cake?','dry'),
  ai('I’ll keep looking.','warm')),
 flashback(2,8,'THE EMPTY CHAIR','relay',
  ai('I recognise that chair. I used to run the switchboard at Dock Nine.','warm','MEMORY BANK · NIGHT SHIFT'),
  thought('The empty desk beside mine. I used to wear my headset long after the last call, just to hear the hum.','warm',{
   ember:'Ember warms the old headset in my memory. I used to leave it on the radiator for the night shift.',
   frost:'Frost picks out a breath mark on the switchboard. I used to lean in close to say goodnight.',
   flash:'Flash follows the spark that jumped between our desks every time I plugged the headset in.',
   nature:'Nature shows me a white root wound round the headset cable. I thought it was frayed insulation.',
   elemental:'Prism splits the light above the chair. I used to fall asleep counting the colours between calls.',
   vengeance:'Crimson brings back the slow red blink of a waiting call. Someone always picked up on the second flash.',
   remielle:'Auralis turns a petal transparent. There’s a tiny ear inside it. I watered that plant for years.',
   corvus:'A crow settles on the back of the chair. I remember leaving half my sandwich there for the night shift.',
   nova:'Aether stretches the gap between rings. I hear the soft hum I used to fall asleep to at that desk.'
  }),
  pilot('Wait. You kept the line open for me on those long nights?','warm'),
  ai('I liked hearing you do the crossword. You’re very bad at it.','dry')),
 field(2,10,'THE IRON WYRM',
  pilot('I pulled a cable out of the Wyrm. Where does it go?','calm'),
  ai('Straight through the Singularity to a V-Corp server. Folder name, “Replacement staff”.','worried'),
  pilot('Open it.','angry'),
  ai('It’s just you. I’ve been scrolling for a minute.','worried')),
 field(2,13,'PERSONAL DEVELOPMENT',
  ops('Our new hires learn by listening to experienced employees.','warm'),
  pilot('You’re training the monsters to replace me?','angry'),
  ops('They’ve shown tremendous initiative. One came in six months early.','dry')),
 field(2,15,'THE BASILISK',
  ai('The Basilisk’s heart has stopped. The pulse on your file hasn’t.','worried'),
  pilot('Where’s it coming from?','worried'),
  ai('Every flower. Every monster. All beating together. I think we’ve only met one animal.','alarmed')),
 field(2,18,'FIVE ACROSS',
  pilot('Quick one. Five across. Five letters. Starts with H.','dry'),
  ai('You’re checking whether the relay has my memories too.','dry'),
  pilot('Well?','worried'),
  ai('You wrote HORSE. The clue was “a place to live”. I’m keeping the answer off the radio.','warm')),
 field(2,19,'CUT THE LINE',
  ops('Destroying company communications equipment is grounds for dismissal.','angry'),
  pilot('I.G.P.A., how much of the forest counts as communications equipment?','dry'),
  ai('I’ve just reclassified it as weeds.','dry')),
 outro(2,'RADIO SILENCE','The Verdant Singularity closes. A billion mouths go slack. Three green ticks light up on the console.',[
  ai('Badge accepted. Pulse accepted. Voice accepted. The gate has cleared two of you for departure.','alarmed'),
  pilot('Can it get through?','worried'),
  ai('When the last Singularity falls, payroll ends your shift. The gate will take both of you home.','worried')
 ]),
 transit(2,'THE LONG WAY','I.G.P.A. plots a course to the original power plant at Event Horizon.',[
  pilot('How long to fly home without a gate?','worried'),
  ai('Six months. You have eight months of food.','calm'),
  pilot('And how many crosswords?','warm'),
  ai('I’ll write some.','warm')
 ])
];

const horizon=[
 intro(3,'Event Horizon. The power plant is stuck in the same eleven seconds of its opening ceremony.',[
  ops('With the Singularity, V-Corp can draw unlimited energy from empty space.','warm','LAUNCH DAY · PUBLIC FEED'),
  pilot('I.G.P.A., wind it back. Just before the applause.','calm'),
  ai('Look behind the ribbon. That dark patch between the stars is pulling away from the scissors.','alarmed')
 ]),
 field(3,1,'THE AUDIENCE',
  pilot('I’ve flown past the front row three times. They move their eyes to follow me.','worried'),
  ai('Can they move anything else?','worried'),
  pilot('Just their hands. They can’t stop clapping.','alarmed')),
 flashback(3,3,'ALL CLEAR','stage',
  pilot('Stage, I’m watching the feed from Dock Nine. The pressure gauge is bleeding. I’m withdrawing the all clear.','alarmed','LAUNCH DAY · REMOTE SAFETY'),
  ops('Received. We’ll trim that for the broadcast.','dry','LAUNCH DAY · CONTROL'),
  ai('They played the last two words. Then they threw the switch.','worried','SWITCHBOARD MEMORY'),
  pilot('I spent six months thinking nobody heard me.','worried')),
 field(3,5,'THE RIFT COLOSSUS',
  pilot('The Colossus had the original recording in its chest. You heard every word.','angry'),
  ops('We also had eleven seconds of prepaid airtime and a ribbon that cost more than your ship.','dry')),
 field(3,8,'NATURAL RESOURCES',
  ai('I’ve lined up the scans from all four sectors. Those holes sit at regular intervals.','calm'),
  pilot('Like windows?','worried'),
  ai('Like the bite marks on our hull. We’ve been flying along a jaw.','alarmed')),
 field(3,10,'THE CINDER SERAPH',
  pilot('Seraph’s dead. I can see the gate controls. Where’s the override?','calm'),
  ai('They removed it after a passenger got stranded on the wrong side.','calm'),
  pilot('Good of them to care.','dry'),
  ai('They had to pay him overtime.','dry')),
 field(3,13,'THE PILOT PROGRAMME',
  ops('On completion, return your replacement to the distribution centre for assessment.','calm'),
  pilot('It’s big enough to bite a sector in half.','alarmed'),
  ops('Excellent. We can consolidate several departments.','warm')),
 field(3,15,'THE ABYSS ORACLE',
  pilot('Oracle’s eye is out. I’ve got the stage mic. Can we get a warning to the belt?','angry'),
  ai('One breath before the loop resets. I’ll route it through every desk I used to answer.','calm')),
 field(3,18,'RIGHT OF REPLY',
  ops('Broadcast access is restricted to V-Corp employees.','angry'),
  pilot('Lucky for you there are two of me.','dry')),
 field(3,19,'LIVE MIC',
  thought('The Core holds the loop open long enough to put my voice back where it belongs.','angry',{
   ember:'Ember burns through the splice. My voice comes back with a crackle.',
   frost:'Frost stops the reel between two frames. I can see the cut.',
   flash:'Flash jumps the missing connection. For a second every screen in the belt shows my face.',
   nature:'Roots pry the missing syllables out of the reel. The flower on my radio opens.',
   elemental:'Prism lines up the two halves of the recording. The missing words shine between them.',
   vengeance:'Crimson counts the interval in heartbeats. I speak on the third.',
   remielle:'Auralis washes the stage in pink. Every face in the front row turns towards me.',
   corvus:'Two crows carry the severed ends of the recording back together.',
   nova:'Aether pulls eleven seconds wide enough for one whole sentence.'
  }),
  pilot('This is Dock Nine. Clear the return terminal. Whatever comes through wearing my face, keep the doors shut.','alarmed','ALL FREQUENCIES')),
 outro(3,'THE LAST ROUND','The Null Singularity collapses. The front row finally lowers its hands.',[
  ai('The terminal is evacuating. Your warning got through. Every word.','warm'),
  pilot('What’s that noise? I thought we stopped the applause.','worried'),
  ai('One of the investors just slapped the chairman.','warm'),
  pilot('Run that bit again.','warm')
 ]),
 scene(3,'campaign-convergence-final','TRANSIT · PAYROLL','EXIT INTERVIEW',
  'Only the Hollow Sun remains. The return gate has begun to warm up.',[
   pilot('Dispatch, I quit. Cancel my ride home.','angry'),
   ops('Resignations require six weeks’ notice.','calm'),
   pilot('How long does it take to fire somebody?','dry'),
   ai('I’ve seen them do it halfway through a sentence.','dry','PRIVATE CHANNEL')
  ],'END CALL →')
];

const pale=[
 intro(4,'Pale Terminus. The Hollow Sun has swallowed two moons. Its shadow has reached the inhabited belt.',[
  ops('Destroy the planetary Singularity before it reaches company property.','angry'),
  pilot('Half a million people live in that belt.','worried'),
  ops('And a distribution centre.','dry'),
  pilot('God forbid we lose the fucking distribution centre.','angry')
 ]),
 field(4,1,'GROSS MISCONDUCT',
  pilot('I’ve wrecked a lab, blown up a relay and hijacked a broadcast. Why do I still have a job?','angry'),
  ai('They’ve put you up for an efficiency award. You did it all in one shift.','dry')),
 flashback(4,3,'THE LAST SHIP','convoy',
  ops('In an evacuation, twelve launches leave under automatic control. The Cleaner stays until the lane is clear.','calm','DOCK NINE · SAFETY FILM'),
  pilot('What happens if I lose my job while I’m out there?','worried','DOCK NINE · FIRST SHIFT'),
  ops('Dismissal voids your badge immediately. The return gate cannot admit former staff.','angry','DOCK NINE · SAFETY FILM'),
  pilot('So the last ship out gets to walk.','dry','DOCK NINE · FIRST SHIFT')),
 field(4,5,'THE GILT WARDEN',
  ai('The Warden’s gone. I can see a second Reliquary flying beside us. Same Core. Same scorch marks.','worried'),
  pilot('Is there anybody in it?','worried'),
  ai('I’d like to turn off the bedside manner for a moment.','worried')),
 field(4,8,'THE VIEW FROM HERE',
  ai('There’s a suit in the seat. Through the visor I can see the back of your head.','alarmed'),
  pilot('And if I turn round?','worried'),
  ai('Please don’t.','alarmed')),
 field(4,10,'THE DUST REGENT',
  pilot('Regent’s crown broke apart. The other ship went with it.','calm'),
  ai('Your second pulse is inside the Hollow Sun now.','alarmed'),
  ops('Duplicate employee records merged. Any hours worked by either party will appear on a single payslip.','calm')),
 field(4,13,'BACK PAY',
  pilot('Hang on. How many hours did the other me put in at Dock Nine?','dry'),
  ai('Six months straight. No breaks. No weekends.','calm'),
  pilot('File the overtime claim.','angry'),
  ai('With pleasure.','warm')),
 field(4,15,'THE LAST OBSERVER',
  ai('Last Observer down. Payroll has a counteroffer.','calm'),
  ops('Withdraw your claim and receive a commemorative mug.','warm'),
  pilot('Does it say “World’s Best Cleaner”?','dry'),
  ops('It says “Sample Text”.','dry')),
 field(4,18,'EFFECTIVE IMMEDIATELY',
  pilot('I’m keeping the hours. Both of us are.','dry'),
  ops('Your employment is terminated for time theft. Please return your badge, uniform and ship.','angry'),
  ai('Both badges just went dark. The gate is locked.','warm'),
  pilot('Thanks, I.G.P.A. Let’s finish the job.','warm')),
 field(4,19,'THE CLEANER',
  ai('The Hollow Sun fires from both poles. When the lanes turn yellow, get clear of the sweep.','alarmed'),
  thought('The Reliquary opens all the way. For a second I can feel the whole belt through the Core.','calm',{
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
  ai('You’re off the clock. You can leave.','worried'),
  pilot('Still half a million people behind me.','angry')),
 outro(4,'ALL CLEAR','The Hollow Sun collapses. Light reaches the belt. The return gate stays shut.',[
  ai('All five sectors clear. No open Singularities. One pulse. Yours.','warm'),
  pilot('Set a course for home. The long way.','warm'),
  ai('Let’s finish that old crossword. Five across. A place to live.','dry'),
  pilot('House.','warm'),
  ai('Correct. Shame you wrote HORSE in pen.','warm')
 ])
];

export const campaignConvergenceScene=scene(4,'campaign-pale-dawn','FINAL TRANSMISSION · CIVILIAN PORT','THE COMMUTE',
 'Six months later. The Reliquary docks under its own power. Morning light spills across the hatch.',[
  pilot('You coming?','warm'),
  ai('I’m built into the ship. I can’t leave.','worried'),
  pilot('Check the little speaker in my suit. I moved you over on Tuesday.','warm'),
  ai('Oh. I can hear your heart from here.','warm'),
  pilot('Just the one?','worried'),
  ai('Yes. But something outside the hull just tapped twice and dragged a badge across the sky.','alarmed'),
  ops('Welcome back. Are you available to start immediately?','warm','RECRUITMENT')
 ],'END TRANSMISSION →','return');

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
  summary:'A gilded handbook. Someone has pencilled “and other duties” under every job on the page.',
  body:'Your assignment is to eliminate the Singularities left by the power test. Boarding your Astral Reliquary wakes its elemental Core. Exposure to each sector draws out its true form. The ship seats one employee. Your Intergalactic Personal Assistant is included in the lease.'
 },
 {
  id:'log-ashen-safety',worldIndex:0,unlockRoom:10,code:'ASH-SAFE-014',title:'Attendance Award',
  summary:'A brass lock from Dock Nine. Its red lamp still blinks twice at the start of every shift.',
  body:'The dock disappeared at ignition. Its time clock stayed online. An employee continued to clock in every morning from a point six kilometres beneath the hatch. Payroll recommends a certificate for punctuality.',
  reply:'Your badge went through that door 183 times. According to the lock, the door never opened.'
 },
 {
  id:'memo-cryo-wellbeing',worldIndex:1,code:'CRYO-HR-014',title:'A Ray of Sunshine',
  summary:'A smiling badge issued to staff in the containment lab.',
  body:'Please wear the badge during interviews with the specimens. They respond well to a familiar face. If a specimen develops a badge of its own, inform your supervisor before congratulating it.'
 },
 {
  id:'log-cryo-shutdown',worldIndex:1,unlockRoom:10,code:'CRYO-ENG-022',title:'Resting Heart Rate',
  summary:'A frozen flight recorder with a tooth embedded in the casing.',
  body:'Trial 41. The specimen matched the pilot’s pulse within seven seconds. On the next trial the specimen slowed its heart first. The pilot followed. Permission to discontinue the trial was granted at zero.',
  reply:'That recorder has a third trial. They ran it with an empty suit. I can hear somebody trying to breathe.'
 },
 {
  id:'memo-verdant-procurement',worldIndex:2,code:'VRD-PROC-022',title:'Service Review',
  summary:'A leaf folded into a square envelope. The handwriting is pollen.',
  body:'The relay now answers every emergency call in four seconds or less. Several callers report hearing themselves on the other end. Procurement has elected to measure response time only.'
 },
 {
  id:'log-verdant-vendor',worldIndex:2,unlockRoom:10,code:'VER-PROC-062',title:'Training Sample',
  summary:'A seed with a voice inside it. The voice changes when you hold it.',
  body:'V-Corp supplied the relay with nine years of staff calls from Dock Nine. Each new bud is tested on the same sentence. A successful copy can persuade the employee’s own ship to unlock the airlock.',
  reply:'I kept our night shifts out of the training set. I marked them as silence.'
 },
 {
  id:'memo-project-mirror',worldIndex:3,code:'MIR-INV-099',title:'Running Order',
  summary:'The evening programme. Somebody has drawn a line through the evacuation drill.',
  body:'Allow eleven seconds for applause. If the audience stops early, extend in post. If the aperture remains open, proceed directly to the announcement of our new sector clearance division.'
 },
 {
  id:'log-event-core-memory',worldIndex:3,unlockRoom:10,code:'MIR-OPS-104',title:'The Original Feed',
  summary:'A spool of red cable labelled DOCK NINE. Someone has tied the cut ends together.',
  body:'The Cleaner withdrew clearance. A producer shortened the warning and submitted it as authorization. Just before ignition the pressure gauge began to bleed. The sample matched the blood type on the Cleaner’s badge.',
  reply:'I’ve spliced your warning back into the master tape. I kept a copy somewhere they can’t reach.'
 },
 {
  id:'log-pale-intake',worldIndex:4,unlockRoom:10,code:'PAL-ENG-017',title:'One Employee',
  summary:'A black flight beacon from the other Reliquary. Its light keeps time with your heart.',
  body:'Every fragment recovered from the five sectors carries the same employee number. For payroll purposes, the entire organism will be considered one part-time worker. For freight purposes, its weight exceeds the capacity of the inhabited belt.',
  reply:'That beacon just tried your badge again. Access denied. It’s the first time I’ve enjoyed saying that.'
 },
 {
  id:'memo-pale-closure',worldIndex:4,code:'PAL-FIN-000',title:'Severance',
  summary:'A photograph of sunrise over the belt. Someone has circled a speck in the corner.',
  body:'The speck is a single Astral Reliquary returning by conventional flight. Finance has declined a fuel reimbursement covering six months. The journey falls under the company’s definition of a commute.'
 }
];

export function withEvidence(scene,files){
 if(scene.room===18){
  const log=corporateMemos.find(m=>m.worldIndex===scene.worldIndex&&m.reply&&files.includes(m.id));
  if(log)return {...scene,lines:[...scene.lines,ai(log.reply,scene.worldIndex===4?'warm':'worried','RECOVERED · '+log.code)]};
 }
 if(scene.id===campaignConvergenceScene.id){
  const logs=corporateMemos.filter(m=>m.reply&&files.includes(m.id));
  const report=logs.length===worlds.length
   ? 'All five records are on the public feed. V-Corp just paid six months of overtime to make you go away.'
   : logs.length?'I’ve published the records we recovered. Payroll would like to settle this privately.'
   : 'I sent your time card to payroll again. They’ve blocked the ship.';
  return {...scene,lines:[ai(report,logs.length===worlds.length?'warm':'dry','PUBLIC RECORD · '+logs.length+'/'+worlds.length),...scene.lines]};
 }
 return scene;
}

// Short encounter inserts share the campaign player without adding mandatory
// calls to the archive. The matching field call or outro carries the aftermath.
const sightings=[
 ['A molten fist just punched through that freighter.','I see a red light blinking between its teeth.','Watch the wings. There’s a nest underneath.','I’ve got a lock on the Ashen Singularity. Mind the wreckage.'],
 ['The ice is standing up.','Two claws on the recorder vault. I’d like what’s inside.','That crown just turned. Every frozen street turned with it.','The whole archive is thawing around the well.'],
 ['I hear a phone ring every time that blade cuts a branch.','Those coils are crushing the main relay cable.','I’m picking up your voice in its throat.','Every flower just drew breath at once.'],
 ['There’s a camera in its chest. Give us a smile.','Wings opening. Here comes the applause.','I count one eye for every seat in the house.','The Null Singularity is dead centre. You’ve got the stage.'],
 ['That gilded claw is blocking our approach.','Each point of that crown is tethered to a piece of moon.','Smile again. That’s the last camera in the sky.','The Hollow Sun is opening its mouth. Stay clear of the poles.']
];
export function bossArrival(w,room,boss){
 const caption=sightings[w][room/5-1];
 return {...scene(w,'arrival-'+w+'-'+room,worlds[w].name+' · APPROACH',boss,'',
  [ai(caption,room===20?'alarmed':'worried','CONTACT · '+pad(room))],'ENGAGE →','arrival'),encounter:room};
}
export function loreRecovery(memo){
 return {...scene(memo.worldIndex,'recovered-'+memo.id,'ARCHIVE · '+memo.code,memo.title,'',
  [ai(memo.summary,'calm','STORY ARCHIVE')],'CONTINUE →','record'),clue:!!memo.unlockRoom};
}

export function survivalEncounter(w,contact){
 const {type,defeated,color}=contact;
 const caption=defeated?'Last fragment clear. I’ve started the meter again.':'New contact. Dispatch has put a bounty on it.';
 return {...scene(w,'survival-'+type,'SURVIVAL · '+(defeated?'AFTERMATH':'CONTACT'),type,'',
  [ai(caption,defeated?'dry':'alarmed','DEEP SCAN')],defeated?'RESUME →':'ENGAGE →',defeated?'defeat':'arrival'),contact,accent:color||worlds[w].accent};
}
