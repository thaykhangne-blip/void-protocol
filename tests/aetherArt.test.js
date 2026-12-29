import test from 'node:test';
import assert from 'node:assert/strict';
import {paintAetherStrip} from '../src/systems/aetherArt.js';

test('Aether keeps an opaque shadow, a sloping gold ribbon and animated filaments at both tiers',()=>{
 const strips=[];
 for(const evolved of [false,true]){
  let sheet;
  paintAetherStrip({
   createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
   putImageData:img=>sheet=img
  },16,evolved);
  strips.push(sheet.data);
  function pixel(frame,x,y){
   const i=(y*sheet.width+x+128*frame)*4;
   return sheet.data.subarray(i,i+4);
  }
  const phases=new Set();
  for(let frame=0;frame<16;frame++){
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
  assert.equal(phases.size,16);
 }
 assert.notDeepEqual(strips[0].subarray(36*8192,43*8192),strips[1].subarray(36*8192,43*8192));
});
