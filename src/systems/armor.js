// One point of DEF removes one percent of incoming damage. Wave pressure
// fills the space between each hull's starting DEF and the enemy cap.
const base={leech:2,mimic:5,collector:7,stalker:4,parasite:3,runner:1,chaser:2,shooter:3,hunter:4,artillery:5,rammer:6,warden:10,tank:12,miniboss:12,boss:12};
const cap=30;
export function enemyArmor(enemy,pressure=0){
 const start=enemy.isBoss||enemy.isMiniBoss?12:enemy.guardianMinion?8:(base[enemy.role]??2)+(enemy.isElite?3:0);
 return Math.round(start+(cap-start)*Math.min(1,Math.max(0,pressure)/cap));
}

export function singularityArmor(hole){
 return hole.isFinalBoss?14:hole.elite?7:5;
}

export function ravenBrandStacks(target){
 return target?.ravenBrandTime>0?Math.min(3,target.ravenBrandStacks||0):0;
}

// Apply Brand after the cap, without modifying the target's saved armor.
export function enemyDefense(target){
 return Math.min(cap,Math.max(0,target.armor||0)+(target.wardTime>0?8:0))-3*ravenBrandStacks(target);
}

// Older runs already include Frost's 18 and Crimson's 30. Keep all earned
// armor, equipment and level bonuses, adding only the missing base once.
export function restoreCoreArmor(player,core){
 if(player.baseArmor!=null)return;
 const previous=core.id==='vengeance'?30:core.id==='frost'?18:0;
 player.baseArmor=core.armor??0;
 player.armor=Math.max(0,(player.armor||0)-previous)+player.baseArmor;
}
