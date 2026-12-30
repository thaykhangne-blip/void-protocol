// Short one-shots on the existing effects bus. Cooldowns are in audio-clock
// seconds, so a volley, a crowd or a held key cannot play every layer per hit.
// Layers use [start Hz, end Hz, seconds, wave, peak, delay, attack, stereo offset].
const cue=(gap,...layers)=>({gap,layers});

export const feedback={
 // The high, airy E sound and quiet dash click leave the longer Q cue distinct.
 skill_ready:cue(.65,[780,1040,.13,'sine',.041],[1560,1560,.24,'sine',.026,.055]),
 dash_ready:cue(.5,[460,900,.115,'triangle',.034],[2100,3600,.085,'noise',.032,.018]),
 unavailable:cue(.32,[280,202,.075,'triangle',.036],[210,146,.085,'sine',.03,.075]),
 intercept:cue(.13,[2900,6500,.12,'noise',.093],[1460,2110,.19,'sine',.031,.02]),
 hull_low:cue(5,[160,120,.28,'triangle',.072,.09],[160,100,.35,'triangle',.065,.37],[74,50,.45,'sine',.07,.38]),
 ward_break:cue(.45,[1280,240,.32,'triangle',.046],[5300,740,.29,'noise',.14],[780,240,.28,'sine',.03,.06]),

 // Signature accents sit under the primary and critical-hit transients.
 cinder_burst:cue(.28,[1450,180,.22,'noise',.088],[136,47,.19,'triangle',.048,.025]),
 ice_shatter:cue(.3,[6500,2200,.135,'noise',.095],[2530,2090,.25,'sine',.028],[3410,2640,.21,'sine',.037,.033]),
 overload:cue(.31,[2700,110,.092,'sawtooth',.03],[5300,410,.1,'noise',.11,.03],[1560,135,.12,'triangle',.034,.089]),
 bloom:cue(.34,[710,265,.14,'sine',.044],[360,920,.22,'triangle',.03,.03],[1240,2550,.2,'noise',.038,.05]),
 prism_burst:cue(.38,[693,1150,.24,'sine',.033],[1386,965,.24,'sine',.032,.026],[2079,2890,.19,'sine',.022,.054]),
 blood_pulse:cue(.4,[156,52,.18,'sine',.064],[890,156,.155,'noise',.072],[112,48,.16,'triangle',.04,.115]),
 dawn_feathers:cue(.33,[2230,6900,.32,'noise',.058,0,.08],[1230,1450,.26,'sine',.029],[1850,2175,.31,'sine',.022,.057]),
 eventide_open:cue(.52,[110,42,.52,'sine',.063],[1640,260,.44,'noise',.08,0,.17],[1840,920,.29,'sine',.028,.05]),
 well_collapse:cue(.32,[3200,630,.15,'noise',.12],[182,41,.38,'triangle',.073,.028],[83,35,.44,'sine',.072,.05]),

 // Wind-ups are short and pitched up. The actual release is lower and noisy.
 aim_warning:cue(.52,[960,1220,.135,'sine',.055],[1100,1450,.16,'sine',.058,.145]),
 rush_warning:cue(.45,[125,465,.34,'triangle',.052,0,.19],[530,2100,.37,'noise',.07,0,.16]),
 hostile_fire:cue(.21,[480,87,.15,'triangle',.031],[2160,490,.16,'noise',.045]),
 boss_incoming:cue(1.8,[99,52,.78,'sine',.1],[225,116,.68,'sawtooth',.03,0,.12],[270,141,.57,'triangle',.048,.16,.095]),
 boss_aim:cue(.48,[342,684,.36,'triangle',.063,0,.13],[1026,1368,.15,'sine',.04,.04],[1026,1368,.16,'sine',.04,.22]),
 boss_volley:cue(.23,[226,51,.29,'triangle',.071],[1880,340,.21,'noise',.096],[380,127,.2,'sine',.036,.026]),
 boss_phase:cue(1,[65,135,.7,'sine',.092],[182,390,.59,'sawtooth',.029,0,.2],[2200,360,.46,'noise',.12,.25],[146,52,.52,'triangle',.074,.34]),
 boss_curse:cue(.8,[480,166,.4,'triangle',.044],[501,141,.42,'sine',.042],[1390,450,.3,'noise',.073,.042]),
 aegis_up:cue(.5,[196,588,.32,'sine',.06],[392,1176,.33,'triangle',.033,.037],[240,2200,.37,'noise',.073,0,.12]),
 aegis_down:cue(.3,[6280,1350,.27,'noise',.14],[1650,370,.25,'sine',.046],[2240,960,.24,'sine',.031,.046],[208,73,.28,'triangle',.05,.055]),
 guard_break:cue(.6,[175,36,.53,'sine',.11],[4900,290,.4,'noise',.16],[1340,740,.34,'triangle',.046,.033],[1480,1480,.44,'sine',.037,.12]),

 // Pickups, terminals and transactions.
 objective:cue(.15,[554,831,.17,'sine',.047],[1108,1108,.29,'triangle',.033,.064]),
 key_pickup:cue(.12,[1260,1820,.11,'sine',.034],[2520,2520,.16,'sine',.017,.043],[750,1500,.08,'noise',.046]),
 latch:cue(.12,[1650,250,.09,'noise',.084],[237,132,.14,'triangle',.043],[830,830,.12,'sine',.027,.065]),
 release:cue(.12,[715,530,.115,'sine',.038],[340,166,.15,'triangle',.04,.056],[1390,440,.1,'noise',.062,.06]),
 reroll:cue(.14,[510,2400,.19,'noise',.068],[440,760,.075,'triangle',.031],[640,1080,.075,'triangle',.029,.064],[930,1420,.09,'triangle',.025,.127]),
 purchase:cue(.14,[1320,1320,.16,'triangle',.036],[1980,1980,.21,'sine',.036,.052],[2790,1180,.095,'noise',.038]),
 forge:cue(.24,[320,81,.21,'triangle',.067],[3200,880,.17,'noise',.109],[914,914,.46,'sine',.041,.054],[2210,2210,.41,'sine',.022,.062]),
 repair:cue(.3,[230,1160,.42,'noise',.075,0,.08],[320,640,.23,'sine',.046],[480,960,.28,'sine',.036,.113]),
 supply_scan:cue(.45,[106,340,.48,'triangle',.032,0,.18],[680,5100,.58,'noise',.063,0,.27]),
 supply_rare:cue(.18,[570,1140,.19,'sine',.046],[1710,1710,.34,'sine',.029,.054]),
 supply_unique:cue(.18,[310,620,.24,'triangle',.05],[930,930,.34,'sine',.046,.06],[1860,1860,.45,'sine',.027,.122]),
 supply_legendary:cue(.3,[160,48,.6,'sine',.095],[4400,370,.57,'noise',.107],[740,740,.58,'triangle',.048,.056,.01,-.25],[1110,1110,.64,'sine',.044,.113,.01,.25],[2220,2220,.74,'sine',.025,.176])
};
