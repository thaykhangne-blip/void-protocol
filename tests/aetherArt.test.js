import test from 'node:test';
import assert from 'node:assert/strict';
import {paintAetherStrip} from '../src/systems/aetherArt.js';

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
test('Aether keeps an opaque shadow, a sloping gold ribbon and animated filaments at both tiers',()=>{
 for(const pixel of strips){
  const phases=new Set();
  for(let frame=0;frame<frames;frame++){
   const dark=pixel(frame,64,54);
   assert.equal(dark[3],255);
   assert.ok(dark[0]<40);
   assert.equal(pixel(frame,0,0)[3],0);
   const ribbon=pixel(frame,64,66);
   assert.ok(ribbon[0]>200&&ribbon[1]>150&&ribbon[2]<ribbon[0]);
   assert.ok(pixel(frame,19,72)[0]>pixel(frame,19,55)[0]);
   assert.ok(pixel(frame,109,59)[0]>pixel(frame,109,73)[0]);
   phases.add([50,61,73,83].map(x=>pixel(frame,x,67).join()).join());
  }
  assert.equal(phases.size,frames);
 }
 // The evolved shadow reaches two pixels farther than the base shadow.
 assert.ok(strips[0](0,64,42)[0]>200);
 assert.ok(strips[1](0,64,42)[0]<40);
});

test('a ring travels outward once above and below the disk, then fades before the reset',()=>{
 for(const [tier,pixel] of strips.entries())for(const side of [-1,1]){
  const radius=tier?23:21;
  let previous=0;
  // The lower image is compressed. Sample successive bands outside the rim.
  for(const distance of (side<0?[5,9,13,16]:[4,7,9,12])){
   const curve=Array.from({length:frames},(_,frame)=>{
    let brightness=0;
    for(let x=61;x<=66;x++)for(let d=-1;d<=1;d++){
     const rgba=pixel(frame,x,64+side*(radius+distance+d));
     brightness+=rgba[1]*rgba[3]/255;
    }
    return brightness/18;
   });
   const peak=curve.indexOf(Math.max(...curve));
   const range=curve[peak]-curve[0];
   assert.ok(peak>previous&&range>50);
   assert.ok(Math.abs(curve.at(-1)-curve[0])<range*.1);
   // Each band lights only once. A contracting ring crosses it twice.
   const lit=curve.map(v=>v>curve[0]+range*.5);
   assert.equal(lit.filter((on,i)=>on&&!lit[i-1]).length,1);
   previous=peak;
  }
 }
});
