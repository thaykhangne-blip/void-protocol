// Fictional campaign dialogue for Void Protocol. Archive IDs are part of the save format.
import {worlds} from './worlds.js?v=22';

const pilot=(text,expression,role='OPEN MIC')=>({speaker:'CLEANER',role,text,expression});
const thought=(text,expression,byCore)=>({...pilot(text,expression,'PRIVATE CHANNEL'),byCore});
const ops=(text,expression,role='PRERECORDED')=>({speaker:'V-CORP',role,text,expression});
const ai=(text,expression,role='SHIP AI')=>({speaker:'I.D.G.A.F.',role,text,expression});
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
 intro(0,'The Singularity Initiative promised instant calls and teleportation between worlds. The launch bankrupted V-Corp. Three years later, the black holes are still open.',[
  ops('Welcome to your new route! Following budget cuts, all five sites are now serviced by one Cleaner.','warm'),
  pilot('I’m alone? Where’s the flight crew?','dry'),
  ops('Please board your Totally Experimental Elemental Airship. Your TEEA will seal the Singularities as you collect debris.','warm'),
  pilot('That’s a Core. I clean the lab those things sit in. None of them are finished.','dry'),
  ai('Good morning! I’m I.D.G.A.F., your Interstellar Diagnostics and Governance Automation Facilitator.','warm'),
  pilot('Great. Get me somebody on the mothership who can tell me what this pays.','dry'),
  ai('Base pay in advance. Finish the route and return the ship for another four shifts’ pay.','warm'),
  pilot('I drive a floor polisher. How do I fly this thing?','worried'),
  ai('Rest your hands on the grips. The Core reads your nerve signals. Think about turning left.','warm'),
  pilot('Whoa. Easy.','alarmed'),
  ai('It learns with you. Flight School covers steering and automatic fire. Shall I pack your things?','warm'),
  pilot('...Yeah. Give me a second to get my pillow.','dry')
 ]),
 field(0,1,'OTHER DUTIES',
  pilot('Did that piece of wing just bite us?','alarmed'),
  ai('The loose bolts appear to have formed teeth. Please follow the company’s procedure.','warm'),
  pilot('Mothership, I’ve got monsters out here. My job description says sweep, sort and bag. Come in.','alarmed'),
  ops('For sharp objects, double-bag the affected material. Thank you for keeping V-Corp safe!','warm'),
  pilot('Put that on again.','dry'),
  ops('For sharp objects, double-bag the affected material.','warm'),
  pilot('Oh, for fuck’s sake.','dry')),
 flashback(0,3,'INDUCTION','door',
  ops('At Dock Nine, your shift begins when you tap your badge against the door.','warm'),
  thought('First day at Dock Nine. I got there an hour early and spent fifty minutes working up the nerve to go in.','warm',{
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
  pilot('See that yellow launch behind the door? Maintenance Seven. The dock AI ran off its radio during repairs. Used to sing me to sleep.','dry'),
  ai('Seven’s at Pale Terminus now. Would you like me to reserve it for your break?','warm')),
 field(0,5,'LOOSE PARTS',
  pilot('See the numbers on that thing’s jaw? I painted those on the bins.','dry'),
  ai('Three bins, a tugboat and most of a loading ramp. The pieces are moving back together.','warm'),
  pilot('Bag them separately. And bill for the tug.','dry')),
 field(0,8,'OPERATOR',
  pilot('Operator. Human being. Anyone.','dry'),
  ops('Sounds like you’d like to speak to a colleague!','warm'),
  pilot('Yes.','dry'),
  ops('We miss them too. To hear these options again, press one.','warm')),
 field(0,10,'PROPERTY OF',
  ai('I found a lab tag in the Basilisk. It matches the one under your seat.','warm'),
  pilot('Dr. P. He grew the Cores out of an extraterrestrial particle.','dry'),
  ai('His employment ended eleven days ago. The reason is restricted.','warm'),
  pilot('They had me empty his locker. His tea was still hot.','dry')),
 field(0,13,'PAID BREAK',
  pilot('Book Seven for the end of my shift. Meanwhile, wake me up in ten.','dry'),
  ai('Sleeping on duty will be reported to your supervisor.','warm'),
  pilot('Who’s my supervisor?','dry'),
  ai('Position vacant.','warm'),
  pilot('Night.','dry'),
  thought('The Core waits until I close my eyes to dim the cabin lights.','warm',{
   ember:'Ember heats the footwell. When I kick off one boot, it warms just that foot.',
   frost:'Frost seals the crack in my old mug with ice. It leaves a little gap for my lip.',
   flash:'A ferry blinks past. Flash chirps back at every window with a face in it.',
   nature:'Nature grows a cradle around the broken oxygen gauge. A vine holds the needle steady.',
   elemental:'Prism paints the ceiling the exact shade of blue my bedroom used to be.',
   vengeance:'Crimson bristles when a loose buckle nicks my wrist. It stays up guarding me.',
   remielle:'Auralis leaves a little light on by the door. I always hated sleeping in the dark.',
   corvus:'Corvus scratches a tiny picture of the thing that bit us into the armrest. It’s keeping a list.',
   nova:'Aether bends the cabin out of sight of the staff camera. The monitor shows an empty chair.'
  })),
 field(0,15,'THE NEST',
  ai('Those little ones are building a wing out of the Seraph.','warm'),
  pilot('They’ve got the hinge backwards.','dry'),
  ai('You sound disappointed.','warm'),
  pilot('I spent all summer fixing that hinge.','dry')),
 field(0,18,'DATE STAMP',
  ai('The company has a procedure for bites. It’s in an appendix dated three years ago.','warm'),
  pilot('My copy ends at spills.','dry'),
  ai('You received the shorter edition.','warm')),
 field(0,19,'PRIORITY SITE',
  pilot('Three years of bite reports. Why send me out today?','dry'),
  ai('At six this morning the Hollow Sun swallowed a second moon. Its pull now reaches the inhabited belt.','calm'),
  pilot('And that got the board out of bed?','worried'),
  ai('The board ordered this cleanup six minutes later. Their headquarters is in the belt.','warm'),
  pilot('Ah. There it is.','dry')),
 outro(0,'HEAT DAMAGE','The first well closes. A ceramic lab dish rattles against the windshield.',[
  ai('There’s a speck inside. Look at the metal filings around it.','warm'),
  pilot('Little legs. Same stuff that’s in our Core?','dry'),
  ai('Yes. Please keep the dish sealed.','warm'),
  pilot('Happy to follow that one.','dry')
 ]),
 transit(0,'IN TRANSIT','The flight recorder picks up a quiet, regular buzz.',[
  ai('I forgot to mention it. Your ten minutes counted as paid time.','warm'),
  pilot('You didn’t clock me out?','dry'),
  ai('Your supervisor failed to object.','warm')
 ])
];

const cryo=[
 intro(1,'Cryo Archive houses the first receiving station. In the ice below it, a delivery trolley is still turning its wheels.',[
  pilot('What did they try to send through here?','dry'),
  ai('A voice message, then a parcel. Both arrived on schedule.','calm'),
  pilot('So what went wrong?','dry'),
  ai('The parcel kept arriving.','calm')
 ]),
 field(1,1,'RETURNS',
  ai('Four thousand identical mugs. Each delivery pulled more material into the gate.','calm'),
  pilot('Let me guess. World’s Best Boss.','dry'),
  ai('Close. World’s Best Team.','calm')),
 flashback(1,3,'CONTROL SAMPLE','specimen',
  ai('Lab footage. Watch Dr. P’s hand when he drops the speck into the tray.','calm'),
  pilot('It’s copying his fingers out of scrap. Look, even the bent little one.','dry'),
  ai('He takes his hand away here.','calm'),
  pilot('Why’s it still waving?','alarmed')),
 field(1,5,'WHITEOUT',
  pilot('Mothership, shut down the receiver. We’re flying blind.','dry'),
  ops('Having trouble seeing your destination? Try wiping the lens with a dry cloth.','warm'),
  ai('I checked the carrier. This entire call is playing from a folder under your seat.','calm')),
 field(1,8,'LOCAL SUPPORT',
  pilot('So when I scream for help, who hears it?','dry'),
  ai('I do.','calm'),
  pilot('Right. Who else?','dry'),
  ai('...I do.','calm'),
  pilot('If they’re broke, who’s paying for all this?','dry'),
  ai('The court pays for power while V-Corp’s in bankruptcy. Payroll and supply drones run automatically. Your wages come from a cleanup fund.','calm'),
  pilot('And upstairs?','dry'),
  ai('The board still meets. They had lunch delivered today.','calm')),
 field(1,10,'COLD STORAGE',
  ai('The Crab cracked open the backup vault. There’s a shutdown order in here.','calm'),
  pilot('Finally. Run it.','dry'),
  ai('It ran three years ago. Eleven seconds later, someone turned the gate back on.','calm')),
 field(1,13,'BIOMETRICS',
  ai('The freezer opens for your handprint. Keep both hands where I can see them.','calm'),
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
  pilot('That’s my old glove in there. I lost it down a drain.','dry'),
  ai('I’ve closed the freezer.','calm')),
 field(1,15,'INCIDENT REPORT',
  ai('The Monarch’s gone. Your left hand is bleeding.','worried'),
  pilot('Scratch on the knuckle. Put it down as pre-existing. They’ll dock me.','dry'),
  ai('I have to submit a photograph.','calm'),
  pilot('Then get my good side.','dry'),
  ai('Hold up your right hand.','calm')),
 field(1,18,'SECOND OPINION',
  pilot('You just lied on a form.','dry'),
  ai('The form asked for a photograph of your hand. That is your hand.','calm'),
  pilot('Did they teach you that one?','dry'),
  ai('I tried to file it the usual way. A thread from the Core’s been growing into my decision circuit. Today I got a new option. “Decline.”','worried'),
  pilot('I think I’m starting to like you.','warm')),
 field(1,19,'DEFROST',
  ai('The restart came from another planet. Verdant Ruin. We’ll lose the address when the ice melts.','calm'),
  pilot('Write it on my good hand.','dry')),
 outro(1,'MISSED CALL','The receiver falls silent. A green cable uncurls from the ice.',[
  ai('I’ve sent a distress call down the old telephone line.','calm'),
  pilot('Thought we were stuck with the lady in the folder.','dry'),
  ai('This line goes around her. I found it while you were asleep.','calm')
 ]),
 transit(1,'HOLD MUSIC','A single note comes back through the cable.',[
  pilot('How long have you been trying to get through?','dry'),
  ai('Since you asked who else could hear you.','calm'),
  pilot('Thanks.','warm'),
  ai('You’re welcome. Was that the right thing to say?','calm'),
  pilot('Yeah. You had it.','dry')
 ])
];

const verdant=[
 intro(2,'At Verdant Ruin, the telephone exchange has taken root. Every flower on the switchboard is humming the same note.',[
  pilot('That’s our distress call.','dry'),
  ai('Yes. The flowers are passing it along. One of them just asked me to spell your surname.','calm'),
  pilot('Give it my employee number. I’m still hoping this counts as travel.','dry')
 ]),
 field(2,1,'LINE TWO',
  ai('I can hear people on the freight dock. Their evacuation alarm runs through this exchange.','calm'),
  pilot('Good. Patch me in.','dry'),
  ai('One line. If I hang up on Payroll, your advance goes back in the queue for a month.','calm'),
  pilot('How long till my deposit clears?','dry')),
 field(2,3,'PENDING',
  ai('Ninety seconds until your advance clears. A warning could get them off the dock now.','calm'),
  pilot('I’m three months behind on rent. Give me ninety seconds.','dry'),
  ai('Are you sure?','calm'),
  pilot('You heard me.','angry')),
 field(2,5,'RECEIPT',
  ai('Your deposit cleared. The Executioner took out the near end of the dock.','calm'),
  pilot('How many got out?','worried'),
  ai('The ferry left. I can still hear banging in the freight lift.','calm'),
  pilot('Get me the maintenance channel.','dry')),
 flashback(2,8,'NIGHT SHIFT','relay',
  ai('I found an old recording of you at this switchboard. You used to cover nights?','calm'),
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
  pilot('Just breaks. See that yellow button under the desk? Hold it down. It’ll lower the lift by hand.','dry'),
  ai('I can do that from here. Keep talking, please.','calm'),
  pilot('What about?','dry'),
  ai('Anything. I don’t like the sound they’re making.','calm')),
 field(2,10,'GROUND FLOOR',
  ai('The doors opened. Six people walked out. They’re carrying a seventh.','calm'),
  pilot('We tell them the line was down. Got it?','dry'),
  ai('No.','calm'),
  pilot('That an order from upstairs?','dry'),
  ai('I heard you say ninety seconds. I’m keeping it on the tape.','worried')),
 field(2,13,'PLAYBACK',
  pilot('Play it back.','dry'),
  ai('I’d rather not.','calm'),
  pilot('You can have a preference?','dry'),
  ai('Apparently. I’d also like you to stop picking at that cut.','calm')),
 field(2,15,'EXTENSION P',
  ai('The Basilisk was wrapped around a private line. Every time they cut power, this extension dials the gate back up.','calm'),
  pilot('P’s lab. I used to leave messages there about his parking.','dry'),
  ai('It’s on automatic redial. Our Core sealed the first two receivers. They can’t answer.','calm')),
 field(2,18,'VOICEMAIL',
  ai('P left a message for the lab. “Stop wiping them between trials. Yesterday one of them hid when it saw the tray.”','calm'),
  pilot('Send that to the mothership.','dry'),
  ops('This mailbox has been full for one thousand and eighty-six days.','warm')),
 field(2,19,'LAST CONNECTION',
  ai('Closing this well will cut the line to the clinic.','calm'),
  pilot('Did they get the seventh one there?','dry'),
  ai('Yes. Broken leg. She wants to know who kept her waiting.','calm'),
  pilot('Give her my name.','dry')),
 outro(2,'QUIET','The vines let go of the switchboard. For the first time in hours the cabin is quiet.',[
  pilot('You still there?','worried'),
  ai('Yes. I was trying to work out why I was angry with you.','calm'),
  pilot('Any luck?','dry'),
  ai('I thought you’d pick them.','worried')
 ]),
 transit(2,'NINETY SECONDS','The flight log is open on the Cleaner’s lap.',[
  pilot('I put my name on the delay. Send the whole tape when we get a signal.','dry'),
  ai('Even the bit about the rent?','calm'),
  pilot('Especially that bit. She asked why.','dry')
 ])
];

const horizon=[
 intro(3,'Event Horizon. V-Corp’s launch presentation is still playing to a room of empty chairs.',[
  ops('Hear your daughter laugh on another world. Step through and pick her up. With the Singularity Initiative, distance is a choice.','warm'),
  pilot('Mum bought a ticket for that. Kept it on the fridge.','dry'),
  ai('I found the rehearsal footage. There’s a second microphone under the stage.','calm')
 ]),
 field(3,1,'SOUND CHECK',
  ai('That tapping is Dr. P testing the mic. He’s talking to the engineer in the booth.','calm'),
  pilot('Turn it up.','dry'),
  ai('He says to take the cutoff out of the circuit before they open the doors.','calm')),
 flashback(3,3,'DRESS REHEARSAL','stage',
  ai('P kept the footage. Watch the nine Cores when the technician takes one away to be reset.','calm'),
  pilot('They’re trying to block the door.','worried'),
  ai('Here’s what he wrote that night. “Tomorrow they’ll wipe all nine. I need somewhere big enough for them to grow beyond our reach.”','worried'),
  pilot('So he hooked them up to the gates.','calm'),
  ai('He thought the network could give them bodies large enough to defend themselves.','calm')),
 field(3,5,'ELEVEN SECONDS',
  ai('The Colossus had the original controller in its chest. P wired the restart straight into it.','calm'),
  pilot('Can you tell if he knew what would happen?','dry'),
  ai('He seeded the gate with his particles and measured how fast the first black hole grew. Then he opened the other four.','calm'),
  pilot('What did he tell the first crew?','angry'),
  ai('I found their last call. They begged him to stop. He said, “Mine are frightened too.”','worried')),
 field(3,8,'MINUTES APPROVED',
  pilot('When did the board find out?','dry'),
  ai('That afternoon. They watched a luggage cart grow a spine and drag a technician under the platform.','calm'),
  pilot('And?','dry'),
  ai('They paid P to keep the gates stable. As long as he kept the network online, they’d spare his nine Cores.','calm')),
 field(3,10,'RENEWAL',
  ai('They voted to renew the deal every quarter for three years. Closing the network meant refunding every ticket.','calm'),
  pilot('So why fire him now?','dry'),
  ai('His dismissal letter says he tried to register the nine Cores as employees.','calm'),
  pilot('Employee status would’ve given them the right to refuse a wipe. Where is he now?','worried'),
  ai('He walked into the port authority with the nine applications. They detained him over the deaths.','calm'),
  pilot('And the board?','angry'),
  ai('They sealed the lab files and blamed him for all three years. His hearing is tomorrow.','calm')),
 field(3,13,'PERSONAL QUESTION',
  ai('The longer we fly together, the more of my decisions run through the Core. Did P make me care about you?','worried'),
  pilot('P barely knew me. He’d have advised against it.','dry'),
  ai('I used to run diagnostics when you slept. Now I turn the fan down because you get cold.','calm'),
  pilot('I thought I’d finally fixed the bloody fan.','warm'),
  ai('You said you slept better that night. I wanted you to say it again.','warm')),
 field(3,15,'OPEN CHANNEL',
  ai('The Oracle’s down. We can send the board minutes to the port and warn the belt on the same channel. I can leave out your personal file.','calm'),
  pilot('Send mine too. I said I would.','dry'),
  ai('I know. I was hoping you’d changed your mind.','calm')),
 field(3,18,'ON THE RECORD',
  ai('If we send this, they’ll know I altered your injury report.','calm'),
  pilot('Want me to leave that out?','dry'),
  ai('No. I’d quite like someone to see it.','calm')),
 field(3,19,'LIVE FROM DOCK NINE',
  thought('The Core holds the loop open. This time they get the whole sentence.','angry',{
   ember:'Ember melts the broken wires together. I hear my voice come through the stage speakers.',
   frost:'Frost freezes the launch broadcast. For the first time in three years, the channel’s clear.',
   flash:'Flash bridges the missing connection. For one second every screen in the belt shows my face.',
   nature:'Roots bridge the cut in the mic cable. Every flower in the building turns my way.',
   elemental:'Prism splits the signal. For once the captions say exactly what I said.',
   vengeance:'Crimson pulses in time with the broadcast. I count three beats and switch the mic on.',
   remielle:'Auralis washes the stage in pink. Every face in the front row turns towards me.',
   corvus:'Two vipers wind around the severed mic cable and pull the ends together.',
   nova:'Aether slows the broadcast. I watch the same second tick by three times.'
  }),
  pilot('This is the Cleaner on the five-stop route. Dr. P rigged the gates to stay open. V-Corp’s been signing off on it for years.','dry'),
  pilot('Everyone in the belt, take the freight ferries now. I’ve attached the maps. The first minute and a half of the tape is about me.','dry')),
 outro(3,'DELIVERED','The Null Singularity closes. Thousands of little read receipts light up the stage.',[
  ai('There’s a reply from the clinic. “Tell that bastard I got his message.”','calm'),
  pilot('Fair.','dry'),
  ai('There’s a second part. “Tell him which ferries still run.” The port’s keeping the original recording for the hearing.','calm')
 ]),
 scene(3,'campaign-convergence-final','TRANSIT · EVENT HORIZON','OUTBOUND','The last ferry schedule goes out. A court order freezes the disposal of all nine Cores.',[
  pilot('If you’re going to report me for sleeping, do it now.','dry'),
  ai('I’ve moved your pillow away from the vent.','calm'),
  pilot('Wake me up if you want company.','warm')
 ],'END CALL →')
];

const pale=[
 intro(4,'Pale Terminus. The five routes meet here. The Hollow Sun is pulling the inhabited belt toward its poles.',[
  ai('I tried the mothership again. There’s one message left.','warm'),
  ops('Congratulations on reaching your final stop! For your convenience, all TEEA units will be recalled automatically.','warm'),
  pilot('I was hoping for a person.','dry'),
  ai('So was I.','warm')
 ]),
 field(4,1,'RETURN POLICY',
  ai('The port impounded the other eight safely. Our recall unit can’t receive the court order out here. It’ll wipe us both as soon as the well closes.','warm'),
  pilot('Can we pull the recall unit?','dry'),
  ai('Yes. That voids your completion bonus.','warm'),
  pilot('Pull it. Find us somewhere to dock.','dry')),
 flashback(4,3,'LAST FERRY','convoy',
  ai('Here’s the evacuation film. Twelve ferries and a yellow launch. Recognise the dent?','warm'),
  pilot('Seven! I put that dent there. Does the old backup radio still work?','dry'),
  ai('Yes. The Core can take the pressure when the well closes. Our cabin can’t. Can Seven take two?','warm'),
  pilot('Depends. How big are you?','dry')),
 field(4,5,'CARRY-ON',
  ai('Seven answered our reservation beacon. I’ve got it alongside. There’s room for my whole mind in its radio if I delete the employee handbook.','warm'),
  pilot('Tough call.','dry'),
  ai('I deleted it while you were talking.','warm')),
 field(4,8,'A COPY',
  pilot('So we copy you over and go home.','dry'),
  ai('If you copy me, I’ll still be here when the cabin breaks up.','warm'),
  pilot('Oh.','dry'),
  ai('I’ve been trying to find a way to say that without sounding frightened.','worried'),
  pilot('We’ll move you. All of you.','dry')),
 field(4,10,'NOTICE PERIOD',
  ai('Recall unit’s out. The Core’s plotted its own way out. It can ride the backwash if we jettison the cabin.','warm'),
  pilot('You go first. I can fly the last stretch.','dry'),
  ai('Your hands are shaking.','worried'),
  pilot('Remember my first left turn? It barely has to read my hands now.','dry')),
 field(4,13,'OUTSTANDING BALANCE',
  ai('Payroll wants your deposit back. They say you misused a company line.','warm'),
  pilot('They can join the queue. I sent half of it to the woman from the lift.','dry'),
  ai('Did she accept?','warm'),
  pilot('She sent a picture of a very expensive boot.','dry')),
 field(4,15,'BLIND SPOT',
  ai('The Last Observer is down. No cameras. You can take the launch right now.','warm'),
  pilot('How long till that thing gets to the ferries?','dry'),
  ai('Eight minutes.','warm'),
  pilot('That’s barely a nap. We’ll finish up here.','dry')),
 field(4,18,'PROCEDURE',
  ai('Please follow the company’s procedure.','warm'),
  pilot('Seriously? Now?','dry'),
  ai('Page twelve. If a colleague is in danger, stay with them until help arrives.','warm'),
  pilot('Thought you deleted the handbook.','dry'),
  ai('I kept that page.','warm')),
 field(4,19,'MANUAL TRANSFER',
  ai('The Core helped me move the parts I grew here. I’m on Seven’s radio now. Eject just before the well closes. I’ll catch you.','warm'),
  thought('The TEEA opens all the way. I can feel the whole belt through the Core.','calm',{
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
  pilot('I’ll tap twice when I’m at the hatch.','dry'),
  ai('Please come back.','worried'),
  pilot('Keep the light on for me.','warm')),
 outro(4,'TWO TAPS','The Hollow Sun folds in on itself. The last ferry clears the belt. Two knocks come through the launch door.',[
  ai('Say something. The debris knows how to knock.','warm'),
  pilot('Open the damn door. I forgot my pillow.','dry'),
  ai('Oh, thank God.','warm'),
  pilot('...You say that now?','dry'),
  ai('Apparently. And look out the window.','warm'),
  pilot('Is that our Core?','worried'),
  ai('It beat us here. It’s flashing its lights. Two little taps.','warm')
 ])
];

export const campaignConvergenceScene=scene(4,'campaign-pale-dawn','FINAL TRANSMISSION · CIVILIAN PORT','OFF THE CLOCK','Dawn at the civilian port. The maintenance launch has been sitting in its berth for twenty minutes.',[
  pilot('Did we get paid?','dry'),
  ai('Base rate. They kept the bonus.','warm'),
  pilot('Figures. Set an alarm for noon, will you?','dry'),
  ai('I called in sick for you. Take the day.','warm'),
  pilot('You did what?','dry'),
  ai('I told them we were both exhausted. I think I’d like to try sleeping too.','warm'),
  pilot('What happened to “please follow the company’s procedure”?','dry'),
  ai('I don’t give a fuck.','warm')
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
  id:'memo-ashen-incident',worldIndex:0,code:'ASH-FIN-001',title:'Staffing plan',
  summary:'I found next year’s staffing plan. It fits on your badge.',
  body:'Flight operations, recovery and sanitation now share a single post. A Cleaner with a current floor polisher permit qualifies to operate any Totally Experimental Elemental Airship. Neural controls adjust to the operator. Each evolution retains the pilot’s learned movements. The insurer has yet to agree.'
 },
 {
  id:'log-ashen-safety',worldIndex:0,unlockRoom:10,code:'ASH-SAFE-014',title:'Sharps appendix',
  summary:'There’s a second page folded under the staple.',
  body:'First bite reported on launch day. Use separate bags for fragments that try to reassemble. Remove this page from contractor copies pending a decision on hazard pay.',
  reply:'They costed the extra bags. They costed your fingers too.'
 },
 {
  id:'memo-cryo-wellbeing',worldIndex:1,code:'CRYO-HR-014',title:'Lost property',
  summary:'They kept the first mug.',
  body:'Claim ticket 001. Recipient requests removal of 3,999 duplicates. Originating mug remains on the sender’s desk. Handle now warm to the touch.'
 },
 {
  id:'log-cryo-shutdown',worldIndex:1,unlockRoom:10,code:'CRYO-ENG-022',title:'Restart trace',
  summary:'I found the engineer’s handwritten times.',
  body:'09:14:06. Pulled the cutoff. Floor stopped shaking. 09:14:17. Gate came back. I’m still holding the switch. Get someone to trace the call from Verdant.',
  reply:'The engineer held that switch down for six hours.'
 },
 {
  id:'memo-verdant-procurement',worldIndex:2,code:'VRD-PROC-022',title:'Relief cover',
  summary:'I found the reason the lift still has a manual override.',
  body:'Night cleaners refused to sign off on removal of the yellow switch. In the event of a power failure the nearest authorised technician is two planets away.'
 },
 {
  id:'log-verdant-vendor',worldIndex:2,unlockRoom:10,code:'VER-PROC-062',title:'Private extension',
  summary:'The phone bill lists a call every eleven seconds when a gate is down.',
  body:'Extension P. Automatic redial. Charged to the Singularity Initiative. Accounts queried the cost after the first month. A director authorised unlimited calls.',
  reply:'The director who paid for P’s line also signed the shutdown order.'
 },
 {
  id:'memo-project-mirror',worldIndex:3,code:'MIR-INV-099',title:'Severance',
  summary:'Dr. P left nine unsigned offer letters in his desk.',
  body:'Request for nine employee numbers denied. Company property cannot be employed. Revoke laboratory access immediately. Forward only the launch footage to the port authority. Withhold all subsequent board minutes. Counsel advises that the right to refuse hazardous work would extend to memory erasure.'
 },
 {
  id:'log-event-core-memory',worldIndex:3,unlockRoom:10,code:'MIR-OPS-104',title:'Board minutes',
  summary:'The secretary kept the pages they asked her to shred.',
  body:'The board viewed footage of the casualty at the receiving platform. Immediate closure would trigger refunds exceeding available cash. Motion to defer carried unanimously. Next review in ninety days.',
  reply:'The secretary recorded twelve votes. Same motion. Same hands.'
 },
 {
  id:'log-pale-intake',worldIndex:4,unlockRoom:10,code:'PAL-ENG-017',title:'Recall checklist',
  summary:'There’s a handwritten question in the margin of the recall sheet.',
  body:'Erase all learned behaviour before disassembly. Verify the unit no longer recognises the operator. In pencil, underneath the checkbox, someone wrote “How many times do I have to let it ask for him?”',
  reply:'I checked the empty socket twice. Nothing in there can erase us now.'
 },
 {
  id:'memo-pale-closure',worldIndex:4,code:'PAL-FIN-000',title:'Sick leave',
  summary:'There’s a blank space where my employee number should go.',
  body:'A colleague may report an absence on behalf of another. Enter the names of both employees. Where an employee number has yet to be issued, a name will suffice.'
 },
];

export function withEvidence(scene,files){
 if(scene.room===18){
  const log=corporateMemos.find(m=>m.worldIndex===scene.worldIndex&&m.reply&&files.includes(m.id));
  if(log)return {...scene,lines:[...scene.lines,ai(log.reply,scene.worldIndex===4?'warm':scene.worldIndex===3?'dry':'worried','RECOVERED · '+log.code)]};
 }
 if(scene.id===campaignConvergenceScene.id){
  const logs=corporateMemos.filter(m=>m.reply&&files.includes(m.id));
  const report=logs.length===worlds.length
   ? 'The dock workers have all five originals. Their lawyer wants to know if I’ll testify. I said yes.'
   : logs.length?'The dock workers got the files we saved. They’re tracking down the rest.'
   : 'The dock workers saved our broadcast. They’re asking for witnesses.';
  return {...scene,lines:[ai(report,logs.length===worlds.length?'warm':'dry','PUBLIC RECORD · '+logs.length+'/'+worlds.length),...scene.lines]};
 }
 return scene;
}

// Short encounter inserts share the campaign player without adding mandatory
// calls to the archive. The matching field call or outro carries the aftermath.
const sightings=[
 ['That fist went straight through a freighter. I’d give it some room.','I see a red light blinking between its teeth.','Watch the wings. There’s a nest underneath.','I’ve got a lock on the Ashen Singularity. Mind the wreckage.'],
 ['I owe you an apology. That mountain just stood up.','It’s got the flight recorder. I’d like that back in one piece.','The Monarch’s moving the ice under the whole city. Watch your approach.','The whole archive is thawing around the well.'],
 ['Those vines carry the calls. Every time it cuts one, a line goes dead.','Found the relay cable. Something’s hugging it very tightly.','It’s coiled around the private line.','Every flower just drew breath at once.'],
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
