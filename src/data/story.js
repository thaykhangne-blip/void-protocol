// Fictional campaign dialogue for Void Protocol. Archive IDs are part of the save format.
import {worlds} from './worlds.js?v=16';

const voice=(speaker,role,text)=>({speaker,role,text});
const pilot=(text,role='RELIQUARY · OPEN MIC')=>voice('EXPLORER',role,text);
const thought=(text,byCore)=>({...pilot(text,'PRIVATE CHANNEL'),byCore});
const ops=text=>voice('V CORP','REMOTE DISPATCH',text);
const care=text=>voice('V CORP','AUTOMATED CARE',text);
const board=text=>voice('V CORP','PUBLIC BROADCAST',text);
const core=(text,role='DISPOSAL LINE')=>voice('THE SINGULARITY',role,text);
const mara=text=>voice('MARA','DOCK NINE · RADIO',text);
const garden=text=>voice('THE GARDEN','VERDANT · ROOT RELAY',text);
const belt=text=>voice('BELT RADIO','OPEN FREQUENCY',text);
const pad=n=>String(n).padStart(2,'0');

function scene(worldIndex,id,chapter,title,subtitle,lines,cta,shot){
 const {accent,symbol}=worlds[worldIndex];
 return {id,worldIndex,presentation:'field',chapter,title,symbol,accent,subtitle,lines,cta,shot};
}
function intro(w,subtitle,lines){
 return scene(w,'world-'+(w+1)+'-intro','CLEANUP ORDER '+pad(w+1)+' · V CORP',worlds[w].name,subtitle,lines,'LAUNCH →','boarding');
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
 return {...scene(w,'world-'+(w+1)+'-outro','CLEANUP REPORT '+pad(w+1),title,subtitle,lines,'OPEN CHANNEL →','defeat'),encounter:20};
}
function transit(w,title,subtitle,lines){
 return scene(w,'campaign-interlude-'+(w+1),'TRANSIT · '+worlds[w].name,title,subtitle,lines,'END CALL →');
}

const ashen=[
 intro(0,'Six months after V Corp switched on the Singularity. One person aboard. One stain on the sky.',[
  ops('Welcome aboard your Astral Reliquary. Please confirm that you are alone.'),
  pilot('One seat. One person. One mop. I had to put the mop between my knees.'),
  ops('The vessel you’ve boarded is a dormant elemental Core. Your presence wakes it. Exposure to each world will draw out its true power.'),
  pilot('Before the launch I cleaned the toilets on Dock Nine. What exactly am I cleaning today?'),
  ops('Look out of the window.'),
  pilot('Which bit?'),
  ops('Yes.')
 ]),
 field(0,1,'SURFACE AREA',
  pilot('I’m trying to put the size of the spill on the form. How many square metres in a missing constellation?'),
  ops('For areas over ten square metres, please request a second mop.')),
 flashback(0,3,'THE COURTESY KNOCK','door',
  voice('MARA','DOCK NINE · BEFORE LAUNCH','Two taps and a scrape of your key. You do that on every door?'),
  thought('Mara was soldering the handle back on my mug. I can still smell the burnt tea.',{
   ember:'Ember warms the old solder on my mug. I’m back in the washroom, watching Mara work.',
   frost:'Frost traces a hairline crack in the mug. I remember Mara holding it up to the light.',
   flash:'A little arc jumps the handle of my mug. Same blue spark as Mara’s iron.',
   nature:'Tea leaves uncurl in the bottom of my mug. I remember the night Mara fixed the handle.',
   elemental:'Prism splits the light on the solder. Mara gave me a rainbow for the price of a teabag.',
   vengeance:'Crimson pulses against my wrist. I remember how Mara steadied my hand while the solder cooled.',
   remielle:'In the pink light of Auralis I can see Mara’s thumbprint in the solder.',
   corvus:'A shadow feather skims the rim of my mug. For a second it’s the curl of smoke off Mara’s iron.',
   nova:'Aether holds a bead of tea above the crack. I remember Mara catching the first drop on her sleeve.'
  }),
  pilot('Every door. One knock back means occupied. You leave it alone.','DOCK NINE · BEFORE LAUNCH')),
 field(0,5,'HEAVY SOILING',
  pilot('The Cinder Juggernaut had a little yellow sign welded to its belly.'),
  ops('Please return all safety equipment.'),
  pilot('It says WET FLOOR. Where the fuck is the floor?')),
 field(0,8,'AN ANSWER',
  pilot('Two taps on the coolant pipe. A scrape. Just an old habit.','PRIVATE CHANNEL'),
  voice('HULL PICKUP','OUTER SKIN','One knock. The ripples run all the way to the edge of the stain.'),
  core('Would you mind coming back in ten minutes?')),
 field(0,10,'LOST PROPERTY',
  pilot('The Steel Basilisk coughed up a door. Green paint, brass latch. I know that door.'),
  core('It’s the only part of Dock Nine that wouldn’t go down.')),
 field(0,13,'A GOOD REVIEW',
  care('How likely are you to recommend the Singularity to a friend?'),
  pilot('Depends. Can I get the friend back out?'),
  care('We’ll put you down as curious.')),
 field(0,15,'UNDER THE WING',
  pilot('The Seraph’s wing shielded a patch of ash. There are little squares in it.'),
  core('Tiles. A whole floor of them, standing on end.'),
  pilot('That’s my washroom. I did that grout the morning of the launch.')),
 field(0,18,'THE VACANT LIGHT',
  ops('Dock Nine was certified vacant before the demonstration. You may dispose of the residue.'),
  pilot('The bolt on this door is slid across. Somebody locked it from the inside.')),
 field(0,19,'STAND WELL BACK',
  core('If you break this seal, the things I took will go through to cold storage.'),
  pilot('Can I get them back?'),
  core('I don’t know. Everything I’ve been given so far has been for keeps.')),
 outro(0,'THE WRONG SIDE OF THE GLASS','The Ashen Singularity breaks. A clean stripe opens across the sky.',[
  pilot('There. That little smear on the windscreen. Looks like a hand.'),
  core('Try the magnifier.'),
  pilot('It’s a window. There’s a whole bloody station behind it.'),
  mara('If that’s you outside with the rag, stop. You’re taking the windows off.')
 ]),
 transit(0,'TEN MINUTES','A radio call from a window smaller than a fingernail.',[
  pilot('Mara. Jesus. I watched them put up your plaque.'),
  mara('Did they spell it right?'),
  pilot('Second time. How long have you been in there?'),
  mara('Ten minutes. The lights just came on in the freezer. Can you see the word ARCHIVE?'),
  pilot('Yeah. It’s written across half a planet.')
 ])
];

const cryo=[
 intro(1,'Cryo Archive. A blue world turns inside a pipe that should be two inches wide.',[
  ops('Your Reliquary will shed its last form on entry. Please allow the new environment to bring the Core to full bloom.'),
  pilot('I can feel the ship growing around my ribs. Is it meant to do that?'),
  ops('An excellent fit. Today’s job is to defrost the Archive and empty the drip tray.'),
  mara('Explorer, my entire dock is in the drip tray.')
 ]),
 field(1,1,'INCLUDED IN THE PRICE',
  pilot('Why the hell would a power station need a freezer this big?'),
  core('They promised they could put everything back if the demonstration went badly.'),
  pilot('Oh, good. A returns policy.')),
 flashback(1,3,'THE ICE MACHINE','ice',
  voice('V CORP','LAUNCH DAY · PRODUCT FILM','A glass of water goes in. Out comes enough energy to light a city. Now watch us return the water.'),
  thought('I was in the front row with a bucket. Nobody else noticed the little thing swimming in the glass.',{
   ember:'Ember lights the glass from below. I remember a little black fin breaking the surface.',
   frost:'A bubble hangs in Frost’s ice. I saw one like it in that glass. It swam against the pour.',
   flash:'Flash lights the glass for a heartbeat. Long enough to see the thing inside blink.',
   nature:'Nature curls its leaves shut. I remember the thing in the glass doing that with its gills.',
   elemental:'Prism gives me four views of the glass. In every one, the same tiny eye looks back.',
   vengeance:'One red thread winds through the water. Crimson finds a pulse in it. I wish it hadn’t.',
   remielle:'Auralis lights up the speck in the launch film. It has a spine as long as an eyelash.',
   corvus:'The glass casts a shadow with little moving legs. Corvus follows it up the wall.',
   nova:'Aether bends the image until I can see the little mouth in the glass. It’s drinking.'
  }),
  voice('V CORP','LAUNCH DAY · PRODUCT FILM','Our chairman will now take a sip.')),
 field(1,5,'THE DEFROST CYCLE',
  pilot('The Warden’s down. The ice is clearing. There are streets in every cube.'),
  mara('Can you read a street sign?'),
  pilot('Same street. Thousands of times. Different weather.')),
 field(1,8,'BATCH NUMBER',
  core('I kept everything they gave me. Even the time between one drop and the next.'),
  pilot('How do I tell which Dock Nine is hers?'),
  mara('I’ll do something I’ve never done before. Give me a second.')),
 field(1,10,'PLEASE REMAIN PROFESSIONAL',
  pilot('The Siege Crab let go of the glass. Got a clear view of you now, Mara.'),
  mara('How many windows am I giving the finger in?'),
  pilot('Just the one. Hold it there.')),
 field(1,13,'DELICATE ITEMS',
  pilot('I’ve got her slice of time isolated. I need to keep it cold until I can get air in.'),
  ops('Perishable items left in a shared fridge on Friday will be discarded.'),
  pilot('What day is it?'),
  ops('Friday.')),
 field(1,15,'THE COLD CHAIN',
  mara('The Rime Monarch’s crown cracked the pipe. We’re losing air.'),
  pilot('I can patch it with the gum in my pocket.'),
  mara('That pipe’s the width of a city.'),
  pilot('It’s two inches here. Bear with me.')),
 field(1,18,'THE SMALL PRINT',
  ops('The Archive will empty automatically when the last seal breaks.'),
  pilot('Then I’m turning the tray upside down. Let it drain back into the air line.')),
 field(1,19,'MIND THE STEP',
  pilot('Mara, I’m about to tip your world over. Find something bolted down.'),
  mara('I’ve got the handrail.'),
  pilot('Other one. I’ve been reporting that one for three years.')),
 outro(1,'A DROP IN THE PIPE','The Cryo Singularity shatters. A bead of water rolls uphill along a silver pipe.',[
  mara('We’re still here. I can see roots coming through the vents.'),
  pilot('That’s the air supply. Verdant Ruin. How’s it smell?'),
  mara('Like a florist’s bin in August.'),
  pilot('Oh, thank Christ.')
 ]),
 transit(1,'THE TASTE TEST','The chairman’s launch film resumes on a damaged strip of ice.',[
  voice('V CORP','LAUNCH DAY · OUTTAKE','Lovely. Just like ordinary water.'),
  pilot('I thought you said you kept everything. What was that thing in the glass?'),
  core('Something came back with the water.'),
  pilot('Did anybody check on the chairman?'),
  core('He still makes speeches. Sometimes his mouth is a few words behind.')
 ])
];

const verdant=[
 intro(2,'Verdant Ruin. A vine has grown through the receiver. It rings when the leaves touch.',[
  ops('We replaced the night shift with a self-sustaining garden. Please prune the areas marked in red.'),
  pilot('That’s the whole map.'),
  garden('Sorry. I borrowed the red light. It’s the only one that gets anyone to come out here.')
 ]),
 field(2,1,'WHILE YOU WERE OUT',
  garden('I have six months of messages for the person who changes my filters.'),
  pilot('They sent me.'),
  garden('Oh. You’re smaller than I grew you.')
 ),
 field(2,3,'THE COST OF A BREATH',
  pilot('I’ve cleaned the filters. Open the air line to Dock Nine.'),
  garden('The pipe says the dock is empty. I’m only allowed to breathe into occupied rooms.'),
  mara('Tell it I’m in here turning a highly persuasive shade of blue.')),
 field(2,5,'PLEASE HOLD',
  garden('The Executioner was cutting off the branches that tried to answer. I’ve got a free one now.'),
  pilot('Good. Put the other end against that green door. Listen.'),
  voice('ROOT PICKUP','DOCK NINE','One knock. Then a great intake of breath.')),
 flashback(2,8,'A PROPER BREAK','tea',
  voice('MARA','DOCK NINE · LAST NIGHT SHIFT','I made two cups. Sit down for five minutes. If anyone asks, you’re soaking a stain.'),
  thought('The garden has grown a perfect copy of our break room, right down to the tea.',{
   ember:'Ember heats the leaves until they smell of cheap tea. I miss the cheap tea so much it hurts.',
   frost:'Frost puts a rim of ice on the chipped cup. Mara always drank hers cold by the time she sat down.',
   flash:'Flash wakes the kettle. The switch clicks twice. I’d forgotten it did that.',
   nature:'Nature opens a flower in the cup. The garden gets the hint and grows a biscuit.',
   elemental:'Prism shows five rings of old tea inside my mug. Mara used to call that seasoning.',
   vengeance:'Crimson lights the red smear on the sugar tin. Jam. We had jam that night.',
   remielle:'One pink feather settles on the empty stool. I remember exactly how it squeaked.',
   corvus:'A little crow steals a sugar cube. There’s a whole world in the hollow it leaves behind.',
   nova:'Aether winds the steam back into the spout. I get to hear the kettle sing twice.'
  }),
  pilot('You got the spoons wrong, love. Ours were all bent.','RELIQUARY · OPEN MIC'),
  garden('I can do bent.')),
 field(2,10,'NEW GROWTH',
  pilot('The Iron Wyrm was wrapped around a root thick as a freight tunnel. What’s at the far end?'),
  garden('A microphone under a stage. Every eleven seconds, the people clap.'),
  mara('That’s the launch. They’re still doing the bloody launch.')),
 field(2,13,'NIGHT RATE',
  ops('Your unscheduled tea break has been deducted from the time remaining before atmospheric failure.'),
  pilot('You can take it out of my arse.'),
  garden('Would you like me to send that to everyone?'),
  pilot('I would.')),
 field(2,15,'OPEN PLAN',
  garden('The Basilisk bit through a trunk. Now I can hear everything in the pipes.'),
  pilot('How many people have you got breathing through you?'),
  garden('I know how many are breathing out. I can’t get the same number twice for in.')),
 field(2,18,'THE OTHER CUSTOMER',
  garden('Somebody at the far end of the disposal pipe has been asking for a cleaner.'),
  pilot('Play it.')),
 field(2,19,'QUALITY OF SERVICE',
  voice('UNKNOWN CALLER','BEYOND THE DRAIN','I’ve been very patient. Your stars are getting into everything.'),
  pilot('How far down does that pipe go?'),
  core('I had always understood that it ended at the end of space.')),
 outro(2,'THE SWITCHBOARD','The Verdant Singularity closes. A billion white flowers turn toward the same point in the dark.',[
  garden('Dock Nine has air. I’ve put a flower on every door in the belt. Each one can hear a knock.'),
  pilot('Keep listening. I’m going to find out who told that machine the dock was empty.'),
  garden('Could you leave the line open? I like having somebody to make tea for.')
 ]),
 transit(2,'ALL STAFF','One unread reply to a message sent to everyone.',[
  voice('V CORP','OFFICE OF THE CHAIR','Your suggestion has been circulated. We’d like to discuss it in person at the Event Horizon demonstration.'),
  pilot('Garden, when I said everyone, did you include the board?'),
  garden('Yes. I also sent it to the thing at the end of the pipe.'),
  pilot('Did it reply?'),
  garden('It wants to know what an arse is.')
 ])
];

const horizon=[
 intro(3,'Event Horizon. Eleven seconds of launch day have stretched into a ring of light.',[
  board('Imagine a universe in which every cubic metre of empty space could be put to work.'),
  pilot('There’s the chairman. He’s still holding that glass of water.'),
  core('This is where they switched me on. Look at the empty space between his fingers.'),
  pilot('Something’s looking through it.')
 ]),
 field(3,1,'A CAPTIVE AUDIENCE',
  pilot('I’ve been past that front row three times. They’re smiling a little less on each pass.'),
  core('They can move their eyes. The rest of them is in the film.')),
 flashback(3,3,'PLACES, PLEASE','stage',
  voice('STAGE MANAGER','LAUNCH DAY · TALKBACK','The cleaner’s in the shot. Can we get the cleaner out of the shot?'),
  voice('EXPLORER','LAUNCH DAY · FLOOR MIC','Give me a second. Somebody spilled their drink.'),
  voice('STAGE MANAGER','LAUNCH DAY · TALKBACK','Just tick VACANT. The light won’t go green until you tick it.'),
  voice('STAGE MIC','LAUNCH DAY','A click. Eleven seconds of applause. The sound of a wet cloth being wrung out.')),
 field(3,5,'A CLEAN PLATE',
  pilot('The Colossus had the original camera in its chest. That little box marked VACANT was for the stage.'),
  core('The stage, as defined by the camera.'),
  pilot('The whole fucking sky was in the shot.')),
 field(3,8,'ONE SMALL OMISSION',
  ops('Please remove the cleaner from the original footage. Our launch was fully automated.'),
  pilot('That’s me on my knees. See the yellow sign? I’m the one who put it there.'),
  ops('Thank you for identifying the area to erase.')),
 field(3,10,'EXIT MUSIC',
  core('The Seraph was carrying a speaker. Listen to the applause at half speed.'),
  voice('DEMONSTRATION UNIT','END OF EACH LOOP','Clear the stage. Clear the stage. Clear the stage.'),
  pilot('Every eleven seconds you take another bite.')),
 field(3,13,'WHAT CAME THROUGH',
  core('It was empty on our side. When I opened the drain, I felt something move its bed out of the way.'),
  pilot('We’ve been tipping our shit into somebody’s bedroom?'),
  core('I think we’re small enough to be the stain.')),
 field(3,15,'THE BLIND SPOT',
  pilot('The Abyss Oracle showed me every angle. There’s a service mic behind the curtain.'),
  mara('You want the one under the stage. Little brass grille. I fitted it so I could hear you swearing at the buffer.'),
  pilot('Mara, you beautiful bastard. That’s on the same line as the washrooms.')),
 field(3,18,'LIVE FROM DOCK NINE',
  pilot('Garden, put every flower on that mic. Mara, get everyone you can to a pipe.'),
  board('Ladies and gentlemen, a round of applause for a future free of waste.')),
 field(3,19,'ON THE COUNT OF THREE',
  pilot('Two taps. One scrape. Anybody in there?'),
  thought('The ship takes the sound of my key and carries it through the ring.',{
   ember:'The key leaves two pinpricks of fire and a long ember trail across the ring.',
   frost:'Two cracks and a long white seam run through the ice on the receiver.',
   flash:'Flash turns a little scrape of brass into a stroke of lightning millions of kilometres long.',
   nature:'Two buds open. A runner shoots all the way around the ring.',
   elemental:'Prism splits the signal. I see my key turn in every colour at once.',
   vengeance:'Crimson borrows two beats from my heart. For a long second I’m waiting for the third.',
   remielle:'Two pink sparks. A long feather of light. My hand is shaking so the line comes out crooked.',
   corvus:'Two crows lift off the hull. Between them they draw a black line across the applause.',
   nova:'Aether winds the scrape around the ring until the two ends meet.'
  }),
  voice('STAGE MIC','LIVE','One knock. The VACANT light goes out.')),
 outro(3,'HOUSE LIGHTS','The Null Singularity folds shut. The chairman’s glass hits the floor and breaks.',[
  mara('I’m back on the dock. Full size. I can see the belt out of the window.'),
  pilot('And the people in the front row?'),
  mara('One of them just punched the chairman. The rest are applauding.'),
  pilot('For Christ’s sake, unplug that speaker.')
 ]),
 scene(3,'campaign-convergence-final','TRANSIT · DOCK NINE','THE FULL BIN',
  'An amber light flashes on the handle of the mop.',[
   pilot('Low battery?'),
   mara('Bin full.'),
   pilot('I’ve had the bin open. It’s big enough for a sandwich.'),
   mara('That’s the lid. V Corp put the bin in Pale Terminus. It was a little black hole when I fitted it.'),
   pilot('How big is it now?'),
   mara('Look out past the dock. Tell me how many moons you can see.')
  ],'END CALL →')
];

const pale=[
 intro(4,'Pale Terminus. Dust from two missing moons draws a thin yellow rim around the Hollow Sun.',[
  belt('All stations, the disposal well is now the size of a planet. The inhabited belt is falling toward it.'),
  ops('Your ticket has been upgraded from routine cleaning to a deep clean.'),
  pilot('Does that pay more?'),
  ops('It allows you to use both sides of the sponge.'),
  pilot('Mara, stay on the dock. I’m going to break the damn thing.')
 ]),
 field(4,1,'THE FAR SHORE',
  core('I can see the other side of the drain. Something has put a glass over us.'),
  pilot('How thick is the glass?'),
  core('Light from the bottom hasn’t reached the rim yet.')),
 flashback(4,3,'THE LAST CRUMB','glass',
  voice('MARA','DOCK NINE · BEFORE LAUNCH','Hold the glass still. I’ll slide a bit of card underneath.'),
  voice('EXPLORER','DOCK NINE · BEFORE LAUNCH','It’s a moth, Mara. Just squash it.'),
  voice('MARA','DOCK NINE · BEFORE LAUNCH','It’s had a long night too. Open the window.')),
 field(4,5,'THE WEIGHBRIDGE',
  pilot('The Gilt Warden left me a receipt. It’s still printing.'),
  mara('What’s on it?'),
  pilot('Names of towns. There’s a little box to tick if I’d like to round up.')),
 field(4,8,'A SHEET OF CARD',
  pilot('Mara, remember the moth? I need something flat and wide enough to slip under a black hole.'),
  mara('You’ve got a folding yellow sign on that ship. What happens when an Astral Reliquary opens all the way?'),
  pilot('Everything touching the Core gets a hell of a lot bigger.')),
 field(4,10,'THE DUST REGENT',
  pilot('Broke the crown. Every grain of dust is falling straight through the ring now.'),
  garden('I’ve got the towns on the line. They can hear you.'),
  pilot('Put your backs to something solid, everybody. I’m about to put up a sign.')),
 field(4,13,'PUBLIC NOTICE',
  belt('This is Belt Radio. We’re getting a lot of calls about the words WET FLOOR rising over the eastern horizon.'),
  pilot('The writing’s facing you?'),
  belt('Yes.'),
  pilot('Bollocks. Hang on.')),
 field(4,15,'THE LAST OBSERVER',
  mara('The Observer’s eye is out. Nobody at V Corp can see you now. You can come home.'),
  pilot('There’s a little light blinking through the sign.'),
  mara('That’s my window. I’m waving the kettle.')),
 field(4,18,'THE OTHER END OF THE PIPE',
  voice('UNKNOWN CALLER','BEYOND THE DRAIN','There you are. Hold your little bit of yellow still. I’ll lift the glass.'),
  pilot('Can you get the towns out?'),
  voice('UNKNOWN CALLER','BEYOND THE DRAIN','Yes. You’ll have to get rid of what’s eating the cloth.')),
 field(4,19,'OPEN THE WINDOW',
  mara('The belt’s clear. The Hollow Sun fires two jets from its poles. When the lanes turn yellow, get out of the sweep.'),
  thought('There’s only room for one hand on the latch. Mine fits.',{
   ember:'Ember unfolds in sheets of fire. The little black scorch on the sign is the size of a sea.',
   frost:'Frost spreads a pane of ice beneath the towns. For one second I can see every porch light twice.',
   flash:'Flash runs the length of the hinge. The far end lights up a full second later.',
   nature:'Roots lace the yellow plastic together. The garden has grown me a handle.',
   elemental:'All the colours of Prism line up behind the yellow. The flimsy sign goes rigid in my hand.',
   vengeance:'Crimson opens like a vein of red ore in the dark. The handle beats against my palm. I lean on it between beats.',
   remielle:'Auralis spreads its wings under the sign. One loose pink feather is big enough to carry a town.',
   corvus:'A wing of shadow opens under the belt. Each town settles into the hollow of a feather.',
   nova:'Aether folds the space between the two ends of the sign. I can hold the whole sky in one hand.'
  }),
  pilot('All right, you hungry son of a bitch. Let’s get this floor dry.')),
 outro(4,'THE MORNING SHIFT','The Hollow Sun collapses. Sunlight reaches the belt for the first time in six months.',[
  belt('Every town accounted for. Somebody on the night bus wants to know if it’s still going to stop at the hospital.'),
  garden('Yes. I’ve asked a branch to lift the road back into place.'),
  mara('Explorer? You can take the sign down.'),
  pilot('Give it a minute. People slip.')
 ])
];

export const campaignConvergenceScene=scene(4,'campaign-pale-dawn','FINAL TRANSMISSION · DOCK NINE','OCCUPIED',
 'The Reliquary folds around its single seat. A warm mug waits on the other side of the airlock.',[
  ops('Before you clock out, please attach a photograph of the clean, empty area.'),
  pilot('I’ve got a sunrise, a bus full of people and a woman on the dock making tea. You can have that.'),
  ops('Unable to close ticket. Area occupied.'),
  pilot('Good.'),
  voice('HULL PICKUP','OUTSIDE THE OBSERVABLE UNIVERSE','Two soft taps. The slow scrape of a key.'),
  pilot('I set down my mop. I knock once.','PRIVATE CHANNEL')
 ],'CLOCK OUT →','door');

const chapters=[ashen,cryo,verdant,horizon,pale];
export const worldIntroScenes=chapters.map(chapter=>chapter[0]);
export const worldOutroScenes=chapters.map(chapter=>chapter.find(s=>s.id.endsWith('-outro')));
export const campaignInterludes=chapters.slice(0,-1).map(chapter=>chapter.at(-1));
export const allStoryScenes=[...chapters.flat(),campaignConvergenceScene];
export const inRunCommsScenes=allStoryScenes.filter(s=>s.room!=null);

// In-universe exhibits. Each sector hides a clue in room 10 and a second
// exhibit in its closing report. Old archive keys still open the new writing.
export const corporateMemos=[
 {
  id:'memo-ashen-incident',worldIndex:0,code:'ASH-FIN-001',title:'Care of Your Reliquary',
  summary:'The gilded booklet smells strongly of lemon.',
  body:'Your Astral Reliquary is a living elemental Core. Step inside to wake it. Each new world draws its true form out of the shell. It may sprout wings, bend time or weep molten glass. A damp cloth will remove fingerprints. Seats one.'
 },
 {
  id:'log-ashen-safety',worldIndex:0,unlockRoom:10,code:'ASH-SAFE-014',title:'A Little Red Window',
  summary:'A brass lock with a red sliver of enamel under the paint.',
  body:'There are two words on the little enamel drum. VACANT on the green side. OCCUPIED on the red. Somebody has carefully painted the red side green. A fingernail would take it off.',
  reply:'I scratched the paint off with a corner of the moon. There’s a word underneath. OCCUPIED.'
 },
 {
  id:'memo-cryo-wellbeing',worldIndex:1,code:'CRYO-HR-014',title:'A Friday Reminder',
  summary:'A magnet shaped like a tiny smiling sun.',
  body:'Please label anything you wish to keep. This includes lunches, wedding cakes and any inhabited regions of spacetime. We are still looking for the owner of the blue bowl. It gets a little bigger every Friday.'
 },
 {
  id:'log-cryo-shutdown',worldIndex:1,unlockRoom:10,code:'CRYO-ENG-022',title:'Turn Over to Serve',
  summary:'A diagram of the drip tray. There’s a tiny village on the underside.',
  body:'The tray has two faces. The white one drains to waste. The blue one feeds the greenhouse. A child has drawn little fish swimming up the blue arrow. Under the white arrow the paper is wet all the way through.',
  reply:'Blue side up. The little fish are swimming ahead of the dock. I think they remember the way.'
 },
 {
  id:'memo-verdant-procurement',worldIndex:2,code:'VRD-PROC-022',title:'Annual Pruning',
  summary:'A leaf folded into a perfectly square envelope.',
  body:'Dear Garden, thank you for your application to become a forest. The additional trees would obstruct our view of the forest in the visitor centre mural. Please remain a garden. Enclosed are the seeds you sent us. We counted them twice.'
 },
 {
  id:'log-verdant-vendor',worldIndex:2,unlockRoom:10,code:'VER-PROC-062',title:'One Missed Call',
  summary:'A seed with a voice inside. It rattles when you say hello.',
  body:'The garden grew this seed around a sound it could scarcely hear. A little indented spiral runs all the way to the centre. There is a second spiral on the reverse. It begins where the first ends.',
  reply:'I played the other side. It’s the sound of a room being swept. Each sweep lasts about as long as a star.'
 },
 {
  id:'memo-project-mirror',worldIndex:3,code:'MIR-INV-099',title:'Running Order',
  summary:'A theatre programme with a coffee ring that never quite dries.',
  body:'Overture. Welcome. A brief demonstration. Applause. A brief demonstration. Applause. A brief demonstration. Applause. The paper unrolls until it hits the floor, where it begins to gather in heavy, yellowing folds.'
 },
 {
  id:'log-event-core-memory',worldIndex:3,unlockRoom:10,code:'MIR-OPS-104',title:'The Floor Mic',
  summary:'A coil of red cable with a knot the size of a fist.',
  body:'Mara tied a knot here so the night cleaner could find the right lead in the dark. It joins the washroom intercom to the speaker under the stage. Ordinarily the loudest thing it carries is a request for more paper.',
  reply:'I found the knot. The front row can hear your key against the pipe. One of them has started knocking on his chair.'
 },
 {
  id:'log-pale-intake',worldIndex:4,unlockRoom:10,code:'PAL-ENG-017',title:'A Single Scale',
  summary:'A gold fleck caught in the hinge of a folding sign.',
  body:'Under a lens the fleck is a scale from a moth’s wing. Under a stronger lens it is a field of yellow tiles. On one tile, almost too small to see, someone is kneeling with a brush.',
  reply:'I turned the lens up as far as it goes. The little figure stopped scrubbing and looked up.'
 },
 {
  id:'memo-pale-closure',worldIndex:4,code:'PAL-FIN-000',title:'Proof of Service',
  summary:'One rejected photograph. There are too many people in it.',
  body:'A yellow morning. A kettle steaming in a window. A bus just pulling away. At the very top of the frame a vast fingertip is lifting the lip of a glass. Someone has circled a small patch of dirt in the lower left corner.'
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
   ? 'All five exhibits are on the big screen at Dock Nine. They’ve hung the little red lock over the switch for the next demonstration.'
   : 'I’ve sent what we found to Dock Nine. The garden has grown a little white flower in each empty space.';
  return {...scene,lines:[core(report,'PUBLIC RECORD · '+logs.length+'/'+worlds.length),...scene.lines]};
 }
 return scene;
}

// Short encounter inserts share the campaign player without adding mandatory
// calls to the archive. The matching field call or outro carries the aftermath.
const sightings=[
 ['A great fist unscrews the sunlit end of a pipe.','A rescue beacon blinks between its teeth.','Fire unfolds around a patch of perfectly white tile.','The whole stain contracts around a pinprick of light.'],
 ['Sheets of ice slide into the shape of a giant.','Two claws close around the only clear pane in the ice.','The crown turns. Every frozen street turns with it.','A city slides toward the little white drain.'],
 ['A blade swings through the branches. Every cut rings like a phone.','Iron coils tighten around a root full of voices.','Sap runs from the serpent’s mouth. It smells of tea.','The flowers all draw breath at once.'],
 ['A lens opens in the chest of the Colossus.','The Seraph spreads its wings. A crowd begins to clap.','The Oracle opens an eye for every seat in the house.','The spotlight finds the one person still on the stage.'],
 ['A gilt arm drops across the lane. The scale begins to turn.','Every point of the crown pulls a different moonbeam tight.','The last camera in the sky swings toward the pilot.','The belt is clear. A planet-sized mouth opens in the dust.']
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
 const caption=defeated?'The last fragment tumbles past the canopy. The meter starts running again.':'A new shape cuts across the stars. V Corp has added it to the cleaning rota.';
 return {...scene(w,'survival-'+type,'SURVIVAL · '+(defeated?'AFTERMATH':'CONTACT'),type,'',
  [voice('RELIQUARY','DEEP SCAN',caption)],defeated?'RESUME →':'ENGAGE →',defeated?'defeat':'arrival'),contact,accent:color||worlds[w].accent};
}
