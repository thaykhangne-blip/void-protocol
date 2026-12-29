import test from 'node:test';
import assert from 'node:assert/strict';
import {paintAetherStrip,aetherTilt,aetherRadius} from '../src/systems/aetherArt.js';

const frames=32,size=128;
function render(evolved){
 let sheet;
 paintAetherStrip({
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData:img=>sheet=img
 },frames,evolved);
 return (frame,x,y)=>{
  const i=(y*sheet.width+x+size*frame)*4;
  return sheet.data.subarray(i,i+4);
 };
}

const strips=[render(false),render(true)];
test('Aether has a black shadow, a descending pale-yellow disk and moving strands at both tiers',()=>{
 assert.ok(aetherTilt>.25&&aetherTilt<.36);
 for(const pixel of strips){
  const phases=new Set();
  for(let f=0;f<frames;f++){
   const dark=pixel(f,64,54);
   assert.equal(dark[3],255);
   assert.ok(dark[0]<20);
   assert.equal(pixel(f,0,0)[3],0);
   const [r,g,b]=pixel(f,64,68);
   assert.ok(r>190&&g>r*.9&&b<g*.7);
   assert.ok(pixel(f,19,50)[0]>pixel(f,19,78)[0]+100);
   assert.ok(pixel(f,109,78)[0]>pixel(f,109,50)[0]+80);
   // Sample the near edge as it sweeps from upper left to lower right.
   const band=[26,45,61,73,83,101].map(x=>{
    const y=Math.round(68.5+Math.tan(aetherTilt)*(x-64));
    return pixel(f,x,y).join();
   });
   phases.add(band.join());
  }
  assert.equal(phases.size,frames);
 }
 // The evolved shadow reaches two pixels farther than the base shadow.
 assert.ok(strips[0](0,64,45)[0]>60);
 assert.ok(strips[1](0,64,45)[0]<10);
});

test('the shadow, rim and outer silhouette stay fixed as the disk turns',()=>{
 for(const [tier,pixel] of strips.entries()){
  const rimY=64-aetherRadius-tier*2;
  const rim=pixel(0,64,rimY)[1];
  let changed=0;
  const brightness=[];
  for(let f=0;f<frames;f++){
   let total=0;
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const rgba=pixel(f,x,y);
    if(rgba[3]!==pixel(0,x,y)[3])changed++;
    total+=rgba[1]*rgba[3];
   }
   brightness.push(total);
   assert.deepEqual(pixel(f,64,54),pixel(0,64,54));
   assert.ok(Math.abs(pixel(f,64,rimY)[1]-rim)<3);
  }
  assert.equal(changed,0,'no expanding or fading halo');
  assert.ok(Math.max(...brightness)<Math.min(...brightness)*1.03,'no whole-disk pulse');
 }
});

test('the upper image bends higher and both ends of the shadow catch the light',()=>{
 for(const pixel of strips){
  for(let f=0;f<frames;f++){
   let top=size,bottom=0;
   for(let y=0;y<size;y++){
    if(pixel(f,64,y)[3]>48){
     top=Math.min(top,y);
     bottom=y;
    }
   }
   assert.ok(63-top>bottom-64);
   assert.equal(pixel(f,64,14)[3],0);
   assert.ok(pixel(f,45,54)[1]>235);
   assert.ok(pixel(f,84,71)[1]>235);
   assert.ok(pixel(f,19,50)[1]>pixel(f,109,78)[1]*1.5,'brighter approaching side');
  }
 }
});
