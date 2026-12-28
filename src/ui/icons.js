// Row-major atlas slots. Use stable IDs so sorting the catalog or adding an
// item cannot silently reassign another item's picture.
const items=[
 'cinder-oath','stillpoint','thunderclap-protocol','verdant-covenant','prism-paradox','blood-dividend',
 'last-light-first-dawn','eventide-array','fracture-drive','pale-orbit','bastion-weave','parallax-crown',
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
 'SIDE CANNONS':'eventide-array','CHAIN LIGHTNING':'lightning','AETHER':'void',
 'HOMING GUIDANCE':'target','LAST STAND':'heart','PULSE REACTOR':'axiom-engine','TEMPORAL COMPRESSION':'clock'
}));
const elements={ember:'fire',frost:'frost',nature:'nature',flash:'lightning',elemental:'cube',vengeance:'crimson',remielle:'wing',nova:'void'};

export function createIconSet(media){
 const slots=new Map();
 for(const [sheet,names] of [['items',items],['icons',icons]]){
  const image=media[sheet];
  if(!image)continue;
  const size=image.naturalWidth/6;
  names.forEach((name,i)=>{
   const x=i%6,y=Math.floor(i/6);
   const markup='<span aria-hidden="true" class="pixel-icon pixel-'+sheet+'" style="background-position:'+x*20+'% '+y*20+'%"></span>';
   slots.set(name,{image,size,x:x*size,y:y*size,markup});
  });
 }
 function icon(name,fallback='✦'){
  return slots.get(name)?.markup??fallback;
 }
 function itemIcon(item,hidden=false){
  return hidden?icon('lock','?'):icon(item.id,item.glyph);
 }
 function perkIcon(glyph,title=''){
  return icon(titles.get(String(title).trim().toUpperCase())||glyphs.get(glyph),glyph);
 }
 function abilityIcon(id,index,glyph){
  const names=['attack','star',elements[id],'sun'];
  return icon(names[index],glyph);
 }
 // Portal, status and pickup marks use the same decoded images as the menus.
 function drawIcon(ctx,name,x,y,size){
  const tile=slots.get(name);
  if(!tile)return false;
  ctx.drawImage(tile.image,tile.x,tile.y,tile.size,tile.size,x-size/2,y-size/2,size,size);
  return true;
 }
 return {icon,itemIcon,perkIcon,abilityIcon,drawIcon};
}
