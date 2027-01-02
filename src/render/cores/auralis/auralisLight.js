import {shine} from '../../effects/elementFx.js?v=10';

// Auralis's white gold has a warm reflection, a near-white face and a
// rose-tinted shadow. Keep these values local to the Lumine effects.
export const pearl='#fffefd',gold='#fff3dc',rim='#fff0d4',shade='#ae7588';
export const pink='#ffd4e3',rose='#d57ea3',silk='#fff3f9';

export const mauve='#b58098',amber='#ffd17c';

// A tiny version of the pilot's two suspended drops. No gradients or
// blur filters are allocated on the live cast and impact paths.
export function hourglass(g,x,y,size){
 for(const sign of [-1,1]){
  const h=sign*size;
  g.beginPath();g.moveTo(x,y);
  g.bezierCurveTo(x-.21*size,y-.63*h,x-1.4*size,y-1.6*h,x,y-2*h);
  g.bezierCurveTo(x+1.4*size,y-1.6*h,x+.21*size,y-.63*h,x,y);
  g.fillStyle=sign===1?rose:amber;g.fill();
  g.lineWidth=.10*size;g.strokeStyle=gold;g.stroke();
  g.beginPath();g.moveTo(x,y-.22*h);
  g.lineTo(x-.35*size,y-1.24*h);g.lineTo(x,y-1.78*h);g.lineTo(x+.26*size,y-1.10*h);
  g.fillStyle=sign===1?silk:gold;g.fill();
 }
 shine(g,x,y,size*.7,pearl);
}

// Standard shots and signature feathers have the same leading-edge anchor.
export function featherGlow(g,visuals,size){
 visuals.glow(g,'remielle',-size*.14,0,size*1.72,size,.69);
}

// A fine warm penumbra around a single-pixel gold line. Avoid shadow
// filters here, especially on the moving tips.
export function gild(g,width=1){
 g.lineWidth=width*4;g.strokeStyle=rim+'5c';g.stroke();
 g.lineWidth=width;g.strokeStyle=gold;g.stroke();
}

// A four-point star with an ivory center and a longer vertical ray.
export function star(g,x,y,r){
 if(r<1)return;
 g.save();g.translate(x,y);
 g.beginPath();g.moveTo(0,-r*1.45);
 for(let i=0;i<2;i++){
  const k=i?-1:1;
  g.quadraticCurveTo(k*r*.12,-k*r*.13,k*r,0);
  g.quadraticCurveTo(k*r*.12,k*r*.13,0,k*r*1.45);
 }
 g.fillStyle=gold;g.fill();
 g.lineWidth=2.6;g.strokeStyle=rim+'65';g.stroke();
 shine(g,0,0,r*.54,pearl);
 g.restore();
}
