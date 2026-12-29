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
 for(const [tier,pixel] of strips.entries()){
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
   // Follow the narrow, tilted front of the disk across the shadow.
   const y=tier?67:66.5;
   phases.add([26,45,61,73,83,101].map(x=>pixel(frame,x,Math.round(y-.136*(x-64))).join()).join());
  }
  assert.equal(phases.size,frames);
 }
 // The evolved shadow reaches two pixels farther than the base shadow.
 assert.ok(strips[0](0,64,42)[0]>200);
 assert.ok(strips[1](0,64,42)[0]<40);
});

test('the shadow, rim and outer silhouette stay fixed as the disk turns',()=>{
 for(const [tier,pixel] of strips.entries()){
  const rimY=tier?40:42;
  const rim=pixel(0,64,rimY)[1];
  let changed=0;
  for(let f=1;f<frames;f++){
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    if(pixel(f,x,y)[3]!==pixel(0,x,y)[3])changed++;
   }
   assert.deepEqual(pixel(f,64,54),pixel(0,64,54));
   assert.ok(Math.abs(pixel(f,64,rimY)[1]-rim)<3);
  }
  assert.equal(changed,0,'no expanding or fading halo');
 }
});

test('the upper image bends higher and the approaching side stays brighter',()=>{
 for(const pixel of strips){
  for(let f=0;f<frames;f++){
   let left=0,right=0,top=size,bottom=0;
   for(let y=0;y<size;y++){
    const a=pixel(f,31,y),b=pixel(f,96,y);
    left+=a[1]*a[3];
    right+=b[1]*b[3];
    if(pixel(f,64,y)[3]>48){
     top=Math.min(top,y);
     bottom=y;
    }
   }
   assert.ok(63-top>bottom-64);
   assert.ok(left>1.5*right);
   assert.equal(pixel(f,64,14)[3],0);
  }
 }
});
