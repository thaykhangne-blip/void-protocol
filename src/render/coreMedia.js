import {buildPrismCrystal} from './cores/prism/prismCrystal.js?v=2';
import {buildBosses, buildCore, buildDrones, buildEffects} from './pixelSprites.js?v=50';

// Each set of eight sprites and the MP3 use the same row-major order,
// with silence at each boundary so adjacent effects never bleed through.
export const coreSlots = ['ember','frost','flash','nature','elemental','vengeance','remielle','nova'];
const bodySlots=[...coreSlots,'corvus'];
const slotSeconds = 1.2;

export function coreCue(id){
 const index = coreSlots.indexOf(id);
 return index < 0 ? null : {offset:index * slotSeconds, duration:1.12};
}

async function loadImage(url,signal,width,height){
 const image=new Image();
 signal.addEventListener('abort',()=>image.removeAttribute('src'),{once:true});
 image.src=url;
 await image.decode();
 if(image.naturalWidth!==width||image.naturalHeight!==height){
  throw new Error('Unexpected dimensions for '+url);
 }
 return image;
}

// Keep the shared source atlas. Generated animation frames belong to
// the current screen, and only the cores actually drawn need them.
function effectLibrary(image,fallbacks,signature=false){
 const ids=new Set(image?coreSlots:fallbacks);
 const generated=new Map(),custom=new Map();
 return {
  get size(){return ids.size;},
  has:id=>ids.has(id),
  keys:()=>ids.keys(),
  register(id,build){ids.add(id);custom.set(id,build);generated.delete(id);},
  get(id){
   if(!ids.has(id))return;
   if(generated.has(id))return generated.get(id);
   const build=custom.get(id),index=coreSlots.indexOf(id);
   const effect=build?build():buildEffects(image,index,signature);
   if(!build&&signature&&image)effect.emblem={image,index};
   generated.set(id,effect);
   return effect;
  },
  release(){generated.clear();}
 };
}

async function loadSounds(url, signal){
 // Decode without opening an output device. Playback still uses the game's
 // gesture-unlocked AudioContext and respects the existing SFX preference.
 const Decoder = window.OfflineAudioContext || window.webkitOfflineAudioContext;
 if(!Decoder)return null;
 const response = await fetch(url, {signal});
 if(!response.ok)throw new Error('Sound bank HTTP ' + response.status);
 const bytes = await response.arrayBuffer();
 const bank = await new Decoder(1, 1, 44100).decodeAudioData(bytes);
 if(bank.duration < coreSlots.length * slotSeconds - .05)throw new Error('Incomplete core sound bank');
 return bank;
}

export async function preloadCoreMedia(urls, onProgress = () => {}, timeout = 12000){
 let completed = 0;
 // A bad optional asset must not block the others or trap players on boot.
 async function prepare(name, load, url){
  const controller = new AbortController();
  let timer;
  try{
   const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
     controller.abort();
     reject(new Error('Timed out'));
    }, timeout);
   });
   return await Promise.race([load(url, controller.signal), deadline]);
  }catch(error){
   console.warn('Using built-in core ' + name, error);
   return null;
  }finally{
   clearTimeout(timer);
   onProgress(++completed, name);
  }
 }
 const previews=new Map();
 let aether;
 async function buildCores(evolved){
  // Start the remaining downloads before painting the local sprites.
  await Promise.resolve();
  return new Map(bodySlots.map((id,i)=>{
   // Aether's evolutions share the base strip, including Black Sun.
   if(id==='nova')return [id,aether??=buildCore(null,i,false,previews)];
   return [id,buildCore(null,i,evolved,previews)];
  }));
 }
 const [art,evolved,signatureAtlas,sounds,effectAtlas,droneAtlas,abilities,casts,hazards,bossAtlas,worlds,horizon,items,icons,perks,equipment]=await Promise.all([
  prepare('graphics',()=>buildCores(false)),
  prepare('evolved',()=>buildCores(true)),
  prepare('signatures',(url,signal)=>loadImage(url,signal,320,320),urls.signatures),
  prepare('sounds',loadSounds,urls.sounds),
  prepare('effects',(url,signal)=>loadImage(url,signal,320,320),urls.effects),
  prepare('drones',(url,signal)=>loadImage(url,signal,128,64),urls.drones),
  prepare('abilities',(url,signal)=>loadImage(url,signal,384,384),urls.abilities),
  prepare('casts',(url,signal)=>loadImage(url,signal,512,512),urls.casts),
  prepare('hazards',(url,signal)=>loadImage(url,signal,384,192),urls.hazards),
  prepare('bosses',(url,signal)=>loadImage(url,signal,256,128),urls.bosses),
  prepare('worlds',(url,signal)=>loadImage(url,signal,512,512),urls.worlds),
  prepare('horizon',(url,signal)=>loadImage(url,signal,640,360),urls.horizon),
  prepare('items',(url,signal)=>loadImage(url,signal,384,384),urls.items),
  prepare('icons',(url,signal)=>loadImage(url,signal,288,288),urls.icons),
  prepare('perks',(url,signal)=>loadImage(url,signal,384,768),urls.perks),
  prepare('equipment',(url,signal)=>loadImage(url,signal,1280,800),urls.equipment)
 ]);
 const effects=effectLibrary(effectAtlas,['ember','frost','vengeance','remielle']);
 const signatures=effectLibrary(signatureAtlas,['vengeance','remielle'],true);
 effects.register('corvus',()=>buildEffects(null,8));
 signatures.register('corvus',()=>buildEffects(null,8,true));
 let drones,bosses,prismCrystal;
 const bodies=new Set([...(art?.values()||[]),...(evolved?.values()||[])]);
 function releaseArt(){
  // Relinquish the large pixel buffers now, even if the browser delays GC.
  for(const {sheet} of previews.values())sheet.width=0;
  previews.clear();
  for(const body of bodies)body.release();
  effects.release();
  signatures.release();
  drones=bosses=prismCrystal=null;
 }
 return {art,evolved,releaseArt,sounds,equipment,signatures,effects,
  get drones(){return droneAtlas&&(drones??=buildDrones(droneAtlas));},
  get bosses(){return bossAtlas&&(bosses??=buildBosses(bossAtlas));},
  get prismCrystal(){return prismCrystal??=buildPrismCrystal();},
  abilities,casts,hazards,worlds,horizon,items,icons,perks};
}
