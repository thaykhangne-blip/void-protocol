// Shared instruments. Cache the noise buffer and the band-limited wave tables
// once per audio context, including on devices with a different sample rate.
const harmonics = {
 pad:   [0,1,.29,.16,.055,.025],
 pulse: [0,1,.12,.43,.06,.18,0,.08],
 glass: [0,1,.08,.02,.21,0,.03,.055],
 pluck: [0,1,.52,.28,.11,.09,.04]
};

export function createVoice(ac){
 const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
 const samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 const waves=new Map();
 for(const [key,partials] of Object.entries(harmonics)){
  waves.set(key,ac.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials)));
 }

 // All voices have a finite lifetime, including the noise sweeps. The last
 // few milliseconds fade to zero before the source stops.
 return function voice(bus,when,wave,from,to,duration,level,attack=.005,pan=0,hold=0){
  const end=when+duration;
  const envelope=ac.createGain();
  let source,pitch;
  if(wave==='noise'){
   source=ac.createBufferSource();
   source.buffer=noise;
   const filter=ac.createBiquadFilter();
   filter.type='bandpass';
   filter.Q.value=.8;
   pitch=filter.frequency;
   source.connect(filter).connect(envelope);
  }else{
   source=ac.createOscillator();
   if(waves.has(wave))source.setPeriodicWave(waves.get(wave));
   else source.type=wave;
   pitch=source.frequency;
   source.connect(envelope);
  }
  pitch.setValueAtTime(from,when);
  if(from!==to)pitch.exponentialRampToValueAtTime(to,end);
  const gain=envelope.gain;
  gain.setValueAtTime(0,when);
  gain.linearRampToValueAtTime(level,when+attack);
  if(hold)gain.linearRampToValueAtTime(level*.75,when+attack+hold);
  gain.exponentialRampToValueAtTime(level*.004,end);
  gain.linearRampToValueAtTime(0,end+.005);
  if(pan&&ac.createStereoPanner){
   const panner=ac.createStereoPanner();
   panner.pan.value=pan;
   envelope.connect(panner).connect(bus);
  }else envelope.connect(bus);
  source.start(when);
  source.stop(end+.006);
  return source;
 };
}
