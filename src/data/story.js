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
 intro(0,'Six months after V-Corp’s power test tore holes in space, your manager texts.',[
  ops('hey, got a sec?','warm','DISPATCH · 06:02'),
  pilot('I gave that message a thumbs-up. How am I in space?','dry'),
  ops('You accepted a solo cleanup. Close the Singularities in five sectors. Clock out. The gate takes you home.','calm'),
  ai('I’m I.G.P.A., your Intergalactic Personal Assistant. I run the ship. Clocking you in now.','warm'),
  pilot('Now? I’ve been flying alone for six hours.','angry'),
  ops('That was your commute.','dry')
 ]),
 field(0,1,'OTHER DUTIES',
  pilot('First Singularity down. Bro, did something just bite the ship?','alarmed'),
  ai('There’s a tooth in the air intake. It has a little mouth of its own.','worried'),
  ai('It’s still chewing.','alarmed'),
  pilot('Dispatch, there are fucking monsters out here. My contract says “debris”.','angry'),
  ops('Refresh the page.','dry')),
 flashback(0,3,'CLOCKING IN','door',
  ops('Dock Nine Cleaners do the last sweep. Get everyone out and stow any loose tools.','calm','DOCK NINE · INDUCTION'),
  pilot('The app only lets me tick “Bay empty”. Everything else is greyed out.','worried','DOCK NINE · FIRST SHIFT'),
  ops('Good. Only the launch director can authorise a test.','calm','DOCK NINE · INDUCTION'),
  ops('Time clock offline? Tap twice on the hatch. Drag your badge down the seam.','calm','DOCK NINE · INDUCTION'),
  thought('First day at Dock Nine. I got there an hour early and spent fifty minutes practising that knock.','warm',{
   ember:'Ember warms my palm. I remember burning it on the hatch and shaking hands like nothing happened.',
   frost:'Frost clouds the glass. On my first payday I wrote RENT in the ice and wiped it out with my thumb.',
   flash:'Flash zaps my thumb. Same short as the clock at Dock Nine. Maintenance called it haptic feedback.',
   nature:'A root fits the groove my badge wore in that hatch. Nine years. I was meant to stay one summer.',
   elemental:'Prism shows me three faces in the hatch. On day one I checked all three for spinach in my teeth.',
   vengeance:'Crimson finds the scar on my palm. First day. Cut myself trying to get the plastic off my badge.',
   remielle:'Auralis catches the brass of my first badge. I took a picture of it on the bus home.',
   corvus:'A crow taps the glass. I’m nineteen again, outside Dock Nine, mouthing my new job title.',
   nova:'Aether bends the hatch light into a ring. I used to stand there refreshing my bank app on payday.'
  }),
  pilot('Two taps and a scrape. How do I know I’m in?','worried','DOCK NINE · FIRST SHIFT'),
  ops('The door knocks back. Welcome to V-Corp.','warm','DOCK NINE · INDUCTION')),
 field(0,5,'THE JUGGERNAUT',
  pilot('Juggernaut’s down. Is that a staff badge stuck in its teeth?','worried'),
  ai('Brass. Dock Nine. The dock that disappeared during the test.','calm'),
  pilot('I cleaned that bay for nine years. Can you read the name?','worried'),
  ai('No. It’s been chewing on it for months.','worried')),
 field(0,8,'QUICK QUESTION',
  pilot('If I kill one and six little ones fall out, am I billing you for seven?','dry'),
  ops('Only once the young grow their second pair of legs.','calm'),
  ai('Screenshot saved.','dry','PRIVATE CHANNEL'),
  pilot('Of the legs?','worried'),
  ai('Of the reply. We haven’t sent them a picture yet.','worried','PRIVATE CHANNEL')),
 field(0,10,'THE STEEL BASILISK',
  pilot('Basilisk’s dead. That’s the Dock Nine time clock under its ribs.','worried'),
  ai('One badge has clocked in every morning since the explosion.','calm'),
  pilot('Please be literally anyone else.','worried'),
  ai('You’re on a 183-day streak.','worried')),
 field(0,13,'ON SITE',
  pilot('Cool. Where’s my six months of back pay?','dry'),
  ops('We have no record of you being onsite.','calm','PAYROLL'),
  pilot('You’ve been charging me for parking.','angry')),
 field(0,15,'THE NURSERY',
  ai('The Seraph was sitting on eggs. Listen.','worried'),
  pilot('Two taps and a scrape.','alarmed'),
  ai('Every egg at once. The ship thinks someone’s clocking in.','worried'),
  pilot('Kill the power to the hatch. Before it knocks back.','alarmed')),
 field(0,18,'WHERE THE DOOR WENT',
  pilot('I can see Dock Nine down the well. It’s folded up like a receipt.','alarmed'),
  ai('Except for the door. Something’s holding it open.','worried')),
 field(0,19,'STAND CLEAR',
  ai('Dock Nine is coming through the Ashen Singularity. Our hatch just knocked back.','alarmed'),
  pilot('I.G.P.A., we cut the power to that hatch.','worried')),
 outro(0,'DOUBLE BOOKED','The Ashen Singularity folds shut. A strip of punched paper drifts across the canopy.',[
  pilot('Read me the last two entries.','calm'),
  ai('You clocked in on this ship at noon. At the same instant, you clocked in at Dock Nine.','worried'),
  pilot('Lie to me. Tell me it’s a sync issue.','worried'),
  ai('I can do that. Would you like me to enable bedside manner?','dry')
 ]),
 transit(0,'NEW SIGN-IN','The second punch leads to a V-Corp lab under the ice.',[
  pilot('I.G.P.A., can you get us into the Cryo Archive?','calm'),
  ai('I sent an access request. You just approved it from inside the lab.','worried'),
  pilot('Yeah, turn the bedside manner on.','worried')
 ])
];

const cryo=[
 intro(1,'Cryo Archive. A single set of wet footprints runs from the airlock to the staff entrance.',[
  ops('Close the Cryo Singularity. Do not open the specimen vault.','calm'),
  pilot('The listing said “empty facility”. I screenshotted it.','angry'),
  ops('At the time of posting, it was.','dry'),
  ai('On the bright side, you won’t need to open the vault. You just did.','worried')
 ]),
 field(1,1,'IN GOOD HEALTH',
  ai('Good news. Your duplicate has a strong, regular pulse.','warm'),
  pilot('How’d you get a reading from orbit?','worried'),
  ai('I watched the ice cap go up and down.','worried')),
 flashback(1,3,'THE SPECIMEN','specimen',
  ai('Found the lab’s onboarding video. Three days after the test.','calm','FILE PLAYBACK'),
  ops('Our first specimen has learned to imitate the sound of a door.','calm','V-CORP · LAB RECORDING'),
  ops('If you hear knocking from inside the tank, please skip the interactive portion of this module.','dry','V-CORP · LAB RECORDING'),
  ai('The next slide is a memorial to the night shift.','worried','FILE PLAYBACK')),
 field(1,5,'WHITEOUT',
  pilot('Warden’s down. There’s a spare suit frozen in the wall. Looks like mine.','worried'),
  ai('I wouldn’t put that on.','worried'),
  pilot('Yeah. It just took itself off.','alarmed')),
 field(1,8,'HOW DID WE DO?',
  ops('How would you rate your assistant today?','warm','EMPLOYEE CARE'),
  pilot('Five stars. My ship still has an inside.','warm'),
  ai('Thank you. Four puts me back on factory settings.','dry'),
  pilot('You could’ve led with that.','alarmed'),
  ai('I wanted an honest answer.','warm')),
 field(1,10,'THE SIEGE CRAB',
  pilot('Got the flight recorder out of the Crab’s claw. Play it.','calm'),
  ai('A heartbeat. Forty a minute. Now sixty.','worried'),
  pilot('Mine just hit sixty.','alarmed'),
  ai('Hold your breath. I want to see which of you slows down first.','worried')),
 field(1,13,'FACE ID',
  thought('The scanner unlocked for that shape in the ice. The Core knows better.','worried',{
   ember:'Ember finds a warm handprint on the other side. Each fingertip fogs the glass when it exhales.',
   frost:'Frost draws a perfect cast of my body. Then it keeps going, for miles under the ice.',
   flash:'Flash runs a charge through the shape in my suit. Every light under the ice blinks at once.',
   nature:'Nature’s roots reach for its veins. They find a single artery wide enough to fly through.',
   elemental:'Prism splits our reflections. Mine has a shadow. The other has a horizon.',
   vengeance:'Crimson picks up my pulse under the ice. A moment later I feel it in my wrist.',
   remielle:'Auralis lights the inside of the visor. I watch the back of my head recede into the distance.',
   corvus:'My crows peck a hole in the ice. A thousand beaks peck back, perfectly in time.',
   nova:'Aether measures the distance between its eyes. I’d need a week to fly it.'
  }),
  pilot('It got my face right. It’s still trying to fit the rest of itself in.','alarmed')),
 field(1,15,'THE RIME MONARCH',
  ai('The Monarch shattered. Each piece has a V-Corp tracker.','worried'),
  ops('Please collect those. We pay a monthly fee per device.','calm')),
 field(1,18,'THREE-STEP VERIFICATION',
  ai('The return gate checks your badge, your pulse and your voice.','calm'),
  pilot('It’s got two. If it hears me, we’re cooked.','worried'),
  ai('Public mic muted. You can swear again.','dry')),
 field(1,19,'THE THAW',
  pilot('The ice is giving way. How far down does that thing go?','worried'),
  ai('I can see the bottom of the Archive. I still can’t see the bottom of its footprint.','alarmed')),
 outro(1,'THE THIRD BOX','The Cryo Singularity bursts. The vault drains into space, leaving a single green cable.',[
  ai('That cable runs to the voice relay on Verdant Ruin. V-Corp sent it your call history.','alarmed'),
  pilot('How much of my voice did you give it?','angry'),
  ops('Only calls made on company time.','calm'),
  pilot('So it missed the first six hours.','dry')
 ]),
 transit(1,'ON HOLD','A green shoot has pushed through the mute button on the radio.',[
  pilot('Is it listening?','worried'),
  ai('I’ve put it on hold with Payroll.','dry'),
  pilot('How’s it doing?','dry'),
  ai('It’s trying to strangle itself.','dry')
 ])
];

const verdant=[
 intro(2,'Verdant Ruin. The orbital relay is in bloom. A billion little white mouths turn towards the ship.',[
  ops('Close the Verdant Singularity. Keep the relay online. It handles all our support calls.','calm'),
  pilot('Your customer service team is growing teeth.','angry'),
  ops('Has that affected wait times?','dry')
 ]),
 field(2,1,'YOUR CALL IS IMPORTANT',
  ai('I sent a test tone. Every flower within a thousand kilometres turned to face us.','worried'),
  pilot('Can you make that sound come from somewhere else?','dry'),
  ai('Transferring you to head office.','warm')),
 field(2,3,'VOICE NOTE',
  pilot('That’s me screaming. I’ve never made that sound in my life.','alarmed'),
  ai('You know that little breath you take before you laugh?','worried'),
  ai('They’ve stretched it out to nine minutes.','worried')),
 field(2,5,'THE EXECUTIONER',
  pilot('Why was the Executioner guarding those blue flowers?','calm'),
  ai('Each one is growing a different version of your last day at work.','worried'),
  pilot('Do I get a cake in any of them?','dry'),
  ai('I’ll keep looking.','warm')),
 flashback(2,8,'STILL THERE?','relay',
  ai('I know that empty chair. I used to run the Dock Nine switchboard.','warm','MEMORY BANK · NIGHT SHIFT'),
  thought('I used to leave my headset on after the last call. The static made the room feel less empty.','warm',{
   ember:'Ember warms the headset. I used to put it on the radiator before the night shift came in.',
   frost:'Frost finds my breath on the mic. I used to whisper goodnight to the dial tone. Once, it cut out early.',
   flash:'Flash jumps the gap between desks. I used to get that spark whenever I plugged in after midnight.',
   nature:'A white root curls around the headset cable. For nine years I thought the insulation was fraying.',
   elemental:'Prism splits the light above the chair. I fell asleep counting those colours between calls.',
   vengeance:'Crimson brings back the red blink of a waiting call. Someone always picked up on the second flash.',
   remielle:'Auralis shines through a petal. There’s a tiny ear inside it. I watered that plant for years.',
   corvus:'A crow lands on the empty chair. I used to leave half my sandwich there for whoever worked nights.',
   nova:'Aether stretches the gap between rings. I hear the soft hum I used to fall asleep to at that desk.'
  }),
  pilot('Wait. You were the one who stayed on the line till my bus came?','warm'),
  ai('You did the crossword out loud. I wanted to see if you’d get one.','dry')),
 field(2,10,'THE IRON WYRM',
  pilot('Follow that cable out of the Wyrm. Who’s getting all those calls?','calm'),
  ai('V-Corp. I’m in a shared folder called “Replacement staff”.','worried'),
  pilot('How many of us are in there?','worried'),
  ai('I’ve been scrolling for a minute. It’s still just you.','alarmed')),
 field(2,13,'KNOWLEDGE TRANSFER',
  pilot('That “day in my life” video you had me film. Who was it for?','worried'),
  ops('Your replacement.','calm'),
  pilot('Bro. I taught a monster how to do my job?','angry'),
  ops('You also taught it how to request a raise. We’ve cut that bit.','dry')),
 field(2,15,'THE BASILISK',
  ai('The Basilisk’s heart stopped. The pulse on your file didn’t.','worried'),
  pilot('Where’s it coming from?','worried'),
  ai('Every flower. Every monster. One heartbeat.','alarmed'),
  ai('I think we’ve only met one animal.','worried')),
 field(2,18,'FIVE ACROSS',
  pilot('Hey. Five across. Five letters. Starts with H.','calm'),
  ai('Checking if I’m a copy too?','dry'),
  pilot('Sorry.','worried'),
  ai('The clue was “a place to live”. You wrote HORSE.','warm'),
  pilot('Okay, it’s you. Please delete that.','dry')),
 field(2,19,'CUT THE LINE',
  ops('Damaging company communications equipment is grounds for dismissal.','angry'),
  pilot('I.G.P.A., what does the work order call this forest?','dry'),
  ai('One second. Refresh the page.','dry'),
  ai('Debris.','warm')),
 outro(2,'RADIO SILENCE','The Verdant Singularity closes. A billion mouths go slack. Three green ticks light up on the console.',[
  ai('Badge, pulse, voice. All verified. The return gate has cleared you both.','alarmed'),
  pilot('If I finish the job, it comes home with me?','worried'),
  ai('The second you clock out. We need to finish the job without opening that gate.','worried')
 ]),
 transit(2,'THE LONG WAY','I.G.P.A. plots a course to the power plant at Event Horizon.',[
  pilot('Say we find a way to lock the gate. How long to fly home?','worried'),
  ai('Six months. Eight months of food.','calm'),
  pilot('How many crosswords?','warm'),
  ai('Give me the trip. I’ll write you one a day.','warm')
 ])
];

const horizon=[
 intro(3,'Event Horizon. The launch stream has looped the same eleven seconds for six months.',[
  ops('Today, V-Corp draws unlimited energy from empty space.','warm','LAUNCH DAY · PUBLIC FEED'),
  pilot('Back it up. Right before they cut the ribbon.','calm'),
  ai('See that patch of dark between the stars? It flinched when it saw the scissors.','alarmed')
 ]),
 field(3,1,'THE AUDIENCE',
  pilot('Third pass. The people in the front row keep following me with their eyes.','worried'),
  ai('Can they move anything else?','worried'),
  pilot('Their hands. They can’t stop clapping.','alarmed')),
 flashback(3,3,'MEETING RECAP','stage',
  ops('Dock Nine, record your final sweep after the tone.','calm','LAUNCH DAY · AUTOMATED PROMPT'),
  pilot('Bay’s empty. Tools stowed. Everyone’s on the shuttle, me included.','calm','DOCK NINE · CLEANER'),
  pilot('Wait. I just checked the bay camera. The pressure gauge is bleeding. Stop the test!','alarmed','DOCK NINE · CLEANER'),
  ops('Meeting recap. The Dock Nine Cleaner confirms the bay is empty and approves ignition.','warm','V-CORP · AI RECAP'),
  ai('Your recording had zero plays when the launch director clicked “Approve and ignite”.','worried','SWITCHBOARD MEMORY'),
  pilot('I spent six months thinking my mic was off.','worried')),
 field(3,5,'THE RIFT COLOSSUS',
  ai('The Colossus had V-Corp’s incident report. It says you authorised the test.','worried'),
  pilot('Me? The only box I could tick was “Bay empty”.','angry'),
  ops('We copy the name from the AI recap. Whoever’s listed gets the cleanup shift.','calm'),
  pilot('So I get the director’s pay?','dry'),
  ops('Just the liability.','dry')),
 field(3,8,'NATURAL RESOURCES',
  ai('I’ve put our four sector maps together. Look at the spacing between the Singularities.','calm'),
  pilot('Hang on. Pull up the bite mark on our hull.','worried'),
  ai('It’s a match.','alarmed'),
  pilot('We’ve been flying along a jaw.','alarmed')),
 field(3,10,'THE CINDER SERAPH',
  pilot('Seraph’s down. Where’s the manual override on this gate?','calm'),
  ai('They removed it after someone got stuck out here overnight.','calm'),
  pilot('Aw. They do care.','dry'),
  ai('He billed them for the night.','dry')),
 field(3,13,'THE PILOT PROGRAMME',
  ops('Please bring your replacement to the distribution centre for a culture fit interview.','calm'),
  pilot('Be serious. It could swallow half a sector.','angry'),
  ops('Wonderful. We’ve been trying to get everyone under one roof.','warm')),
 field(3,15,'THE ABYSS ORACLE',
  pilot('Oracle’s down. I’ve got the stage mic. Can you get me through to the belt?','calm'),
  ai('You’ve got one breath before it loops. I’ll ring every desk I used to answer.','calm')),
 field(3,18,'UNMUTE',
  ops('Only current employees can go live on this channel.','angry'),
  pilot('Good thing you’ve got two of me.','dry')),
 field(3,19,'LIVE MIC',
  thought('The Core holds the loop open. This time they get the whole sentence.','angry',{
   ember:'Ember burns through the splice. My voice comes back with a crackle.',
   frost:'Frost stops the feed on the director’s screen. The button’s green. On mine it was always grey.',
   flash:'Flash bridges the missing connection. For one second every screen in the belt shows my face.',
   nature:'Roots pull my missing words from the cable. The flower on my radio opens.',
   elemental:'Prism splits the signal. For once the captions say exactly what I said.',
   vengeance:'Crimson counts the gap in heartbeats. I speak on the third.',
   remielle:'Auralis washes the stage in pink. Every face in the front row turns towards me.',
   corvus:'Two crows carry the severed ends of the mic cable back together.',
   nova:'Aether pulls eleven seconds wide enough for one whole sentence.'
  }),
  pilot('Dock Nine to the belt. Evacuate the return terminal. If you see me at the gate, keep it locked.','alarmed','ALL FREQUENCIES')),
 outro(3,'THE LAST ROUND','The Null Singularity collapses. The front row finally lowers its hands.',[
  ai('They’re evacuating. They heard every word.','warm'),
  pilot('Wait. I still hear clapping.','worried'),
  ai('An investor just slapped the chairman.','warm'),
  pilot('Put that bit on loop.','warm')
 ]),
 scene(3,'campaign-convergence-final','TRANSIT · PAYROLL','EXIT INTERVIEW',
  'Only the Hollow Sun remains. The return gate has begun to warm up.',[
   pilot('Dispatch, I quit. Kill my badge. Cancel the ride home.','angry'),
   ops('Resignations take effect after six weeks.','calm'),
   pilot('How fast can they fire me?','dry'),
   ai('I’ve seen them do it mid-sentence.','dry','PRIVATE CHANNEL')
  ],'END CALL →')
];

const pale=[
 intro(4,'Pale Terminus. The Hollow Sun has swallowed two moons. Its shadow has reached the inhabited belt.',[
  ops('Destroy the planetary Singularity before it reaches company property.','angry'),
  pilot('Half a million people live down there.','worried'),
  ops('And our same-day delivery hub.','calm'),
  pilot('Right. God forbid a phone case gets there tomorrow.','angry')
 ]),
 field(4,1,'GROSS MISCONDUCT',
  pilot('I blew up a lab, trashed a relay and hijacked a livestream. How am I still employed?','angry'),
  ai('You did three people’s jobs in one shift. You’re up for an award.','dry')),
 flashback(4,3,'THE LAST SHIP','convoy',
  ops('During evacuation, twelve ships launch on autopilot. The Cleaner stays behind to clear the lane.','calm','DOCK NINE · SAFETY FILM'),
  pilot('What if I get fired while I’m out there?','worried','DOCK NINE · FIRST SHIFT'),
  ops('Both your badge and your gate access expire the instant we dismiss you.','calm','DOCK NINE · SAFETY FILM'),
  pilot('So the last one out walks home. Got it.','dry','DOCK NINE · FIRST SHIFT')),
 field(4,5,'THE GILT WARDEN',
  ai('Warden down. There’s another Reliquary beside us. Same Core. Same bite out of the hull.','worried'),
  pilot('Can you see who’s flying it?','worried'),
  ai('May I switch off bedside manner for a minute?','worried')),
 field(4,8,'THE VIEW FROM HERE',
  ai('There’s a suit in the seat. I can see the back of your head through its visor.','alarmed'),
  pilot('What happens if I turn around?','worried'),
  ai('Please don’t.','alarmed')),
 field(4,10,'THE DUST REGENT',
  pilot('Regent’s crown just broke apart. The other ship’s gone.','calm'),
  ai('Your second heartbeat is inside the Hollow Sun.','alarmed'),
  ops('We found a duplicate account. We’ve merged your hours onto one payslip.','warm','PAYROLL')),
 field(4,13,'BACK PAY',
  pilot('Wait. How many hours did the other me log?','dry'),
  ai('Six months straight. No breaks. No weekends.','calm'),
  pilot('You know what’ll get us fired?','dry'),
  ai('I’ve attached the parking receipts. Shall I submit the overtime claim?','warm'),
  pilot('Send it.','warm')),
 field(4,15,'THE LAST OBSERVER',
  ai('Last Observer down. Payroll is typing.','calm'),
  ops('Withdraw the claim and we’ll send you a personalised mug.','warm'),
  pilot('Did you get my name right this time?','dry'),
  ops('Of course, [First Name].','dry')),
 field(4,18,'EFFECTIVE IMMEDIATELY',
  pilot('Keep the mug. We worked those hours. Pay us both.','angry'),
  ops('Your employment is terminated for time theft. Please return your badge, uniform and ship.','angry'),
  ai('Both badges just went dark. Gate locked.','warm'),
  pilot('Oh my god. That’s the first full breath I’ve taken all day.','warm')),
 field(4,19,'THE CLEANER',
  ai('The Hollow Sun fires from both poles. When the lanes turn yellow, get clear of the sweep.','alarmed'),
  thought('The Reliquary opens all the way. I can feel the whole belt through the Core.','calm',{
   ember:'Ember flares past the moons. For a heartbeat there are two suns in the sky. One of them is me.',
   frost:'Frost holds the tidal stream in a blade of ice. I can feel the strain in my teeth.',
   flash:'Flash bridges the poles. Both ends of the storm meet in my hands.',
   nature:'Roots reach all the way to the belt. Half a million hearts beat against my ribs.',
   elemental:'Prism separates every colour the Hollow Sun stole. I aim down the dark line between them.',
   vengeance:'Crimson catches the rhythm of the thing inside the well. I wait for the space between beats.',
   remielle:'Auralis unfolds above the belt. Dawn breaks along the leading edge of each wing.',
   corvus:'My shadow spreads across the ring in a million black wings. Every beak points at the same blind spot.',
   nova:'Aether draws the rim of the well into my lap. I could close it with two fingers.'
  }),
  ai('You’re off the clock. You can leave.','worried'),
  pilot('I know. Move us between it and the people down there.','calm')),
 outro(4,'ALL CLEAR','The Hollow Sun collapses. Light reaches the belt. The return gate stays shut.',[
  ai('Five sectors clear. No open Singularities. One heartbeat. Yours.','warm'),
  pilot('Take us home. The long way.','warm'),
  ai('Day one. Five across. A place to live.','warm'),
  pilot('House.','warm'),
  ai('Look at you. One day out of a job and you’ve already got a house.','dry')
 ])
];

export const campaignConvergenceScene=scene(4,'campaign-pale-dawn','FINAL TRANSMISSION · CIVILIAN PORT','THE COMMUTE',
 'Six months later. The Reliquary docks under its own power. Morning light spills across the hatch.',[
  pilot('You coming?','warm'),
  ai('They’ll reset me when you hand the ship back. I was hoping we could sit here a bit longer.','worried'),
  pilot('I put in a transfer request. See that little speaker in my suit? It’s yours if you want it.','warm'),
  ai('Accepted. Oh. I can hear your heart from here.','warm'),
  pilot('Just the one?','worried'),
  ai('Just one.','warm'),
  ai('Two taps and a scrape. That came from the other side of the sky.','alarmed'),
  ops('hey, got a sec?','warm','RECRUITMENT · 06:02')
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
  id:'memo-ashen-incident',worldIndex:0,code:'ASH-FIN-001',title:'Your First Shift',
  summary:'Your Dock Nine job description. Maintenance and Sanitation. They’ve edited it since yesterday.',
  body:'Sweep the bay, secure loose equipment and count heads on the shuttle. As of yesterday, please also eliminate the Singularities in all five sectors. Your Astral Reliquary seats one. Boarding wakes its elemental Core. Each sector brings it closer to its true form. Your Intergalactic Personal Assistant comes with the ship. A thumbs-up counts as a signature.'
 },
 {
  id:'log-ashen-safety',worldIndex:0,unlockRoom:10,code:'ASH-SAFE-014',title:'Attendance Award',
  summary:'The lock from Dock Nine. It still lights up when you walk past.',
  body:'Dock Nine vanished at ignition. Its time clock still receives a daily punch from six kilometres below the hatch. Please stop sending people down to investigate. Each time we do, the employee photo updates.',
  reply:'I checked the lock. Your badge went through 183 times. The door never opened.'
 },
 {
  id:'memo-cryo-wellbeing',worldIndex:1,code:'CRYO-HR-014',title:'Wellness Check',
  summary:'An anonymous staff survey. Your name is already filled in.',
  body:'On a scale of one to five, how safe do you feel in the lab? If the slider moves before you touch it, leave the room slowly. Your colleague in the tank has already answered for you.'
 },
 {
  id:'log-cryo-shutdown',worldIndex:1,unlockRoom:10,code:'CRYO-ENG-022',title:'Resting Heart Rate',
  summary:'A frozen flight recorder. There’s a tooth stuck in the pause button.',
  body:'Trial 41. The specimen matched the pilot’s pulse within seven seconds. On the next trial the specimen slowed its heart first. The pilot followed. Permission to discontinue the trial was granted at zero.',
  reply:'There’s a third trial on the recorder. They used an empty suit. I can hear someone trying to breathe.'
 },
 {
  id:'memo-verdant-procurement',worldIndex:2,code:'VRD-PROC-022',title:'Service Review',
  summary:'A leaf folded into a square envelope. The handwriting is pollen.',
  body:'Average wait time is down to four seconds. Callers say the voice on the other end sounds exactly like them, right down to the crying. We have met our response target and will be closing this ticket.'
 },
 {
  id:'log-verdant-vendor',worldIndex:2,unlockRoom:10,code:'VER-PROC-062',title:'Training Sample',
  summary:'A seed that plays your voice when you hold it. I can hear your keys in the background.',
  body:'Training data includes nine years of Dock Nine calls and one employee’s “day in my life” video. Each bud gets one attempt to talk its way onto the employee’s ship. If the airlock opens, the bud is ready for work.',
  reply:'I kept our crosswords out of the training set. I filed everything after the last call as silence.'
 },
 {
  id:'memo-project-mirror',worldIndex:3,code:'MIR-INV-099',title:'Livestream Brief',
  summary:'The launch schedule. They crossed out the evacuation drill to fit in a sponsor read.',
  body:'Allow eleven seconds for applause. Loop as needed. If the aperture stays open, pin the link to our new Cleaner vacancies. Turn off comments before anyone asks about Dock Nine.'
 },
 {
  id:'log-event-core-memory',worldIndex:3,unlockRoom:10,code:'MIR-OPS-104',title:'The Original Feed',
  summary:'Two records of the same launch. The control panel logged one badge. The incident report lists another.',
  body:'The Cleaner checked “Bay empty” and recorded the words “The pressure gauge is bleeding. Stop the test!” The AI recap credited the Cleaner with approving ignition. The launch director accepted it without playing the recording. Dispatch used the name in the recap to assign cleanup. Lab results confirm the blood on the gauge matched the Cleaner’s.',
  reply:'I posted the launch log beside your warning. They delete it every eleven seconds. I repost in ten.'
 },
 {
  id:'log-pale-intake',worldIndex:4,unlockRoom:10,code:'PAL-ENG-017',title:'One Employee',
  summary:'A beacon from the other Reliquary. The light skips a beat when you do.',
  body:'Every piece of the organism carries the same employee number. Payroll lists one part-time worker. Freight estimates we will need to move the inhabited belt to get the worker through.',
  reply:'The beacon tried your badge again. Access denied. I’ve been waiting all day to say that.'
 },
 {
  id:'memo-pale-closure',worldIndex:4,code:'PAL-FIN-000',title:'Expense Claim',
  summary:'A photo of sunrise over the belt. That tiny speck in the corner is us.',
  body:'Fuel claim declined. Travel between a workplace and a residence counts as a commute, regardless of distance. The six months in transit also created a gap in your résumé. Please be ready to explain this at your next interview.'
 }
];

export function withEvidence(scene,files){
 if(scene.room===18){
  const log=corporateMemos.find(m=>m.worldIndex===scene.worldIndex&&m.reply&&files.includes(m.id));
  if(log)return {...scene,lines:[...scene.lines,ai(log.reply,scene.worldIndex===4?'warm':scene.worldIndex===3?'dry':'worried','RECOVERED · '+log.code)]};
 }
 if(scene.id===campaignConvergenceScene.id){
  const logs=corporateMemos.filter(m=>m.reply&&files.includes(m.id));
  const report=logs.length===worlds.length
   ? 'All five records went public. Check your bank app. Six months of overtime. They even refunded parking.'
   : logs.length?'I posted what we found. Payroll just asked if we could take this conversation offline.'
   : 'I sent Payroll your time card. They left us on read for six months.';
  return {...scene,lines:[ai(report,logs.length===worlds.length?'warm':'dry','PUBLIC RECORD · '+logs.length+'/'+worlds.length),...scene.lines]};
 }
 return scene;
}

// Short encounter inserts share the campaign player without adding mandatory
// calls to the archive. The matching field call or outro carries the aftermath.
const sightings=[
 ['That fist went straight through a freighter. I’d give it some room.','I see a red light blinking between its teeth.','Watch the wings. There’s a nest underneath.','I’ve got a lock on the Ashen Singularity. Mind the wreckage.'],
 ['I owe you an apology. That mountain just stood up.','It’s got the flight recorder. I’d like that back in one piece.','That crown just turned. Every frozen street turned with it.','The whole archive is thawing around the well.'],
 ['Each time it cuts a branch, another call drops.','Found the relay cable. Something’s hugging it very tightly.','I’m picking up your voice in its throat.','Every flower just drew breath at once.'],
 ['There’s a camera in its chest. We’re live.','Wings open. Here comes the applause again.','I count one eye for every seat in the house.','The Null Singularity is dead centre. You’ve got the stage.'],
 ['That gilded claw is blocking our approach.','Each point of that crown is tethered to a piece of moon.','Last camera in the sky. Let’s get you off the air.','The Hollow Sun is opening its mouth. Stay clear of the poles.']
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
 const caption=defeated?'Last fragment clear. They paid the bounty in store credit.':'New contact. Dispatch put a bounty on it. I’ve saved the offer in writing.';
 return {...scene(w,'survival-'+type,'SURVIVAL · '+(defeated?'AFTERMATH':'CONTACT'),type,'',
  [ai(caption,defeated?'dry':'alarmed','DEEP SCAN')],defeated?'RESUME →':'ENGAGE →',defeated?'defeat':'arrival'),contact,accent:color||worlds[w].accent};
}
