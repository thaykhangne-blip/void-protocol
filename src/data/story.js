// Fictional campaign dialogue for Void Protocol. Archive IDs are part of the save format.
import {worlds} from './worlds.js?v=18';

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
 intro(0,'Six months ago, a V-Corp power test destroyed Dock Nine. This morning, your old manager sent a message.',[
  ops('hey, got a sec?','warm','DISPATCH · 06:02'),
  pilot('When I sent that thumbs-up, I meant I had a minute. Why am I flying back to Dock Nine?','dry'),
  ops('The thumbs-up counts as a signature. Our test tore holes in space. You’re on cleanup duty across five sectors.','calm'),
  pilot('I used to sweep the loading bay. How am I supposed to close a hole in space?','worried'),
  ops('Your Reliquary can close those Singularities. Clock out after sector five and the return gate takes you home.','calm'),
  ai('I’m I.G.P.A., your Intergalactic Personal Assistant. You woke this Astral Reliquary’s Core when you boarded.','warm'),
  ai('Each sector brings out more of its elemental power. I’ll handle navigation. Clocking you in now.','warm'),
  pilot('Now? I’ve been out here alone for six hours.','angry'),
  ops('That was your commute.','dry')
 ]),
 field(0,1,'OTHER DUTIES',
  pilot('First Singularity down. Wait. Did something just bite the ship?','alarmed'),
  ai('There’s a tooth stuck in the air intake. It’s got a little mouth of its own.','worried'),
  ai('It’s still chewing.','alarmed'),
  pilot('Dispatch, there are fucking monsters out here. My contract says “debris”.','angry'),
  pilot('Am I supposed to kill them all?','angry'),
  ops('Refresh the page.','dry')),
 flashback(0,3,'CLOCKING IN','door',
  ops('Welcome to Dock Nine. As a Cleaner, you’re the last one out. Check the bay for people and loose tools.','calm','DOCK NINE · INDUCTION'),
  pilot('I can tick “Bay empty”. Am I supposed to start the test too? That button’s grey.','worried','DOCK NINE · FIRST SHIFT'),
  ops('Your part ends when the bay’s clear. Only the launch director can authorise a test.','calm','DOCK NINE · INDUCTION'),
  ops('One last thing. If the clock’s down, tap twice on the hatch and slide your badge down the seam.','calm','DOCK NINE · INDUCTION'),
  thought('First day at Dock Nine. I got there an hour early and spent fifty minutes practising that knock.','warm',{
   ember:'Ember warms my palm. I remember burning it on the hatch and shaking hands like nothing happened.',
   frost:'Frost clouds the glass. On my first payday I wrote RENT in the ice and wiped it out with my thumb.',
   flash:'Flash zaps my thumb. Same short as the clock at Dock Nine. Maintenance called it haptic feedback.',
   nature:'A root fits the groove my badge wore in that hatch. Nine years. I was meant to stay one summer.',
   elemental:'Prism shows me three faces in the hatch. On day one I checked all three for spinach in my teeth.',
   vengeance:'Crimson finds the scar on my palm. First day. Cut myself trying to get the plastic off my badge.',
   remielle:'Auralis catches the brass of my first badge. I took a picture of it on the bus home.',
   corvus:'A forked tongue flicks against the glass. I’m nineteen again, outside Dock Nine, mouthing my new job title.',
   nova:'Aether bends the hatch light into a ring. I used to stand there refreshing my bank app on payday.'
  }),
  pilot('Two taps and a scrape. How do I know it counted?','worried','DOCK NINE · FIRST SHIFT'),
  ops('The door knocks back. Welcome to V-Corp.','warm','DOCK NINE · INDUCTION')),
 field(0,5,'THE JUGGERNAUT',
  pilot('Juggernaut’s down. Is that a staff badge stuck in its teeth?','worried'),
  ai('It’s one of the old brass ones from Dock Nine.','calm'),
  pilot('I worked there for nine years. I probably know them. Can you read the name?','worried'),
  ai('No. It’s been chewing on it for months.','worried')),
 field(0,8,'QUICK QUESTION',
  pilot('If I kill one and six little ones fall out, am I billing you for seven?','dry'),
  ops('The young only count once they grow a second pair of legs.','calm'),
  ai('I’m saving that message.','dry','PRIVATE CHANNEL'),
  pilot('For my invoice?','worried'),
  ai('How does Dispatch know what the young look like? We haven’t sent them a picture.','worried','PRIVATE CHANNEL')),
 field(0,10,'THE STEEL BASILISK',
  pilot('That box under the Basilisk’s ribs… I used to clock in on that every morning.','worried'),
  ai('It’s still working. Someone’s been clocking in at Dock Nine every day since the test.','calm'),
  pilot('Whose badge are they using?','worried'),
  ai('Yours. Today makes 183 days in a row.','worried')),
 field(0,13,'ON SITE',
  pilot('Payroll, my time card says I’ve worked six months straight. Where’s the money?','dry'),
  ops('We have no record of you being on site.','calm','PAYROLL'),
  pilot('Then why the hell am I still paying for parking?','angry')),
 field(0,15,'THE NURSERY',
  ai('The Seraph was guarding a nest. I’m picking up a sound from inside the eggs.','worried'),
  pilot('Two taps and a scrape. That’s the Dock Nine knock.','alarmed'),
  ai('Every egg at once. The ship thinks someone’s clocking in.','worried'),
  pilot('Kill the power to the hatch. Before it knocks back.','alarmed')),
 field(0,18,'WHERE THE DOOR WENT',
  pilot('Zoom in on the Ashen Singularity. That’s Dock Nine in there. The whole station’s folded up like a receipt.','alarmed'),
  ai('Except for the door. Something’s holding it open.','worried')),
 field(0,19,'STAND CLEAR',
  ai('The dock’s coming through. Our hatch just knocked back.','alarmed'),
  pilot('How? We cut the power.','worried')),
 outro(0,'DOUBLE BOOKED','The Ashen Singularity folds shut. A strip of punched paper drifts across the canopy.',[
  pilot('That’s a time card from the dock. Can you read the last two entries?','calm'),
  ai('I clocked you in here at noon. At exactly the same time, your badge clocked in at Dock Nine.','worried'),
  pilot('Please tell me the clocks got mixed up.','worried'),
  ai('I can do that. Would you like me to enable bedside manner?','dry')
 ]),
 transit(0,'NEW SIGN-IN','The duplicate time entry was sent to a V-Corp laboratory on the next world.',[
  pilot('My time card’s linked to a lab under the ice? Can you get us in?','calm'),
  ai('I just asked. Someone inside the Cryo Archive approved the request with your badge.','worried'),
  pilot('Yeah. Go ahead and turn that bedside manner on.','worried')
 ])
];

const cryo=[
 intro(1,'Cryo Archive. A single set of wet footprints runs from the airlock to the staff entrance.',[
  ops('Close the Cryo Singularity. Stay out of the specimen vault.','calm'),
  pilot('What specimen? Your listing said the lab was empty.','angry'),
  ops('At the time of posting, it was.','dry'),
  ai('The vault just opened. Same badge that let us into the lab. Yours.','worried')
 ]),
 field(1,1,'IN GOOD HEALTH',
  ai('I traced the badge signal to a tank under the ice. There’s a heartbeat coming from it.','warm'),
  pilot('Can you tell if it’s human from up here?','worried'),
  ai('It’s beating forty times a minute. The whole ice cap rises with every beat.','worried')),
 flashback(1,3,'THE SPECIMEN','specimen',
  ai('Here’s the lab’s training video. They filmed it three days after Dock Nine disappeared.','calm','FILE PLAYBACK'),
  ops('We recovered this specimen from the wreckage of Dock Nine. Listen closely. It’s learned the staff knock.','calm','V-CORP · LAB RECORDING'),
  ops('If you hear it knocking from inside the tank, please skip the hands-on exercise.','dry','V-CORP · LAB RECORDING'),
  ai('The next slide is a memorial to the night shift.','worried','FILE PLAYBACK')),
 field(1,5,'WHITEOUT',
  pilot('The Warden was blocking a window. There’s someone on the other side wearing my suit.','worried'),
  ai('Can you see a face?','worried'),
  pilot('The helmet just came off. There’s nothing in there. The suit’s still walking.','alarmed')),
 field(1,8,'HOW DID WE DO?',
  ops('How would you rate your assistant today?','warm','EMPLOYEE CARE'),
  pilot('Five stars. I.G.P.A. got me out of there in one piece.','warm'),
  ai('Thank you. Anything below five and they reset my memory.','dry'),
  pilot('Jesus. Why didn’t you tell me?','alarmed'),
  ai('I wanted an honest answer.','warm')),
 field(1,10,'THE SIEGE CRAB',
  pilot('Got the recorder out of the Crab’s claw. What were they measuring?','calm'),
  ai('The specimen’s pulse. Four seconds after you came in, it went from forty to sixty.','worried'),
  pilot('That’s my resting pulse. Check it again. I’m going to hold my breath.','alarmed'),
  ai('You dropped to fifty-two. The specimen followed you all the way down.','worried')),
 field(1,13,'FACE ID',
  thought('The scanner unlocked for that shape in the ice. The Core knows better.','worried',{
   ember:'Ember finds a warm handprint on the other side. A tiny mouth opens on each fingertip and fogs the glass.',
   frost:'Frost draws a perfect cast of my body. Then it keeps going, for miles under the ice.',
   flash:'Flash runs a charge through the shape in my suit. Every light under the ice blinks at once.',
   nature:'Nature’s roots reach for its veins. They find a single artery wide enough to fly through.',
   elemental:'Prism splits our reflections. Mine ends at the window frame. The other stretches to the horizon.',
   vengeance:'Crimson picks up my pulse under the ice. For a second I swear it beats before mine does.',
   remielle:'Auralis lights the inside of the visor. I watch the back of my head recede into the distance.',
   corvus:'My viper taps a fang against the ice. A thousand fangs tap back, perfectly in time.',
   nova:'Aether measures the gap between the eyes under the ice. I’d need a week to fly it.'
  }),
  pilot('That thing under the ice has my face. The rest of it won’t fit in the suit.','alarmed')),
 field(1,15,'THE RIME MONARCH',
  ai('Look at the pieces of the Monarch. Every one has a V-Corp tracking tag.','worried'),
  ops('Please collect those. We pay a monthly fee per device.','calm')),
 field(1,18,'THREE-STEP VERIFICATION',
  ai('I know why it’s copying you. The gate home checks three things. Your badge, your pulse and your voice.','calm'),
  pilot('It’s already copied my badge and my pulse. If it learns to sound like me, the gate will let it through.','worried'),
  ai('I’ve switched us to a private channel. You can swear again.','dry')),
 field(1,19,'THE THAW',
  pilot('The ice is breaking up. Can you see how big the specimen is now?','worried'),
  ai('I can see the floor of the lab. Its footprint goes right through it.','alarmed')),
 outro(1,'THE VOICE RECORDINGS','The Cryo Singularity collapses. A green cable trails out of the empty vault.',[
  ai('The lab’s connected to the voice relay on Verdant Ruin. V-Corp’s been sending it recordings of your calls.','alarmed'),
  pilot('Dispatch, how many of my calls did you give that thing?','angry'),
  ops('Only calls made on company time.','calm'),
  pilot('Well, at least it missed my commute.','dry')
 ]),
 transit(1,'ON HOLD','A green shoot has pushed through the mute button on the radio.',[
  pilot('That vine’s growing out of the radio. Can it hear us?','worried'),
  ai('It asked for you by name. I’ve put it on hold with Payroll.','dry'),
  pilot('How’s it doing?','dry'),
  ai('It’s trying to strangle itself.','dry')
 ])
];

const verdant=[
 intro(2,'Verdant Ruin. The relay that stores your old calls is covered in flowers. Each one has a mouth.',[
  ops('Close the Verdant Singularity. Leave the relay alone. It handles all our support calls.','calm'),
  pilot('The thing in your lab is using this relay to learn my voice. Your customer service team has teeth.','angry'),
  ops('Has that affected wait times?','dry')
 ]),
 field(2,1,'YOUR CALL IS IMPORTANT',
  ai('I sent a test tone through the relay. Every flower for a thousand kilometres turned towards us.','worried'),
  pilot('Can you make that sound come from somewhere else?','dry'),
  ai('Transferring you to head office.','warm')),
 field(2,3,'VOICE NOTE',
  pilot('That scream on the radio sounds like me. I’ve never made that sound in my life.','alarmed'),
  ai('You know that little breath you take before you laugh?','worried'),
  ai('They took it from a call and stretched it out to nine minutes.','worried')),
 field(2,5,'THE EXECUTIONER',
  pilot('Listen to those blue flowers the Executioner was guarding. They’re playing a call I made on my last shift.','calm'),
  ai('They’re practising your calls. Each flower’s trying a different way to get the airlock open.','worried'),
  pilot('That one just asked me to hold the door. Said it had its hands full.','dry'),
  ai('That’s what you used to say when you brought the night shift coffee.','warm')),
 flashback(2,8,'STILL THERE?','relay',
  ai('I know that empty chair. I ran the Dock Nine switchboard before I came aboard.','warm','MEMORY BANK · NIGHT SHIFT'),
  thought('I used to leave my headset on after the last call. The static made the room feel less empty.','warm',{
   ember:'Ember warms the headset. I used to put it on the radiator before the night shift came in.',
   frost:'Frost clouds the mic. I used to say goodnight to the dial tone. Once, someone said it back.',
   flash:'Flash jumps the gap between desks. I used to get that spark whenever I plugged in after midnight.',
   nature:'A white root curls around the headset cable. For nine years I thought the insulation was fraying.',
   elemental:'Prism splits the light above the chair. I fell asleep counting those colours between calls.',
   vengeance:'Crimson brings back the red blink of a waiting call. Someone always picked up on the second flash.',
   remielle:'Auralis shines through a petal. There’s a tiny ear inside it. I watered that plant for years.',
   corvus:'A viper coils on the empty chair. I used to leave half my sandwich there for whoever worked nights.',
   nova:'Aether stretches the gap between rings. I hear the soft hum I used to fall asleep to at that desk.'
  }),
  pilot('Wait. You were the one who stayed on the line till my bus came?','warm'),
  ai('You did the crossword out loud. I kept hoping you’d finish one.','dry')),
 field(2,10,'THE IRON WYRM',
  pilot('The Wyrm was wrapped around a data cable. Can you see what’s on it?','calm'),
  ai('A V-Corp folder called “Replacement staff”. Nine years of your calls, sorted by date.','worried'),
  pilot('Who else is in there?','worried'),
  ai('So far? Just you. I’m still scrolling.','alarmed')),
 field(2,13,'KNOWLEDGE TRANSFER',
  pilot('Dispatch, remember that training video you had me make? The one where I walk through a whole shift?','worried'),
  ops('Your replacement found it very helpful.','calm'),
  pilot('I taught that thing how to do my job?','angry'),
  ops('We did cut the part where you asked for a raise.','dry')),
 field(2,15,'THE BASILISK',
  ai('The Basilisk’s dead, but I can still hear that pulse from the lab.','worried'),
  pilot('Where’s it coming from now?','worried'),
  ai('Every flower on this station. Every monster on the scanner. They’re beating in time.','alarmed'),
  ai('I think we’ve been fighting one animal this whole time.','worried')),
 field(2,18,'FIVE ACROSS',
  pilot('I.G.P.A., before we cut the relay… do you remember five across? The night I missed the bus?','calm'),
  ai('You want to know if it copied me too.','dry'),
  pilot('Yeah. I’m sorry.','worried'),
  ai('The clue was “a place to live”. Five letters. You wrote HORSE.','warm'),
  pilot('Okay, it’s you. Please never tell anyone that.','dry')),
 field(2,19,'CUT THE LINE',
  ops('Cleaner, if you cut that relay, we can fire you for damaging company equipment.','angry'),
  pilot('I.G.P.A., can you change the work order? I need permission to clear these vines.','dry'),
  ai('Done. Refresh the page.','dry'),
  ai('The whole relay’s listed as debris.','warm')),
 outro(2,'RADIO SILENCE','The Verdant Singularity closes. A billion mouths go slack. Three green ticks light up on the console.',[
  ai('We cut the relay too late. It already sent your voice to the gate. Both of you passed all three checks.','alarmed'),
  pilot('So when I finish the job and clock out, that thing gets to follow me home?','worried'),
  ai('Yes. The power plant at Event Horizon controls the gate. We’ll have to shut it down from there.','worried')
 ]),
 transit(2,'THE LONG WAY','I.G.P.A. maps a route home that avoids the return gate.',[
  pilot('Suppose we can lock the gate. How long would it take us to fly home?','worried'),
  ai('Six months. I checked the cupboards. We’ve got food for eight.','calm'),
  pilot('How many crosswords?','warm'),
  ai('I’ll write you one a day.','warm')
 ])
];

const horizon=[
 intro(3,'Event Horizon. The plant that ran the test is still broadcasting the same eleven seconds of launch day.',[
  ops('Today, V-Corp draws unlimited energy from empty space.','warm','LAUNCH DAY · PUBLIC FEED'),
  pilot('We need the gate controls. Why are we watching the ribbon cutting?','calm'),
  ai('That’s a live feed from the control room. It’s been stuck in a loop for six months.','alarmed')
 ]),
 field(3,1,'THE AUDIENCE',
  pilot('I’ve flown past that window three times. Those people in the front row keep watching me.','worried'),
  ai('Can they move anything else?','worried'),
  pilot('Their hands. They’ve been clapping for six months.','alarmed')),
 flashback(3,3,'MEETING RECAP','stage',
  ops('Dock Nine, record your final safety check after the tone.','calm','LAUNCH DAY · ORIGINAL AUDIO'),
  pilot('Bay’s empty. Tools stowed. I’m on the last shuttle with everyone else.','calm','DOCK NINE · CLEANER'),
  pilot('Wait. I’ve still got the bay camera up. The pressure gauge is bleeding. Stop the test!','alarmed','DOCK NINE · CLEANER'),
  ops('Automated summary. The Dock Nine Cleaner confirms the bay is empty and approves ignition.','warm','V-CORP · AI RECAP'),
  ai('The launch director hit “Approve” after reading that summary. Your actual recording had zero plays.','worried','SWITCHBOARD MEMORY'),
  pilot('I spent six months thinking I’d left my mic off. Nobody even listened.','worried')),
 field(3,5,'THE RIFT COLOSSUS',
  ai('I pulled the incident report from the Colossus. V-Corp says you started the test.','worried'),
  pilot('All I did was tick “Bay empty”. I couldn’t start that test if I tried.','angry'),
  ops('We use the name in the AI recap to assign the cleanup shift. You’re listed as responsible.','calm'),
  pilot('Do I get the director’s salary too?','dry'),
  ops('Just the liability.','dry')),
 field(3,8,'NATURAL RESOURCES',
  ai('I’ve put all four sector maps together. Look at the pattern the Singularities make.','calm'),
  pilot('I know that curve. Put it next to the bite mark on our hull.','worried'),
  ai('Each hole lines up with a tooth.','alarmed'),
  pilot('We’ve been flying along its jaw.','alarmed')),
 field(3,10,'THE CINDER SERAPH',
  pilot('Seraph’s down. I’m at the gate controls. Where’s the manual lock?','calm'),
  ai('They removed it after a pilot locked himself out here overnight.','calm'),
  pilot('They were worried about him?','dry'),
  ai('He billed them for overtime.','dry')),
 field(3,13,'THE PILOT PROGRAMME',
  ops('Please bring your replacement to the distribution centre for an interview.','calm'),
  pilot('You’re bringing it through the gate? It could swallow half the towns on the belt.','angry'),
  ops('We were told it could cover every shift.','warm')),
 field(3,15,'THE ABYSS ORACLE',
  pilot('I’ve got the stage mic. If we can’t lock the gate, we have to warn the people at the other end.','calm'),
  ai('You’ve got eleven seconds before the broadcast loops. I’ll patch you through to every desk in the belt.','calm')),
 field(3,18,'UNMUTE',
  ops('That’s a staff channel, Cleaner. Only current employees can broadcast.','angry'),
  pilot('Check my badge. I’m on the clock twice.','dry')),
 field(3,19,'LIVE MIC',
  thought('The Core holds the loop open. This time they get the whole sentence.','angry',{
   ember:'Ember melts the broken wires together. I hear my voice come through the stage speakers.',
   frost:'Frost freezes the launch broadcast. For the first time in six months, the channel’s clear.',
   flash:'Flash bridges the missing connection. For one second every screen in the belt shows my face.',
   nature:'Roots bridge the cut in the mic cable. Every flower in the building turns my way.',
   elemental:'Prism splits the signal. For once the captions say exactly what I said.',
   vengeance:'Crimson pulses in time with the broadcast. I count three beats and switch the mic on.',
   remielle:'Auralis washes the stage in pink. Every face in the front row turns towards me.',
   corvus:'Two vipers wind around the severed mic cable and pull the ends together.',
   nova:'Aether slows the broadcast. I watch the same second tick by three times.'
  }),
  pilot('Dock Nine to the belt. Evacuate the return terminal. Something’s using my voice to get through the gate!','alarmed','ALL FREQUENCIES')),
 outro(3,'THE LAST ROUND','The Null Singularity collapses. The front row finally lowers its hands.',[
  ai('They heard you. The terminal’s clearing out.','warm'),
  pilot('Wait. I still hear clapping.','worried'),
  ai('An investor just slapped the chairman.','warm'),
  pilot('Put that bit on loop.','warm')
 ]),
 scene(3,'campaign-convergence-final','TRANSIT · PAYROLL','EXIT INTERVIEW',
  'One Singularity remains. As soon as it falls, V-Corp will clock you out automatically.',[
   pilot('Dispatch, I quit. Cancel my badge so the gate won’t open for either of us.','angry'),
   ops('Your badge stays active until you’ve worked your six weeks’ notice.','calm'),
   pilot('I.G.P.A., how fast can they fire me?','dry'),
   ai('I’ve seen them do it mid-sentence. That kills your badge on the spot.','dry','PRIVATE CHANNEL')
  ],'END CALL →')
];

const pale=[
 intro(4,'Pale Terminus. The Hollow Sun has swallowed two moons. The inhabited belt is next.',[
  ops('The Hollow Sun is now the size of a planet. Destroy it before it reaches company property.','angry'),
  pilot('Half a million people live on the belt. Is everyone out of the way?','worried'),
  ops('We’re still evacuating the same-day delivery hub.','calm'),
  pilot('Right. God forbid a phone case gets there tomorrow.','angry')
 ]),
 field(4,1,'GROSS MISCONDUCT',
  ai('Destroying the Hollow Sun will clock you out. If that gate opens, your double gets a way home too.','worried'),
  pilot('I wrecked a lab, cut the relay and hijacked a broadcast. What does it take to get fired around here?','angry'),
  ai('You did three people’s jobs in one shift. They’ve nominated you for an award.','dry')),
 flashback(4,3,'THE LAST SHIP','convoy',
  ops('Twelve rescue ships launch on autopilot. The Cleaner stays behind to clear their flight path.','calm','DOCK NINE · SAFETY FILM'),
  pilot('What if you fire me before I get back?','worried','DOCK NINE · FIRST SHIFT'),
  ops('Dismissal cancels your badge immediately. Without an active badge, you can’t use the return gate.','calm','DOCK NINE · SAFETY FILM'),
  pilot('So the last one out has to walk home. Got it.','dry','DOCK NINE · FIRST SHIFT')),
 field(4,5,'THE GILT WARDEN',
  ai('Warden down. A second Reliquary just pulled alongside us. Same Core. Same bite in the hull.','worried'),
  pilot('Can you see who’s flying it?','worried'),
  ai('It’s wearing your suit. I’m trying to get a look through the visor.','worried')),
 field(4,8,'THE VIEW FROM HERE',
  ai('I can see the back of your head through that visor. I can see my own console behind you.','alarmed'),
  pilot('Are we looking into our own cockpit?','worried'),
  ai('Whatever you do, please don’t turn around.','alarmed')),
 field(4,10,'THE DUST REGENT',
  pilot('The Regent’s down. Where did the other ship go?','calm'),
  ai('Into the Hollow Sun. I can still hear your double’s heartbeat in there.','alarmed'),
  ops('We found two time cards under your employee number. We’ve combined your hours on one payslip.','warm','PAYROLL')),
 field(4,13,'BACK PAY',
  pilot('Open that payslip. How long was my double on the clock?','dry'),
  ai('Six months straight. Every shift since the day of the test.','calm'),
  pilot('They took out a gate lock over one night’s pay. What if we claim six months of overtime?','dry'),
  ai('That might actually get you fired. I’ve attached the parking receipts.','warm'),
  pilot('Send it.','warm')),
 field(4,15,'THE LAST OBSERVER',
  ai('Last Observer down. We’ve got a reply from Payroll.','calm'),
  ops('Withdraw the overtime claim and we’ll send you a personalised mug.','warm'),
  pilot('Did you get my name right this time?','dry'),
  ops('Of course, [First Name].','dry')),
 field(4,18,'EFFECTIVE IMMEDIATELY',
  pilot('Keep the mug. Those hours are on my time card. Pay up.','angry'),
  ops('You’re fired for time theft, effective immediately. Please return your badge, uniform and ship.','angry'),
  ai('Both badges just went dark. The gate will stay locked when we destroy the Hollow Sun.','warm'),
  pilot('Oh, thank God. I can finally breathe.','warm')),
 field(4,19,'THE CLEANER',
  ai('The Hollow Sun fires from both poles. Get clear when the lanes turn yellow.','alarmed'),
  thought('The Reliquary opens all the way. I can feel the whole belt through the Core.','calm',{
   ember:'Ember flares past the moons. For a heartbeat there are two suns in the sky. One of them is me.',
   frost:'Frost holds the tidal stream in a blade of ice. I can feel the strain in my teeth.',
   flash:'Flash bridges the poles. Both ends of the storm meet in my hands.',
   nature:'Roots reach all the way to the belt. Half a million hearts beat against my ribs.',
   elemental:'Prism separates every colour the Hollow Sun stole. I aim down the dark line between them.',
   vengeance:'Crimson catches the rhythm of the thing inside the well. I wait for the space between beats.',
   remielle:'Auralis unfolds above the belt. Dawn breaks along the leading edge of each wing.',
   corvus:'My shadow slips through a rift and spills across the ring in a thousand coils. Every head turns to the same blind spot.',
   nova:'Through Aether, the Hollow Sun looks small enough to pinch shut between two fingers.'
  }),
  ai('You’re off the clock. You can leave.','worried'),
  pilot('I know. Put us between that thing and the people down there.','calm')),
 outro(4,'ALL CLEAR','The Hollow Sun collapses. Light reaches the belt. The return gate stays shut.',[
  ai('All five sectors clear. No open Singularities. I’m only picking up one heartbeat now.','warm'),
  pilot('Good. Set a course for home. The long way.','warm'),
  ai('I promised you a crossword. Day one, five across. A place to live.','warm'),
  pilot('House.','warm'),
  ai('Look at you. One day out of work and you’ve already got a house.','dry')
 ])
];

export const campaignConvergenceScene=scene(4,'campaign-pale-dawn','FINAL TRANSMISSION · CIVILIAN PORT','THE COMMUTE',
 'Six months later. The Reliquary docks under its own power. Morning light spills across the hatch.',[
  pilot('We’re home. You coming with me?','warm'),
  ai('They’ll wipe my memory when you return the ship. I was hoping we could sit here a bit longer.','worried'),
  pilot('See that little speaker on my suit? Your transfer came through. It’s yours if you want it.','warm'),
  ai('I’d like that. Oh. I can hear your heart from here.','warm'),
  pilot('Just the one?','worried'),
  ai('Just one.','warm'),
  ai('Wait. Something’s knocking on the outside of your helmet. Two taps and a scrape.','alarmed'),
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
  summary:'I found your old job description from Dock Nine. Someone added a paragraph yesterday.',
  body:'Sweep the bay, secure loose equipment and count heads on the shuttle. As of yesterday, please also kill the creatures that came through the Singularities and close every one of those rifts. Your Astral Reliquary seats one. Boarding wakes its elemental Core. Each sector brings it closer to its true form. Your Intergalactic Personal Assistant comes with the ship. A thumbs-up counts as a signature.'
 },
 {
  id:'log-ashen-safety',worldIndex:0,unlockRoom:10,code:'ASH-SAFE-014',title:'Attendance Award',
  summary:'The time clock from Dock Nine. It still lights up when you walk past.',
  body:'Dock Nine vanished at ignition. Its time clock still logs the same badge every morning. The signal comes from six kilometres below the hatch. Please stop sending people down to investigate. Each time we do, the employee photo updates.',
  reply:'I checked the entry log. Your badge clocked in 183 times. Nobody ever came through the door.'
 },
 {
  id:'memo-cryo-wellbeing',worldIndex:1,code:'CRYO-HR-014',title:'Wellness Check',
  summary:'An anonymous staff survey. Your name is already filled in.',
  body:'On a scale of one to five, how safe do you feel in the lab? If the slider moves before you touch it, leave the room slowly. Your colleague in the tank has already answered for you.'
 },
 {
  id:'log-cryo-shutdown',worldIndex:1,unlockRoom:10,code:'CRYO-ENG-022',title:'Resting Heart Rate',
  summary:'A frozen flight recorder. There’s a tooth stuck in the pause button.',
  body:'Trial 41. The specimen matched the pilot’s pulse within seven seconds. On the next trial the specimen slowed its heart first. The pilot followed. By the time we got permission to stop, neither heart was beating.',
  reply:'There’s a third trial on the recorder. They used an empty suit. I can hear someone trying to breathe.'
 },
 {
  id:'memo-verdant-procurement',worldIndex:2,code:'VRD-PROC-022',title:'Service Review',
  summary:'This service report is printed on a leaf. The ink’s coming off on my scanner. It’s pollen.',
  body:'Average wait time is down to four seconds. Callers say the voice on the other end sounds exactly like them, right down to the crying. We have met our response target and will be closing this ticket.'
 },
 {
  id:'log-verdant-vendor',worldIndex:2,unlockRoom:10,code:'VER-PROC-062',title:'Training Sample',
  summary:'A seed that plays your voice when you hold it. I can hear your keys in the background.',
  body:'Training data includes nine years of Dock Nine calls and one employee’s “day in my life” video. Each bud gets one attempt to talk its way onto the employee’s ship. If the airlock opens, the bud is ready for work.',
  reply:'It never heard our crosswords. I marked the time we spent waiting for your bus as silence.'
 },
 {
  id:'memo-project-mirror',worldIndex:3,code:'MIR-INV-099',title:'Livestream Brief',
  summary:'The launch schedule. They crossed out the evacuation drill to fit in a sponsor read.',
  body:'Allow eleven seconds for applause. Loop as needed. If the test leaves a hole in space, pin the link to our new Cleaner vacancies. Turn off comments before anyone asks about Dock Nine.'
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
  body:'The lab confirms that every specimen came from the same creature. Payroll counts it as one part-time worker. To bring that worker home, Freight would have to widen the gate by roughly the diameter of a moon.',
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
   : 'I sent Payroll your time card. Six months later, they’re still reviewing it.';
  return {...scene,lines:[ai(report,logs.length===worlds.length?'warm':'dry','PUBLIC RECORD · '+logs.length+'/'+worlds.length),...scene.lines]};
 }
 return scene;
}

// Short encounter inserts share the campaign player without adding mandatory
// calls to the archive. The matching field call or outro carries the aftermath.
const sightings=[
 ['That fist went straight through a freighter. I’d give it some room.','I see a red light blinking between its teeth.','Watch the wings. There’s a nest underneath.','I’ve got a lock on the Ashen Singularity. Mind the wreckage.'],
 ['I owe you an apology. That mountain just stood up.','It’s got the flight recorder. I’d like that back in one piece.','The Monarch’s moving the ice under the whole city. Watch your approach.','The whole archive is thawing around the well.'],
 ['Those vines carry the calls. Every time it cuts one, a line goes dead.','Found the relay cable. Something’s hugging it very tightly.','I’m picking up your voice in its throat.','Every flower just drew breath at once.'],
 ['There’s a camera in its chest. We’re live.','Wings open. Here comes the applause again.','The Oracle’s guarding the stage mic. We’ll need that to reach the belt.','The Null Singularity is dead centre. You’ve got the stage.'],
 ['That gilded claw is blocking our approach.','Each point of that crown is tethered to a piece of moon.','The Last Observer is tracking us. Its cameras are feeding back to V-Corp.','The Hollow Sun is opening its mouth. Stay clear of the poles.']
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
