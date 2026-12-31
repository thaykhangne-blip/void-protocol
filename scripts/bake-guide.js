// Optional art build. Run with @napi-rs/canvas and sharp installed.
// Each portrait has its own small loop so the browser only decodes the
// visible form. Combat and this offline pass use the same evolution painter.
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {coreSlots} from '../src/render/coreMedia.js';
import {buildCore} from '../src/render/pixelSprites.js';
import {paintEvolution} from '../src/render/evolutionArt.js';

const require=createRequire(import.meta.url);
const {createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp');
globalThis.document={createElement:()=>Object.assign(createCanvas(1,1),{setAttribute(){},style:{}})};
const dir=new URL('../assets/codex/portraits/',import.meta.url);
await mkdir(dir,{recursive:true});
const side=128,ids=[...coreSlots,'corvus'];
for(const [index,id] of ids.entries()){
 if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
 const previews=new Map();
 const base=buildCore(null,index,false,previews);
 const evolved=id==='nova'?base:buildCore(null,index,true,previews);
 const media={art:new Map([[id,base]]),evolved:new Map([[id,evolved]])};
 const poses=id==='corvus'?32:16,duration=id==='elemental'?1:4/3;
 const tile=createCanvas(side,side),g=tile.getContext('2d');
 const stills=createCanvas(side*5,side);
 for(let tier=0;tier<=4;tier++){
  const frames=[];
  for(let i=0;i<poses;i++){
   paintEvolution(tile,media,id,tier,i*duration/poses,false);
   frames.push(Buffer.from(g.getImageData(0,0,side,side).data));
   if(i===0)stills.getContext('2d').drawImage(tile,tier*side,0);
  }
  const raw={width:side,height:side*poses,pageHeight:side,channels:4};
  const path=new URL(id+'-'+tier+'.webp',dir);
  await sharp(Buffer.concat(frames),{raw}).webp({quality:88,alphaQuality:90,
   loop:0,delay:Math.round(duration*1000/poses),effort:4}).toFile(path.pathname);
 }
 if(id==='corvus')await sharp(stills.toBuffer('image/png')).resize(760,152).webp({quality:97}).toFile(new URL('../corvus-forms.webp',dir).pathname);
 console.log('Baked',id);
}
