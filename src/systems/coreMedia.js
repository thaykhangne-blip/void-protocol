// Each set of eight sprites and the MP3 use the same row-major order,
// with silence at each boundary so adjacent effects never bleed through.
export const coreSlots = ['ember','frost','flash','nature','elemental','vengeance','remielle','nova'];
const slotSeconds = 1.2;

export function coreCue(id){
 const index = coreSlots.indexOf(id);
 return index < 0 ? null : {offset:index * slotSeconds, duration:1.12};
}

async function loadAtlas(url, signal, rows){
 const atlas = new Image();
 signal.addEventListener('abort', () => atlas.removeAttribute('src'), {once:true});
 atlas.src = url;
 await atlas.decode();
 const size = atlas.naturalWidth / 4;
 if(!Number.isInteger(size) || size < 1 || atlas.naturalHeight !== size * rows){
  throw new Error('Expected a 4 by '+rows+' atlas');
 }
 // Cut the sheet once. The transparent border on the effects prevents
 // adjacent glows from bleeding into the next sprite when scaled down.
 return function tile(index, width){
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = width;
  canvas.setAttribute('aria-hidden','true');
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(atlas, index%4 * size, Math.floor(index/4) * size, size, size, 0, 0, width, width);
  if(rows===4){
   const edge = context.createRadialGradient(width/2,width/2,width*.4,width/2,width/2,width*.5);
   edge.addColorStop(0,'#fff');
   edge.addColorStop(1,'transparent');
   context.globalCompositeOperation='destination-in';
   context.fillStyle=edge;
   context.fillRect(0,0,width,width);
  }
  return canvas;
 };
}

async function loadArt(url, signal){
 const tile = await loadAtlas(url, signal, 2);
 return new Map(coreSlots.map((id, i) => [id, {portrait:tile(i, 288), sprite:tile(i, 64)}]));
}

async function loadEffects(url, signal){
 const tile = await loadAtlas(url, signal, 4);
 return new Map(coreSlots.map((id,i)=>[id, {shot:tile(i,64), hit:tile(i+8,128)}]));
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

export async function preloadCoreMedia(artUrl, soundUrl, effectsUrl, onProgress = () => {}, timeout = 12000){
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
 const [art, sounds, effects] = await Promise.all([
  prepare('graphics', loadArt, artUrl),
  prepare('sounds', loadSounds, soundUrl),
  prepare('effects', loadEffects, effectsUrl)
 ]);
 return {art, sounds, effects};
}
