// Self-contained radio calls. Either voice can start, and neither needs a
// particular sector, loadout, story unlock or order of play.
const me=(text,expression='dry')=>({speaker:'CLEANER',text,expression});
const ai=(text,expression='calm')=>({speaker:'I.D.G.A.F.',text,expression});

export const exchanges={
 low:[
  [ai('Hull critical. Please stop getting hit.','alarmed'),me('Oh, that’s what I was doing wrong.')],
  [me('How bad is it?','worried'),ai('The smoke alarm has given up.','dry')],
  [ai('We’re down to our last layer.','worried'),me('That’s my shirt.','alarmed')],
  [me('Can we turn off the red lights?','worried'),ai('That’s daylight through the hull.','alarmed')],
  [ai('I can see your shoes from outside.','alarmed'),me('Okay. Taking evasive action.','worried')],
  [me('Tell me we’ve got a spare hull.','worried'),ai('It’s the one we’re in.','dry')],
  [ai('Please stay with me.','worried'),me('Still here. Keep talking.','warm')],
  [ai('The seat is now load-bearing.','alarmed'),me('Nobody sneeze.','worried')]
 ],
 recovery:[
  [ai('Hull’s holding again.','warm'),me('I think I can unclench my jaw now.')],
  [me('Hey. We made it.','warm'),ai('Deleting a very nice eulogy.','dry')],
  [ai('We’re back above half.','warm'),me('I’ll take half.','warm')],
  [me('You went quiet there.','worried'),ai('I was counting your breaths.','warm')]
 ],
 // A boss can die just as the 2.45 second collapse begins.
 boss:[
  [me('Boss down.','warm'),ai('One job opening.','dry')],
  [ai('No pulse.'),me('Double-check.','worried')],
  [me('Did we win?','worried'),ai('It’s in pieces.','dry')],
  [ai('It’s dead.','warm'),me('Did you get that?','warm')],
  [me('Is it over?','worried'),ai('For it, yes.','dry')],
  [ai('It stopped.','worried'),me('Why’s it smiling?','alarmed')],
  [me('That was huge.','alarmed'),ai('It was a baby.','worried')],
  [ai('Target down.','warm'),me('Nice work.','warm')]
 ],
 perk:[
  [me('Is this one covered by warranty?'),ai('You voided it at launch.','dry')],
  [ai('Upgrade installed.','warm'),me('Did you keep the old screws?','worried')],
  [me('Ooh, new perk.','warm'),ai('A rare example of an employee benefit.','dry')],
  [ai('I’ve updated your résumé.','warm'),me('Put “works well under fire”.')],
  [me('Any side effects?','worried'),ai('I’m scrolling.','worried')],
  [ai('It fits.','warm'),me('Then why are you still drilling?','alarmed')],
  [me('Wait. Was that free?','warm'),ai('Don’t open your banking app.','dry')],
  [ai('That was my pick too.','warm'),me('You say that every time.','warm')]
 ],
 first:[
  [me('Did you get that?','warm'),ai('Yes. I’ll trim the bit where you flinched.','dry')],
  [ai('First kill confirmed.'),me('Can we call it a cleanup?','worried')],
  [me('One down. How many left?'),ai('I’ll zoom out.','worried')],
  [ai('That counts as one.','calm'),me('But it had two faces!','alarmed')]
 ],
 streak:[
  [ai('Running out of room on the kill log.','warm'),me('Make the font smaller.')],
  [me('I could get used to this.','warm'),ai('I’ve muted that on the company feed.','dry')],
  [ai('You just cleared a week’s quota.','warm'),me('Don’t tell them how long it took.','worried')],
  [me('Why’d they all turn at once?','worried'),ai('They all felt the first one die.','worried')],
  [ai('That was clean.','warm'),me('Almost like it’s my job.','warm')]
 ],
 evolution:[
  [ai('The Core just grew again.','warm'),me('So why is the cockpit smaller?','worried')],
  [me('That felt different.','alarmed'),ai('It’s learning how you move.','warm')],
  [ai('New form online.','warm'),me('Did you save a picture of the old one?','warm')],
  [me('Is that a second heartbeat?','worried'),ai('The Core’s. I checked twice.','warm')]
 ],
 ready:[
  [ai('Ultimate ready.'),me('I was saving it for a special occasion.')],
  [me('Full charge. You might wanna blink.','warm'),ai('I’ve backed up my eyes.','dry')],
  [ai('Full charge. Pick a direction.','warm'),me('The expensive one.')]
 ]
};

export const perkExchanges={
 'GLASS CANNON':[
  [ai('You traded hull for damage.','worried'),me('It’s a confidence thing.')],
  [me('Glass Cannon. What could go wrong?','warm'),ai('Would you like that alphabetically?','dry')],
  [ai('Less hull. Bigger hits.','worried'),me('We just have to hit first.','warm')]
 ],
 'MISSILE SALVO':[
  [me('Do the missiles know where to go?'),ai('They’ve got your search history.','dry')],
  [ai('Homing missiles online.','warm'),me('Define “home”.','worried')],
  [me('Where’d you fit the missiles?','warm'),ai('How attached were you to the shower?','dry')]
 ],
 'RICOCHET CIRCUIT':[
  [me('Our shots bounce now?','warm'),ai('Finally, a use for your aim.','dry')],
  [ai('Ricochet installed.'),me('Nine years of pool on my lunch break.','warm')],
  [me('Think I can call a bank shot?','warm'),ai('You have to call it before you fire.','dry')]
 ],
 'REACTIVE PLATING':[
  [ai('Extra plating fitted.','warm'),me('Can I have my baking tray back?')],
  [me('Love the new armour.','warm'),ai('It used to be the fridge door.','dry')],
  [ai('Thicker hull. Same pilot.','dry'),me('One problem at a time.','warm')]
 ]
};

// Before Verdant, the facilitator still treats injuries as paperwork.
export const procedureCalls={
 low:[
  [ai('Please follow the company’s procedure!','warm'),me('I’m using it to plug the hole.')],
  [me('Can I get a medic?','worried'),ai('Absolutely! Select a date.','warm')],
  [ai('Your pulse exceeds company limits.','warm'),me('Put me down for overtime.')]
 ],
 recovery:[
  [ai('Your sick leave request has expired.','warm'),me('I was looking forward to that.')],
  [me('Am I going to live?'),ai('You’re cleared to work!','warm')]
 ],
 first:[
  [ai('One item removed.','warm'),me('It had a tongue.','alarmed')],
  [me('Does this count as heavy lifting?'),ai('Only if you kept the receipt.')]
 ],
 streak:[
  [ai('You’re ahead of schedule!','warm'),me('Keep that to yourself.')],
  [me('How many bags is that?'),ai('You’ve exceeded your allowance.')]
 ],
 evolution:[
  [ai('Your TEEA has changed shape.','warm'),me('Is it supposed to?','worried')],
  [me('What’s it growing now?'),ai('That field is blank.')]
 ],
 boss:[
  [ai('Job complete!','warm'),me('Can I go?')],
  [me('Did that count?'),ai('One unit.','warm')]
 ],
 ready:[
  [ai('Full charge!','warm'),me('Stand well back.')],
  [me('Who pays for this?'),ai('Check your payslip.')]
 ]
};
