// One WebP per destination. Pale Terminus has only dust and moon fragments.
export const orbitalScenes={
 '-1':{name:'training',light:'#5796b8'},
 0:{name:'ashen-reach',shards:true},
 1:{name:'cryo-archive',shards:true},
 2:{name:'verdant-ruin',shards:true},
 3:{name:'event-horizon',shards:true},
 4:{name:'pale-terminus',shards:true},
 survival:{name:'survival',light:'#ff7196'}
};
export function orbitalImage(scene){
 return new URL('../../../assets/pixel/orbits/'+scene.name+'.webp'+(scene.shards?'?v=4':''),import.meta.url).href;
}
export const atlas={width:484,height:708,skyHeight:292,stationWidth:240,stationHeight:224};
// A second crop keeps the starfield from stretching down a phone screen.
const landscapeSky=[0,0,atlas.width,atlas.skyHeight];
export const portraitSky=[308,292,176,416];
// The first tile is a satellite for planets and a rock for Pale Terminus.
export const shardTiles=[
 [0,292,208],[0,500,152],[152,500,120],[208,292,100],
 [208,392,96],[152,620,88],[240,620,68],[0,652,56]
];

// Two streams of debris flank the route. Sprite sizes are relative to the
// short axis, so even a portrait screen has open space around the pilot.
// Tile, x, y, diameter, parallax. The light comes from the upper right.
const debris=[
 [0,.084,.58,.61,1.04],[2,.235,.395,.204,.77],[4,.255,.51,.127,1.12],
 [6,.154,.32,.09,.65],[4,.032,.383,.08,.62],[2,.34,.30,.072,.51],
 [6,.303,.348,.052,.71],[0,.19,.694,.083,.82],[6,.232,.605,.047,1],
 [1,.957,.86,.46,1.42],[3,.852,.765,.178,.88],[5,.952,.623,.12,.79],
 [7,.787,.834,.095,1.2],[3,.902,.687,.055,.66],[5,.71,.925,.075,.86]
];
// Anchor a different moon and foreground cluster in each planet's sky.
const grainColors=['#f58a55','#97eaff','#78edb6','#d295ff','#e4bc85'];
const satellites=[[.095,.42,.46],[.14,.6,.32],[.118,.365,.37],[.105,.55,.4]];
function drawTides(g,sheet,w,h,unit,dx,dy,t,id){
 const size=unit*256;
 const paint=(tile,x,y,span,alpha)=>{
  const [sx,sy,n]=shardTiles[tile],s=Math.round(span*size);
  g.globalAlpha=alpha;
  g.drawImage(sheet,sx,sy,n,n,Math.round(x-s/2),Math.round(y-s/2),s,s);
 };
 // Crumbs shear off the larger pieces. Accelerate and fade them into
 // the dust band before they cross the disk. No per-frame particle state.
 for(let i=0;i<96;i++){
  const right=i%4===0;
  const age=(i*.618034+t*(.015+.003*(i%5)))%1;
  const u=age*(.52+.48*age),spread=1-u;
  const x=right ? .98-.21*u : .08+.64*u;
  const y=right ? .82-.49*u : .31+.24*spread**3-.086*Math.sin(u*Math.PI);
  const offset=id===4||right ? 0 : (satellites[id][1]-.58)*spread;
  const px=x*w+spread*size*.13*Math.sin(i*33.8)-dx*.54;
  const py=(y+offset)*h+spread*size*.115*Math.cos(i*23.6)-dy*.54;
  const alpha=Math.sin(age*Math.PI)*(.28+.14*Math.sin(i+t));
  if(i%3===0){
   const tile=(right?3:2)+2*((i/3)%3);
   paint(tile,px,py,.016+.054*spread,alpha);
  }else{
   g.globalAlpha=alpha;
   g.fillStyle=i%5?grainColors[id]:'#fffdfa';
   g.fillRect(Math.round(px),Math.round(py),1+i%3,1);
  }
 }
 for(let i=0;i<debris.length;i++){
  let [tile,x,y,span,z]=debris[i];
  if(id!==4){
   if(i===0){
    [x,y,span]=satellites[id];z=.55;
   }else{
    if(tile===0)tile=6;
    if(x<.5)y+=(satellites[id][1]-.58)*.57;
    x+=Math.sin(i*4+id)*.036;
    span*=.77;
   }
  }
  const sway=Math.sin(t*(.07+z*.06)+i*4)*unit*2;
  const offset=h>w&&x>.5 ? h*.066 : 0;
  paint(tile,x*w-dx*z+sway,y*h-offset-dy*z-sway*.54,span,.52+z*.18);
 }
}

export function createOrbitalScenery(invalidate=()=>{}){
 // Preload and draw share one request during the current visit only.
 const cache=new Map();
 function preload(id){
  const scene=orbitalScenes[id];
  if(!scene)return Promise.resolve();
  const existing=cache.get(id);
  if(existing&&!existing.failed)return existing.ready;
  const image=new Image();
  const entry={source:image,image:null,failed:false};
  cache.set(id,entry);
  image.decoding='async';
  image.src=orbitalImage(scene);
  entry.ready=image.decode().then(()=>{
   if(cache.get(id)!==entry)return;
   if(image.naturalWidth!==atlas.width||image.naturalHeight!==atlas.height){
    throw new Error('Unexpected atlas dimensions');
   }
   entry.image=image;
   invalidate();
  }).catch(error=>{
   if(cache.get(id)!==entry)return;
   // Leave the main backdrop and starfield visible. Only a new preload
   // retries a failed asset, never the animation loop.
   entry.failed=true;
   console.warn('Scenery unavailable for '+scene.name,error);
  });
  return entry.ready;
 }

 function draw(g,width,height,id,x,y,time,reduced){
  const entry=cache.get(id);
  if(!entry){preload(id);return false;}
  if(!entry.image)return false;
  const sheet=entry.image;
  const {width:sourceWidth,skyHeight,stationWidth,stationHeight}=atlas;
  const unit=Math.min(width,height)/256;
  const driftX=reduced?0:Math.sin(x*.002)*12+Math.sin(time*.08)*2;
  const driftY=reduced?0:Math.sin(y*.002)*12+Math.sin(time*.115)*2;
  const pad=18*unit;
  const span=Math.ceil(width+pad*2);
  g.save();
  g.imageSmoothingEnabled=false;
  // The distant nebula moves more slowly than the foreground.
  const shards=orbitalScenes[id].shards;
  const portrait=shards&&height>width;
  const sky=portrait?portraitSky:landscapeSky;
  g.drawImage(sheet,...sky,
   Math.round(-pad-driftX*unit*.22),Math.round(-pad-driftY*unit*.22),span,Math.ceil(height+pad*2));
  if(shards){
   drawTides(g,sheet,width,height,unit,driftX*unit,driftY*unit,reduced?0:time,id);
   g.restore();
   return true;
  }
  const ax=Math.round(width*.095-driftX*unit),ay=Math.round(height*.48-driftY*unit);
  g.globalAlpha=.75;
  g.drawImage(sheet,0,skyHeight,stationWidth,stationHeight,
   Math.round(ax-stationWidth*unit/2),Math.round(ay-stationHeight*unit/2),
   Math.round(stationWidth*unit),Math.round(stationHeight*unit));
  // Anchor the limb at 89% of the viewport. The extra dark surface below
  // the skyline covers tall phone screens without stretching the landmark.
  const cityTop=skyHeight+stationHeight;
  const top=Math.round(height*.89-(56+driftY)*unit);
  g.drawImage(sheet,0,cityTop,sourceWidth,atlas.height-cityTop,
   Math.round(-pad-driftX*unit),top,span,Math.max(height-top,Math.ceil((atlas.height-cityTop)*unit)));

  // The pilot's signal stays in sync with its moving station.
  const phase=reduced?4:time%6;
  const on=phase<.16||(phase>.35&&phase<.51)||(phase>.8&&phase<1.5);
  g.globalAlpha=on?.65:.21;
  g.fillStyle=orbitalScenes[id].light;
  g.fillRect(ax-2*unit,ay,5*unit,unit);
  g.fillRect(ax,ay-unit,unit,3*unit);
  g.restore();
  return true;
 }
 function release(){
  for(const entry of cache.values())entry.source.removeAttribute('src');
  cache.clear();
 }
 return {draw,preload,release};
}
