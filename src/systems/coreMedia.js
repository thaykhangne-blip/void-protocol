// The atlas has two rows of four. The MP3 has the same row-major order,
// with silence at each boundary so adjacent effects never bleed through.
export const coreSlots = ['ember','frost','flash','nature','elemental','vengeance','remielle','nova'];
const slotSeconds = 1.2;

export function coreCue(id){
 const index = coreSlots.indexOf(id);
 return index < 0 ? null : {offset:index * slotSeconds, duration:1.12};
}

async function loadArt(url, signal){
 const atlas = new Image();
 signal.addEventListener('abort', () => atlas.removeAttribute('src'), {once:true});
 atlas.src = url;
 await atlas.decode();
 const size = atlas.naturalWidth / 4;
 if(!Number.isInteger(size) || size < 1 || atlas.naturalHeight !== size * 2){
  throw new Error('Expected a 4 by 2 core atlas');
 }
 // Cache a full-size portrait and one small combat sprite per core. The
 // selector reuses these same canvases, so switching cores requires no I/O.
 function tile(index, width){
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = width;
  canvas.setAttribute('aria-hidden','true');
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(atlas, index%4 * size, Math.floor(index/4) * size, size, size, 0, 0, width, width);
  return canvas;
 }
 return new Map(coreSlots.map((id, i) => [id, {portrait:tile(i, size), sprite:tile(i, 64)}]));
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

export async function preloadCoreMedia(artUrl, soundUrl, onProgress = () => {}, timeout = 12000){
 let completed = 0;
 // A bad optional asset must not block the other one or trap players on boot.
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
 const [art, sounds] = await Promise.all([
  prepare('graphics', loadArt, artUrl),
  prepare('sounds', loadSounds, soundUrl)
 ]);
 return {art, sounds};
}
