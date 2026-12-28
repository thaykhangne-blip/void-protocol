import {coreSlots} from '../systems/coreMedia.js?v=9';

// Row-major atlas slots. Use stable IDs so sorting the catalog or adding an
// item cannot silently reassign another item's picture.
const items=[
 'cinder-oath','stillpoint','thunderclap-protocol','verdant-covenant','prism-paradox','blood-dividend',
 'last-light-first-dawn','side-cannons','fracture-drive','pale-orbit','bastion-weave','parallax-crown',
 'chrono-spindle','singularity-compass','ashen-vector','glass-comet','iron-psalm','afterburn-coil',
 'blue-shift-lens','deepwell-plating','kinetic-lattice','ghost-frequency','nullstone-heart','redline-prism',
 'eclipse-regulator','paradox-battery','starfall-mandrel','event-horizon-shell','axiom-engine','fractured-crown',
 'omega-spindle','singularity-forge','eternal-keystone','fragments','shards','chest'
];
const icons=[
 'solace','ruin','bastion','echo','lock','unknown',
 'attack','target','lightning','heart','shield','speed',
 'repair','sun','rapid','missiles','ricochet','clock',
 'fire','frost','nature','void','star','crimson',
 'codex','settings','shop','credits','forge','exchange',
 'launch','skull','cube','wing','crown','magnet'
];

const glyphs=new Map(Object.entries({
 '⚔':'attack','◎':'target','ϟ':'lightning','⚡':'lightning','♥':'heart','⬡':'shield','⬢':'shield',
 '▦':'kinetic-lattice','➤':'speed','✚':'repair','✹':'sun','☀':'sun','☼':'sun','✺':'sun','»':'rapid','↠':'missiles',
 '⊣':'missiles','↗':'ricochet','◷':'clock','♨':'fire','🔥':'fire','❄':'frost','❅':'frost','❧':'nature',
 '✿':'nature','❀':'nature','◉':'void','◌':'void','✧':'star','✦':'star','⟡':'crimson','☠':'skull',
 '▣':'shop','⚒':'forge','⇄':'exchange','↻':'exchange','◇':'cube','◈':'cube','❖':'cube',
 '♛':'crown','☄':'glass-comet','⌂':'launch','?':'unknown','→':'rapid'
}));
const titles=new Map(Object.entries({
 'MAGNETAR FIELD':'magnet','VOID SHARDS':'shards','SALVAGE DIVIDEND':'shards','SALVAGE PROTOCOL':'shards',
 'NEXUS FRAGMENTS':'fragments','MISSILE SALVO':'missiles','CRITICAL BATTERY':'paradox-battery',
 'CRITICAL PAYLOAD':'target','CRITICAL LENS':'target','MAX HP REINFORCEMENT':'heart',
 'ATK SPEED CONTROL':'rapid','OVERCHARGED PHOTONS':'starfall-mandrel','ARMOR MATRIX':'deepwell-plating',
 'REACTIVE PLATING':'iron-psalm','PHASE RESERVE':'wing','ORBITAL BUILD':'singularity-compass',
 'ORBITAL RESONANCE':'pale-orbit','ULTIMATE MASTERY':'crown','LIGHT FIELD':'sun',
 'SIDE CANNONS':'side-cannons','CHAIN LIGHTNING':'lightning','AETHER':'void',
 'HOMING GUIDANCE':'target','LAST STAND':'heart','PULSE REACTOR':'axiom-engine','TEMPORAL COMPRESSION':'clock'
}));
const elements={ember:'fire',frost:'frost',nature:'nature',flash:'lightning',elemental:'cube',vengeance:'crimson',remielle:'wing',nova:'void'};

// The first four columns are normal, passive, E and Q. Columns 4–7
// correspond to levels 5–20. Keep legacy Codex and save labels working.
const milestones={
 ember:['Cinderheart','Ashfall','Phoenix Furnace','Inferno Crown'],
 frost:['Permafrost','Glacial Bastion','Shatterglass','Absolute Zero'],
 flash:['Arc Conductor','Static Charge','Capacitor Surge','Thunderfield Overdrive'],
 nature:['Root Network','Symbiosis','Predator Bloom','Worldtree Protocol'],
 elemental:['Spectrum Calibration','Chromatic Tempest','Convergence','Fourfold Cataclysm'],
 vengeance:['Crimson Momentum','Blood Frenzy','Ruthless Pursuit','Last Rites'],
 remielle:['Prismatic Snare','Prism Flight','Prismatic','Luminous Armory'],
 nova:['Event Horizon','Singularity Amplifier','Gravitational Resonance','Black Sun Aftershock']
};
const evolutionByName=new Map();
for(const [id,names] of Object.entries(milestones)){
 names.forEach((name,i)=>evolutionByName.set(name.toUpperCase(),[id,i]));
}
evolutionByName.set('LUMINOUS WINGS',['remielle',3]);

export function createIconSet(media){
 const slots=new Map();
 function register(name,sheet,image,index,columns){
  const x=index%columns,y=Math.floor(index/columns),size=image.naturalWidth/columns;
  const step=100/(columns-1);
  const markup='<span aria-hidden="true" class="pixel-icon pixel-'+sheet+'" style="background-position:'+x*step+'% '+y*step+'%"></span>';
  slots.set(name,{image,size,x:x*size,y:y*size,markup});
 }
 for(const [sheet,names] of [['items',items],['icons',icons]]){
  if(media[sheet])names.forEach((name,i)=>register(name,sheet,media[sheet],i,6));
 }
 // The twin barrels belong to Side Cannons. Eventide uses the inclined
 // golden singularity from Aether's own signature art on both surfaces.
 const eventide=media.signatures?.get('nova')?.emblem;
 if(eventide)register('eventide-array','signatures',eventide.image,eventide.index,4);
 else if(slots.has('void'))slots.set('eventide-array',slots.get('void'));
 function icon(name,fallback='✦'){
  return slots.get(name)?.markup??fallback;
 }
 function itemIcon(item,hidden=false){
  return hidden?icon('lock','?'):icon(item.id,item.glyph);
 }
 function coreTile(id,column){
  const row=coreSlots.indexOf(id);
  if(!media.abilities||row<0||!Number.isInteger(column)||column<0||column>=8)return null;
  return '<span aria-hidden="true" class="pixel-icon pixel-abilities" style="background-position:'+column*100/7+'% '+row*100/7+'%"></span>';
 }
 function perkIcon(glyph,title=''){
  const key=String(title).trim().toUpperCase();
  const milestone=evolutionByName.get(key.replace(/^(AETHER|NATURE|CRIMSON|PRISM|AURALIS|FLASH|FROST|EMBER):\s*/,''));
  if(milestone)return evolutionIcon(milestone[0],milestone[1],glyph);
  return icon(titles.get(key)||glyphs.get(glyph),glyph);
 }
 function abilityIcon(id,index,glyph){
  const names=['attack','star',elements[id],'sun'];
  return (index>=0&&index<4?coreTile(id,index):null)??icon(names[index],glyph);
 }
 function evolutionIcon(id,index,glyph){
  return (index>=0&&index<4?coreTile(id,index+4):null)??icon(glyphs.get(glyph),glyph);
 }
 // Portal, status and pickup marks use the same decoded images as the menus.
 function drawIcon(ctx,name,x,y,size){
  const tile=slots.get(name);
  if(!tile)return false;
  ctx.drawImage(tile.image,tile.x,tile.y,tile.size,tile.size,x-size/2,y-size/2,size,size);
  return true;
 }
 return {icon,itemIcon,perkIcon,abilityIcon,evolutionIcon,drawIcon};
}
