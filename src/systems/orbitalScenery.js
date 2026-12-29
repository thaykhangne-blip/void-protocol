// One WebP per destination. The transparent station and horizon have
// separate bounds so narrow screens never squeeze the station or its light.
export const orbitalScenes={
 '-1':{name:'training',light:'#5796b8'},
 0:{name:'ashen-reach',light:'#e88750'},
 1:{name:'cryo-archive',light:'#79d8f4'},
 2:{name:'verdant-ruin',light:'#91e4a1'},
 3:{name:'event-horizon',light:'#da94ff'},
 4:{name:'pale-terminus',light:'#f2de87'},
 survival:{name:'survival',light:'#ff7196'}
};
export const atlas={width:484,height:708,skyHeight:292,stationWidth:240,stationHeight:224};

export function createOrbitalScenery(invalidate=()=>{}){
 // Seven possible entries. Share in-flight requests across deployment, replay
 // and rendering. A late response only populates its own destination.
 const cache=new Map();
 function preload(id){
  const scene=orbitalScenes[id];
  if(!scene)return Promise.resolve();
  const existing=cache.get(id);
  if(existing&&!existing.failed)return existing.ready;
  const entry={image:null,failed:false};
  cache.set(id,entry);
  const image=new Image();
  image.decoding='async';
  image.src=new URL('../../assets/pixel/orbits/'+scene.name+'.webp',import.meta.url).href;
  entry.ready=image.decode().then(()=>{
   if(image.naturalWidth!==atlas.width||image.naturalHeight!==atlas.height){
    throw new Error('Unexpected atlas dimensions');
   }
   entry.image=image;
   invalidate();
  }).catch(error=>{
   // Leave the existing planet and starfield visible. Only a new preload
   // retries a failed asset, never the animation loop.
   entry.failed=true;
   console.warn('Scenery unavailable for '+scene.name,error);
  });
  return entry.ready;
 }

 function draw(g,width,height,id,x,y,time,reduced){
  const entry=cache.get(id);
  if(!entry){preload(id);return;}
  if(!entry.image)return;
  const sheet=entry.image;
  const {width:sourceWidth,skyHeight,stationWidth,stationHeight}=atlas;
  const cityTop=skyHeight+stationHeight;
  const unit=Math.min(width,height)/256;
  const driftX=reduced?0:Math.sin(x*.002)*12+Math.sin(time*.08)*2;
  const driftY=reduced?0:Math.sin(y*.002)*12+Math.sin(time*.115)*2;
  const pad=18*unit;
  const span=Math.ceil(width+pad*2);
  g.save();
  g.imageSmoothingEnabled=false;
  // The distant nebula moves at 22% of the station's speed.
  g.drawImage(sheet,0,0,sourceWidth,skyHeight,
   Math.round(-pad-driftX*unit*.22),Math.round(-pad-driftY*unit*.22),span,Math.ceil(height+pad*2));
  const ax=Math.round(width*.095-driftX*unit),ay=Math.round(height*.48-driftY*unit);
  g.globalAlpha=.75;
  g.drawImage(sheet,0,skyHeight,stationWidth,stationHeight,
   Math.round(ax-stationWidth*unit/2),Math.round(ay-stationHeight*unit/2),
   Math.round(stationWidth*unit),Math.round(stationHeight*unit));
  // Anchor the limb at 89% of the viewport. The extra dark surface below
  // the skyline covers tall phone screens without stretching the landmark.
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
 }
 return {draw,preload};
}
