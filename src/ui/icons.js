import {drawSirenFallback} from '../render/entities/companionSprites.js?v=10';
import {drawCrimsonFrame} from '../render/cores/crimson/crimsonArt.js?v=7';
import {drawCrimsonEmblem} from '../render/cores/crimson/crimsonShards.js?v=2';
import {paintSprite,spriteLost} from '../render/spriteCache.js';
import {paintEvolution} from '../render/evolutionArt.js?v=51';
import {COMPANION_BY_ID} from '../data/companions.js?v=8';
import {coreSlots} from '../render/coreMedia.js?v=60';
import {newPerks,coreRelics} from '../data/perks.js?v=21';
import {voidWeapons} from '../data/voidWeapons.js?v=11';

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
// The equipment sheet keeps the original item order, except the old
// Side Cannons cell belongs to Eventide Array. New shards follow the allies
// so all existing equipment keeps its original coordinates.
const equipment=[...items.slice(0,7),'eventide-array',...items.slice(8,33),...icons.slice(0,4),'funeral-eclipse','siren'];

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

// Exclusive relics have stable cells independent of card order or rarity.
// Each row of perks.webp has six 64px tiles. The last row is for legacy
// Aether labels that still appear in core details and older builds.
const perkTiles=[
 'ASHEN APPETITE','CINDER MARK','CROWN OF CINDERS','IGNITION CASCADE','INFERNAL CONFLUX','KINDLED ENGINE',
 'LAST SPARK','PYRE CASCADE','SCORCHING WAKE','SUNFIRE RESERVOIR','ABSOLUTE AEGIS','BLUE HOUR',
 'CRYSTAL RESONANCE','GLACIER HEART','RIME PLATING','SHARDSTORM','SHATTER PROTOCOL','STILLWATER FOCUS',
 'WINTER PULSE','ZERO-POINT FRACTURE','ARC FLASH','CAPACITOR CASCADE','LIVE WIRE','NERVOUS SYSTEM',
 'OVERLOAD WINDOW','STATIC OVERLOAD','STORM CHASER','STORM CIRCUIT','THUNDER GOD','VOLTAGE SPIKE',
 'DEEP ROOTS','EVERGREEN COVENANT','HUNTER BLOOM','LIVING CANOPY','POLLEN ARMOR','SEEDLING RESERVE',
 'BURNING CONSTELLATION','CHAIN REACTION','CHROMATIC SHELL','CUBIC OVERLOAD','ELEMENTAL AFTERSHOCK','FOURFOLD RESONANCE',
 'FROST LATTICE','SPECTRAL FOCUS','SPECTRUM MASTERY','VERDANT SWARM','BLOOD CONVERSION','BLOOD MOON',
 'IRON OATH','RED HARVEST','REDLINE INSTINCT','SANGUINE RESERVOIR','CORE RESONANCE','DAYBREAK CHORUS',
 'LASTING RADIANCE','MULTIPLICITY','PRISM ECHO','SWIFT CURRENT','AURALIS CORE · LUMINE',null,
 'BLACK SUN CATALYST','COLLAPSING STAR','GRAVITATIONAL LENS','GRAVITY WELL','LUMINAL OVERDRIVE','ORBITAL RESONANCE',
 'SUPERNOVA GUIDANCE','PRISMATIC OVERDRIVE','AETHER: PRISM ECHO','PRISM FOCUS','OVERCLOCK','SPECTRUM BURN'
];
const talentTiles=new Map(newPerks.map((p,index)=>[p.title.split(': ').at(-1),index]));
['TAPROOT','SAP RETURN','SPORE BURST','HALO MEND','MORNING STAR','TAILWIND','AFTERIMAGE']
 .forEach((name,i)=>talentTiles.set(name,11+i));
const perkByName=new Map(perkTiles.map((name,index)=>[name,index]));
perkByName.set('ABSOLUTE AEGIS RELIC',perkByName.get('ABSOLUTE AEGIS'));
perkByName.set('SINGULARITY FOCUS',perkByName.get('BLACK SUN CATALYST'));

// Remap just Echo's tile once, preserving the atlas silhouette and alpha.
// Cards and the orbiting companion both draw the same pink resonator.
function echoIcon({image,x,y,size}){
 const tile=image.ownerDocument.createElement('canvas');
 tile.width=tile.height=size;
 const g=tile.getContext('2d');
 g.drawImage(image,x,y,size,size,0,0,size,size);
 const pixels=g.getImageData(0,0,size,size),data=pixels.data;
 const pink=COMPANION_BY_ID.echo.color.slice(1).match(/../g).map(hex=>parseInt(hex,16));
 const shades=[[29,9,44],[111,31,87],[215,74,155],pink,[255,255,255]];
 for(let i=0;i<data.length;i+=4){
  if(!data[i+3])continue;
  const light=(data[i]+2*data[i+1]+data[i+2])/255;
  const band=Math.min(3,Math.floor(light)),f=light-band;
  for(let k=0;k<3;k++)data[i+k]=shades[band][k]*(1-f)+shades[band+1][k]*f;
 }
 g.putImageData(pixels,0,0);
 return tile;
}

const corvusPerks=coreRelics.filter(p=>p.title.startsWith('CORVUS:')).map(p=>p.title.slice(8));
function corvusTile(slot){
 return '<span aria-hidden="true" class="pixel-icon pixel-corvus" style="background-position:'+slot*100/18+'% 0%"></span>';
}

export function createIconSet(media){
 const slots=new Map();
 function standalone(id,sheet,image){
  const markup='<span aria-hidden="true" class="pixel-icon pixel-'+sheet+'" style="background-image:url('+image.toDataURL()+');background-size:100% 100%"></span>';
  slots.set(id,{image,size:image.width,x:0,y:0,markup});
 }
 function register(name,sheet,image,index,columns,color,rows=columns){
  const x=index%columns,y=Math.floor(index/columns),size=image.naturalWidth/columns;
  const step=100/(columns-1),rowStep=100/(rows-1);
  const tint=color?'--signature-glow:'+color+'66;':'';
  const markup='<span aria-hidden="true" class="pixel-icon pixel-'+sheet+'" style="'+tint+'background-position:'+x*step+'% '+y*rowStep+'%"></span>';
  slots.set(name,{image,size,x:x*size,y:y*size,markup});
 }
 for(const [sheet,names] of [['items',items],['icons',icons]]){
  if(media[sheet])names.forEach((name,i)=>register(name,sheet,media[sheet],i,6));
 }
 const echo=slots.get('echo');
 if(!media.equipment&&echo?.image.ownerDocument){
  const image=echoIcon(echo);
  const markup='<span aria-hidden="true" class="pixel-icon pixel-icons pixel-echo" style="background-image:url('+image.toDataURL()+');background-size:100% 100%"></span>';
  slots.set('echo',{image,size:image.width,x:0,y:0,markup});
 }
 // All surfaces share one equipment slot, with the legacy art still
 // available if this optional sheet fails to load.
 if(media.equipment){
  const full=media.equipment;
  // Filter once at load time for the 19–26 px satellites in combat.
  const small=full.ownerDocument?.createElement('canvas');
  if(small){
   small.width=320;small.height=200;
   paintSprite(small,ctx=>{
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(full,0,0,small.width,small.height);
   });
  }
  equipment.forEach((name,i)=>{
   register(name,'equipment',full,i,8,null,5);
   if(small)slots.get(name).thumbnail=small;
  });
 }else{
  // Siren joined after the legacy companion sheet was painted.
  const doc=globalThis.document;
  if(media.icons&&doc){
   const tile=doc.createElement('canvas');
   tile.width=tile.height=48;
   paintSprite(tile,g=>drawSirenFallback(g,24,24));
   standalone('siren','siren',tile);
  }
  // Preserve original generated icons and effects as offline fallbacks.
  if(slots.has('void'))slots.set('eventide-array',slots.get('void'));
  for(const {id,signatureCoreId,color} of voidWeapons){
   if(!signatureCoreId)continue;
   const effect=media.signatures?.get(signatureCoreId);
   const image=id==='prism-paradox'?media.prismCrystal:effect?.icon;
   if(image){
    // Reuse standalone art for both HTML cards and the in-game orbit.
    const sheet={corvus:'funeral',vengeance:'dividend',elemental:'prism',remielle:'feather',nova:'eventide'}[signatureCoreId]??'flame';
    standalone(id,sheet,image);
    continue;
   }
   const tile=effect?.emblem;
   if(tile)register(id,'signatures',tile.image,tile.index,4,color);
  }
 }
 function icon(name,fallback='✦'){
  return slots.get(name)?.markup??fallback;
 }
 function itemIcon(item,hidden=false){
  return hidden?icon('lock','?'):icon(item.id,item.glyph);
 }
 // Use a still from the evolved flame for the level-15 reward, including
 // its archived perk label in the Codex and existing builds.
 const furnace=media.evolved?.get('ember')?.sprite?.toDataURL?.();
 // Use the same shipped evolution tiles as the other cores. Baking these
 // from live preview canvases during startup can cache a transparent pose.
 // Keep a generated fallback for installations missing the ability atlas.
 const stages=new Map();
 if(!media.abilities)for(const id of ['nova','remielle']){
  const tile=media.art?.get(id)?.preview?.ownerDocument?.createElement('canvas');
  if(!tile)continue;
  tile.width=tile.height=80;
  const images=[];
  for(let tier=1;tier<=4;tier++){
   paintEvolution(tile,media,id,tier,0,true);
   images.push(tile.toDataURL());
  }
  stages.set(id,images);
 }
 // The Crimson row is baked from the in-game painters. Keep the canvas
 // fallback for installations running without the optional icon sheets.
 const crimsonTiles=[];
 function coreTile(id,column){
  if(id==='corvus')return corvusTile(column);
  if(id==='vengeance'&&!media.abilities&&media.art?.has(id)){
   if(crimsonTiles[column])return crimsonTiles[column];
   const tile=media.art.get(id).portrait?.ownerDocument?.createElement('canvas');
   if(tile){
    tile.width=tile.height=128;
    const g=tile.getContext('2d');
    if(column<4)drawCrimsonEmblem(g,column);
    else drawCrimsonFrame(g,0,column>=6,column-3);
    return crimsonTiles[column]='<span aria-hidden="true" class="pixel-icon pixel-abilities" style="background-image:url('+tile.toDataURL()+');background-size:100% 100%"></span>';
   }
  }
  const pose=id==='ember'&&column===6?furnace:stages.get(id)?.[column-4];
  if(pose){
   return '<span aria-hidden="true" class="pixel-icon pixel-abilities" style="background-image:url('+pose+');background-size:100% 100%"></span>';
  }
  const row=coreSlots.indexOf(id);
  if(!media.abilities||row<0||!Number.isInteger(column)||column<0||column>=8)return null;
  const sheet=id==='vengeance'?'pixel-abilities pixel-crimson':'pixel-abilities';
  return '<span aria-hidden="true" class="pixel-icon '+sheet+'" style="background-position:'+column*100/7+'% '+row*100/7+'%"></span>';
 }
 function perkIcon(glyph,title='',coreId){
  // Exchange and saved builds include market/level prefixes and rank suffixes.
  const key=String(title).trim().toUpperCase().replace(/\s+/g,' ')
   .replace(/^MARKET:\s*/,'').replace(/^LV\s*\d+\s*[·:]\s*/,'').replace(/ \d+$/,'');
  const name=key.replace(/^(AETHER|NOVA|NATURE|CRIMSON|PRISM|PRISM FLIGHT|AURALIS|FLASH|FROST|EMBER|CORVUS):\s*/,'');
  const feather=corvusPerks.indexOf(name);
  if(feather!==-1)return corvusTile(8+feather);
  const talent=talentTiles.get(name);
  if(talent!==undefined){
   const x=talent%4,y=Math.floor(talent/4);
   return '<span aria-hidden="true" class="pixel-icon pixel-talents" style="background-position:'+x*100/3+'% '+y*25+'%"></span>';
  }
  const milestone=evolutionByName.get(name);
  if(milestone)return evolutionIcon(milestone[0],milestone[1],glyph);
  const legacyEcho=name==='PRISM ECHO'&&(/^(AETHER|NOVA):/.test(key)||(key===name&&coreId==='nova'));
  const slot=perkByName.get(legacyEcho?'AETHER: PRISM ECHO':name);
  if(media.perks&&slot!==undefined){
   const x=slot%6,y=Math.floor(slot/6);
   return '<span aria-hidden="true" class="pixel-icon pixel-perks" style="background-position:'+x*20+'% '+y*100/11+'%"></span>';
  }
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
  const image=tile.thumbnail&&size<=40&&!spriteLost(tile.thumbnail)?tile.thumbnail:tile.image;
  const scale=image===tile.image?1:.25;
  ctx.drawImage(image,tile.x*scale,tile.y*scale,tile.size*scale,tile.size*scale,x-size/2,y-size/2,size,size);
  return true;
 }
 return {icon,itemIcon,perkIcon,abilityIcon,evolutionIcon,drawIcon};
}
