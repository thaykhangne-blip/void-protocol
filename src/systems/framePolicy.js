// The backing store is independent of world units and the user's menu zoom.
export function canvasSize(width, height, pixelRatio = 1) {
 // A native 4K buffer alone costs over 31 MiB before compositing. The
 // pixel budget applies to the final surface even on large 1x displays.
 const scale = Math.min(Math.max(1, pixelRatio), 2, Math.sqrt(4_194_304 / (width * height)));
 return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
}

// Keep desktop density familiar. Leave space for the 15 x 9 maze on
// narrow devices and prevent 4K screens from quadrupling traversal time.
export function arenaSize(width,height){
 const scale=Math.min(width/540,height/420,Math.max(1,Math.sqrt(width*height/(1600*900))));
 return {width:Math.round(width/scale),height:Math.round(height/scale)};
}

export function uiZoom(width,height,preference){
 const base=Math.max(1,Math.min(1.8,Math.sqrt(width*height/(1920*1080))));
 // The HUD needs two 148px clusters and gutters even at maximum zoom.
 return Math.min(base*preference,width/320,height/320);
}

export function mazeCellSize(width,height,cols,rows){
 return Math.max(28,Math.min(44,Math.floor(Math.min((width-48)/cols,(height-110)/rows))));
}

// Reposition live coordinates once, preserving velocities, ranges and timers.
// Entity references may be shared (e.g. maze keys and the objective list).
export function reflowArena(oldWidth,oldHeight,width,height,groups,maze,player){
 if(!oldWidth||!oldHeight||(oldWidth===width&&oldHeight===height))return;
 const sx=width/oldWidth,sy=height/oldHeight,seen=new Set();
 function move(item){
  if(!item||seen.has(item))return;
  seen.add(item);
  for(const key of ['x','x1','x2','tx','startX','targetX','originX','destinationX','aimX','chargeX']){
   if(Number.isFinite(item[key]))item[key]*=sx;
  }
  for(const key of ['y','y1','y2','ty','startY','targetY','originY','destinationY','aimY','chargeY']){
   if(Number.isFinite(item[key]))item[key]*=sy;
  }
  if(item.pts)for(const point of item.pts)move(point);
 }
 if(maze){
  // Keep square passages wide enough for the biggest core. Move a pilot
  // already inside the maze with its grid so walls never close around it.
  const {ox,oy,cols,rows,cell}=maze;
  const size=mazeCellSize(width,height,cols,rows);
  maze.ox=Math.round((width-cols*size)/2);
  maze.oy=Math.round((height-rows*size)/2);
  maze.cell=size;
  function moveCell(item){
   if(!item||seen.has(item))return;
   seen.add(item);
   item.x=maze.ox+(item.x-ox)*size/cell;
   item.y=maze.oy+(item.y-oy)*size/cell;
  }
  moveCell(maze.start);
  for(const wall of maze.walls){moveCell(wall);wall.w=wall.h=size;}
  for(const key of maze.keys)moveCell(key);
  if(player&&!player.roomEntry){
   moveCell(player);
   // Avoid rounding into adjacent walls when cells shrink.
   for(const axis of ['x','y']){
    const origin=axis==='x'?maze.ox:maze.oy;
    const pos=player[axis]-origin;
    const edge=Math.round(pos/size)*size;
    const clearance=player.r+1.01;
    if(Math.abs(pos-edge)>=clearance)continue;
    const other=axis==='x'?'y':'x';
    const otherOrigin=axis==='x'?maze.oy:maze.ox;
    const gap=player[other]-otherOrigin;
    const wall=maze.walls.find(w=>Math.abs(w[axis]-origin+size/2-edge)<size&&
     gap>=w[other]-otherOrigin-clearance&&gap<=w[other]-otherOrigin+size+clearance);
    if(wall)player[axis]=origin+edge+Math.sign(pos-edge)*clearance;
   }
  }
 }
 for(const group of groups)if(group)for(const item of group)move(item);
}

const activeStates = new Set([
 'playing', 'portal', 'station', 'portalDepart', 'portalTransition', 'roomTransition', 'collapse', 'levelupIntro'
]);

export function isCodexState(state) {
 return state === 'codex' || state === 'voidweapon-codex' || state === 'companion-codex' || state === 'storyarchive';
}

export function shouldSimulate(state, roomTransition, cinematic) {
 if (state === 'paused' || state === 'settings' || state === 'worldloading' || isCodexState(state)) return false;
 // The destination can open a menu before a room's fade-in finishes.
 return activeStates.has(state) || !!roomTransition || !!cinematic;
}

// A state change, resized canvas or new destination always gets an immediate paint.
export function shouldPaint(state, elapsed, changed, active, reducedMotion) {
 if (active || changed) return true;
 if (reducedMotion) return false;
 if (state === 'worldselect' || state === 'worldloading' || state === 'cutscene') return elapsed >= 1000 / 20 - .5;
 if (state === 'start') return elapsed >= 1000 / 30 - .5;
 return false;
}
