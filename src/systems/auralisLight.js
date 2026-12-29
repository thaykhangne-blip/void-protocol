import {shine} from './elementFx.js';

// Auralis's white gold has a warm reflection, a near-white face and a
// rose-tinted shadow. Keep these values local to the Lumine effects.
export const pearl='#fffefd',gold='#fff3dc',rim='#efd5bd',shade='#ae7588';
export const pink='#ff7cbd',rose='#ff58af',silk='#ffd5ea';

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
