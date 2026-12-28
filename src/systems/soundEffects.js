// Layers are [instrument, start Hz, end Hz, seconds, gain, delay, attack].
// On noise layers the frequencies sweep a band-pass filter.
const cues={
 shoot_ember:[
  ['pulse',292,68,.15,.068],['noise',2900,380,.18,.095],['sine',140,49,.13,.053]
 ],
 shoot_frost:[
  ['glass',960,720,.14,.037],['sine',1550,1280,.18,.02,.014],['noise',7400,3200,.078,.048]
 ],
 shoot_flash:[
  ['noise',6200,900,.10,.084],['pulse',1320,195,.073,.043],['pulse',690,140,.07,.025,.037]
 ],
 shoot_nature:[
  ['pluck',378,161,.13,.064],['sine',265,530,.124,.035,.03],['noise',800,2700,.11,.055]
 ],
 shoot_elemental:[
  ['triangle',515,246,.14,.045],['glass',770,386,.14,.032,.018],['sine',1030,520,.12,.023,.035]
 ],
 shoot_vengeance:[
  ['noise',680,4600,.155,.11,0,.032],['pulse',218,56,.18,.063,.015],['glass',920,430,.094,.018,.045]
 ],
 shoot_remielle:[
  ['glass',530,790,.17,.042],['sine',1056,1056,.195,.024,.025],['noise',2800,7600,.15,.04]
 ],
 aether_beam:[
  ['pulse',980,260,.15,.045],['sine',185,72,.13,.048,.012],['triangle',1500,720,.065,.018,.018]
 ],
 hit:[['noise',2600,630,.066,.078],['triangle',223,85,.079,.046]],
 crit:[['noise',4500,840,.11,.088],['glass',1270,790,.13,.031],['pulse',248,60,.15,.052]],
 kill:[['noise',1650,180,.23,.11],['sine',198,49,.21,.084],['pluck',580,285,.12,.027,.02]],
 damage:[['pulse',184,51,.32,.09],['noise',2800,155,.26,.16],['triangle',135,63,.23,.07,.066]],
 block:[['glass',540,420,.23,.052],['sine',815,640,.21,.034,.018]],
 shield:[['pad',123,370,.47,.073],['glass',369,1108,.34,.034,.08]],
 break:[['noise',7100,220,.45,.15],['glass',1590,590,.27,.05],['sine',203,43,.42,.105,.04]],
 breach:[['pulse',147,98,.37,.053],['pulse',139,93,.36,.048,.18]],
 boss:[['pulse',98,49,.81,.092],['sine',70,38,.8,.11],['pulse',196,93,.62,.046,.21]],
 dash:[['noise',580,5200,.23,.14,0,.035],['triangle',230,820,.18,.04],['sine',124,50,.17,.055]],
 charge:[['sine',98,392,1.68,.062,0,1.38],['noise',360,4800,1.69,.083,0,1.52],['glass',196,784,1.62,.033,0,1.41]],
 ultimate:[['sine',140,38,.7,.13],['noise',4500,160,.58,.12],['pulse',262,1048,.4,.037]],
 ready:[['glass',587,587,.23,.042],['glass',880,880,.43,.047,.115]],
 xp:[['sine',700,1050,.105,.041],['sine',1400,1575,.095,.014,.025]],
 level:[['pluck',392,392,.33,.058],['pluck',587,587,.36,.06,.09],['glass',784,784,.58,.065,.19]],
 clear:[['pad',294,294,.64,.069],['glass',440,440,.52,.048,.13],['glass',659,659,.8,.043,.27]],
 collapse:[['noise',2200,90,1.1,.18],['sine',180,33,1.2,.13],['pad',98,49,.95,.084,.13]],
 lost:[['pad',294,293,.64,.08],['pad',220,218,.73,.07,.19],['pad',147,110,1.36,.086,.39]],
 portal:[['noise',420,5700,.49,.085,0,.14],['pad',147,588,.47,.058],['glass',440,880,.45,.032,.08]],
 ui:[['pluck',680,540,.073,.042],['sine',1020,1020,.075,.019,.023]],
 text:[['triangle',780,460,.032,.018,0,.002]],
 companion_ruin_fire:[['sawtooth',760,310,.085,.018],['triangle',1450,680,.055,.012,.012]],
 companion_ruin_hit:[['sawtooth',330,95,.11,.026],['triangle',1050,420,.07,.014,.012]],
 companion_execute:[['sawtooth',620,42,.32,.045],['triangle',1180,180,.25,.025,.025],['sine',90,34,.28,.045,.045]],
 companion_solace_heal:[['sine',660,990,.18,.024],['triangle',990,1320,.2,.014,.045]],
 companion_sanctuary:[['sine',220,660,.42,.04],['triangle',440,880,.48,.025,.06],['sine',1320,1760,.28,.012,.16]],
 companion_bastion_wave:[['sine',145,55,.2,.045],['sawtooth',280,90,.16,.02,.015]],
 companion_bastion_barrier:[['sine',180,420,.34,.035],['triangle',520,1040,.3,.022,.035],['sine',1250,760,.2,.012,.11]],
 companion_echo_pulse:[['sine',520,180,.18,.032],['triangle',1040,520,.14,.018,.025]],
 companion_echo_burst:[['sine',260,70,.42,.055],['triangle',520,1040,.3,.03,.035],['sine',1560,780,.24,.018,.09]],
 aether_black_sun_start:[['sine',190,34,.9,.065],['sawtooth',420,58,.72,.025,.04],['triangle',980,150,.62,.018,.12]],
 aether_black_sun_pulse:[['sine',105,48,.42,.035],['triangle',340,120,.34,.016,.025],['sawtooth',760,260,.22,.009,.06]],
 aether_black_sun_collapse:[['sine',220,30,.78,.075],['sawtooth',680,55,.56,.035,.025],['triangle',1250,180,.42,.026,.055],['square',90,38,.65,.018,.08]],
 aether_event_horizon:[['sine',520,80,.42,.045],['triangle',1150,240,.28,.02,.035]]
};

// One sound per volley or cluster of impacts, even on large area attacks.
const gaps={
 hit:.078,crit:.12,kill:.09,xp:.072,damage:.14,block:.15,shield:.32,breach:.38,
 ui:.055,text:.052,portal:.19,ready:1,break:.24,aether_beam:.115,aether_black_sun_pulse:.72,
 companion_ruin_fire:.42,companion_ruin_hit:.11,companion_solace_heal:.7,companion_sanctuary:2.5,
 companion_bastion_wave:.45,companion_bastion_barrier:2.5,companion_echo_pulse:.25,companion_echo_burst:.65
};

export function createEffects(ac,voice,bus){
 const active=new Set(),last=new Map();
 const pitches=[1,1.026,.982,1.012,.967];
 let variation=0;
 return {
  play(type,pan=0){
   const now=ac.currentTime,shot=type.startsWith('shoot_');
   const gap=shot ? .095 : gaps[type]??.04;
   if(!cues[type]||now-(last.get(type)??-Infinity)<gap)return;
   last.set(type,now);
   const vary=shot||type==='hit'||type==='kill'||type==='aether_beam';
   const rate=vary?pitches[variation++%pitches.length]:1;
   for(const [wave,from,to,length,volume,delay=0,attack] of cues[type]){
    const source=voice(bus,now+delay,wave,from*rate,to*rate,length,volume,attack,pan);
    active.add(source);
    source.onended=()=>active.delete(source);
   }
  },
  stop(){
   for(const source of active)source.stop(ac.currentTime+.025);
   active.clear();
   last.clear();
  }
 };
}
