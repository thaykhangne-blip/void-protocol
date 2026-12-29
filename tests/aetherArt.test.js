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
test('Aether has a black shadow, a left-tilted pale-yellow disk and moving strands at both tiers',()=>{
 assert.ok(aetherTilt<-.25&&aetherTilt>-.36);
 for(const pixel of strips){
  const phases=new Set();
  for(let f=0;f<frames;f++){
   const dark=pixel(f,64,54);
   assert.equal(dark[3],255);
   assert.ok(dark[0]<20);
   assert.equal(pixel(f,0,0)[3],0);
   const [r,g,b]=pixel(f,64,67);
   assert.ok(r>190&&g>r*.9&&b<g*.7);
   assert.ok(pixel(f,19,78)[0]>pixel(f,19,50)[0]+100);
   assert.ok(pixel(f,109,50)[0]>pixel(f,109,78)[0]+80);
   // Sample the near edge as it sweeps from lower left to upper right.
   const band=[26,45,61,73,83,101].map(x=>{
    const y=Math.round(66.5+Math.tan(aetherTilt)*(x-64));
    return pixel(f,x,y).join();
   });
   phases.add(band.join());
  }
  assert.equal(phases.size,frames);
 }
 // The evolved shadow reaches two pixels farther than the base shadow.
 assert.ok(strips[0](0,64,42)[0]>200);
 assert.ok(strips[1](0,64,42)[0]<10);
});

test('the shadow, rim and outer silhouette stay fixed as the disk turns',()=>{
 for(const [tier,pixel] of strips.entries()){
  const rimY=64-aetherRadius-tier*2-5;
  const rim=pixel(0,64,rimY)[1];
  assert.ok(rim>230);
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
   assert.ok(Math.abs(pixel(f,64,rimY)[1]-rim)<8);
  }
  assert.equal(changed,0,'no expanding or fading halo');
  assert.ok(Math.max(...brightness)<Math.min(...brightness)*1.03,'no whole-disk pulse');
 }
});

// Compare the bright edges and integrated light in an eight-pixel
// section through the poles, away from the slanted foreground disk.
function arc(pixel,frame,lower){
 let inner=size,outer=0,light=0;
 for(let d=12;d<38;d++){
  const y=lower?64+d:63-d;
  let row=0;
  for(let x=60;x<68;x++){
   const [,green,,alpha]=pixel(frame,x,y);
   row+=green*alpha/255;
  }
  if(row>8*90){
   inner=Math.min(inner,d);
   outer=d;
  }
  light+=row;
 }
 return {inner,outer,light};
}

test('both arcs hold the same radius and similar brightness throughout the loop',()=>{
 for(const pixel of strips){
  for(let f=0;f<frames;f++){
   const top=arc(pixel,f,false),bottom=arc(pixel,f,true);
   assert.ok(top.outer-top.inner>=5);
   assert.ok(Math.abs(top.inner-bottom.inner)<=1);
   assert.ok(Math.abs(top.outer-bottom.outer)<=1);
   assert.ok(bottom.light>top.light*.85&&bottom.light<=top.light*1.05);
   assert.equal(pixel(f,64,14)[3],0);
  }
 }
});

test('both hot folds stop at the circular shadow, including beside the foreground band',()=>{
 const c=Math.cos(aetherTilt),s=Math.sin(aetherTilt);
 for(const [tier,pixel] of strips.entries()){
  const radius=tier?23:21;
  for(let f=0;f<frames;f++){
   // Check every pixel around the circumference. Only the foreground
   // band and the one-pixel antialiased edge can interrupt the boundary.
   for(let y=38;y<90;y++)for(let x=38;x<90;x++){
    const dx=x+.5-64,dy=y+.5-64;
    const height=dy*c-dx*s;
    if(height>0&&height<7)continue;
    const distance=Math.hypot(dx,dy)-radius;
    if(distance<=-.5){
     const [r,g,b,a]=pixel(f,x,y);
     assert.ok(r<5&&g<5&&b<5&&a===255,'clear black interior');
    }else if(distance>=.5&&distance<1.5){
     assert.ok(pixel(f,x,y)[1]>175,'continuous bright inner edge');
    }
   }
   const sample=(x,y)=>pixel(f,Math.floor(64+x*c-y*s),Math.floor(64+x*s+y*c));
   assert.ok(sample(-24,-3)[1]>235);
   assert.ok(sample(24,0)[1]>235);
   let left=0,right=0;
   for(let x=37;x<=48;x++)for(let y=-4;y<=4;y++){
    const a=sample(-x,y),b=sample(x,y);
    left+=a[1]*a[3];
    right+=b[1]*b[3];
   }
   assert.ok(left>right*1.4,'brighter approaching side');
  }
 }
});
