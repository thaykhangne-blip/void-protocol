// Bake the selector, portrait and small arena body from the same moving parts.
function face(g,color,x,y,...points){
 g.fillStyle=color;
 g.beginPath();
 g.moveTo(x,y);
 for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 g.fill();
}

function glint(g,x,y,r){
 face(g,'#fffce8',x-r,y, x-1,y-1, x,y-r*1.5, x+1,y-1, x+r,y, x+1,y+1, x,y+r*1.5, x-1,y+1);
}

function scythe(g,t,evolved){
 // A dark spine, blood channel and narrow cutting edge meet at both tips.
 g.save();
 g.translate(0,8);
 g.rotate(.075*Math.sin(t));
 const edge=g.createLinearGradient(0,-50,14,44);
 edge.addColorStop(0,'#ff7395');
 edge.addColorStop(.34,'#fff6e5');
 edge.addColorStop(.57,'#ff3349');
 edge.addColorStop(.77,'#a80936');
 edge.addColorStop(1,'#ffcba9');
 g.beginPath();
 g.moveTo(45,-56);
 g.quadraticCurveTo(37,-33,55,-14);
 g.lineTo(47,-17);
 g.lineTo(58,-2);
 g.quadraticCurveTo(53,32,4,47);
 g.quadraticCurveTo(47,15,31,-23);
 g.fillStyle='#190b22';g.fill();
 g.beginPath();
 g.moveTo(45,-56);
 g.quadraticCurveTo(40,-29,55,-1);
 g.quadraticCurveTo(47,30,4,47);
 g.quadraticCurveTo(47,19,34,-21);
 g.fillStyle=edge;g.fill();
 g.beginPath();
 g.moveTo(43,-39);
 g.quadraticCurveTo(45,-13,52,-1);
 g.quadraticCurveTo(43,24,14,41);
 g.quadraticCurveTo(48,14,35,-21);
 g.fillStyle='#600c31';g.fill();
 face(g,'#ff174a',43,-40, 45,-12, 51,-1, 40,17, 44,1, 36,-21);
 face(g,'#ff8d99',44,-35, 50,-11, 58,-4, 46,-8);
 face(g,'#fff7ec',46,-21, 51,-11, 58,-4, 49,-10);
 face(g,'#240a21',28,16, 41,-9, 47,-3, 43,9, 20,30);
 face(g,evolved?'#ffce75':'#ff4860',29,18, 41,-7, 43,0);
 face(g,'#ffecdf',36,11, 42,-5, 46,-2);
 glint(g,47+4*Math.sin(t),-8+9*Math.sin(t),3+2*Math.cos(t));
 g.restore();
}

function drop(g,beat,evolved){
 g.save();
 g.scale(.95+.07*beat,.97+.05*beat);
 g.beginPath();
 g.moveTo(0,-41);
 g.bezierCurveTo(-4,-26,-27,-8,-27,6);
 g.bezierCurveTo(-27,41,27,41,27,6);
 g.bezierCurveTo(27,-8,4,-26,0,-41);
 g.lineWidth=9;g.strokeStyle='#1d081b';g.stroke();
 g.lineWidth=4;g.strokeStyle=evolved?'#ffdb91':'#ff506c';g.stroke();
 const ruby=g.createRadialGradient(-7,2,1,0,4,28);
 ruby.addColorStop(0,'#ffded3');
 ruby.addColorStop(.26,'#ff5356');
 ruby.addColorStop(.63,'#ed052e');
 ruby.addColorStop(1,'#74022b');
 g.fillStyle=ruby;g.fill();
 face(g,'#ffaea3',0,-41, -9,-10, -26,4, -20,-10);
 face(g,'#fffbdb',0,-39, -13,-10, -20,-7);
 face(g,'#ff2542',0,-40, 20,-11, 25,6, 10,-7);
 face(g,'#ff6f69',-26,6, -6,25, 11,26, -3,31, -18,25);
 face(g,'#900122',24,6, 16,23, -2,29, 10,19);
 face(g,'#ffcfbf',-23,14, -5,27, -16,23);
 const r=9+3*beat;
 face(g,'#fff7da',0,-r*1.55, 4,1, r,6, 3,9, 0,21, -3,10, -r,6, -4,2);
 glint(g,-13,-6,5+beat*2);
 g.restore();
}

export function drawCrimsonFrame(g,t,evolved){
 g.save();
 g.translate(64,64);
 const beat=(.5+.5*Math.cos(t))**5+.45*(.5+.5*Math.cos(t-1.7))**12;
 const halo=g.createRadialGradient(0,3,12,0,3,60);
 halo.addColorStop(0,'#ff0a2fcc');
 halo.addColorStop(.55,'#e8063b63');
 halo.addColorStop(1,'#e8063b00');
 g.fillStyle=halo;g.fillRect(-60,-57,120,120);
 const trim=evolved?'#ffce72':'#ff4769';
 for(const side of [-1,1]){
  g.save();
  g.scale(side,1);
  if(evolved){
   g.save();
   g.translate(-1,3);
   g.rotate(.075*Math.sin(t+.7));
   face(g,'#810926',16,26, 59,7, 47,36, 45,26, 17,50, 22,35, 0,58);
   face(g,trim,59,7, 47,36, 47,21, 17,50, 26,29, 22,44);
   face(g,'#fff6d8',58,9, 48,24, 33,32);
   g.restore();
  }
  scythe(g,t,evolved);
  // A forked crown floats free of the drop as the blades open.
  g.translate(0,-2*Math.sin(t));
  face(g,'#380b26',0,-20, 25,-49, 25,-36, 36,-45, 26,-12);
  face(g,trim,2,-24, 25,-49, 21,-28, 36,-45, 27,-19, 16,-12);
  face(g,'#fff4db',12,-32, 25,-49, 18,-29);
  face(g,'#8d0832',16,-20, 32,-37, 25,-17);
  face(g,'#250d22',0,24, 29,10, 18,34, 0,60);
  face(g,trim,0,33, 24,19, 13,36, 0,60);
  face(g,'#ffdebc',0,47, 11,35, 0,60);
  g.restore();
 }
 drop(g,beat,evolved);
 face(g,trim,0,-61, 7,-50, 0,-43, -7,-50);
 face(g,'#fff6de',0,-60, 0,-44, -5,-50);
 glint(g,0,42,2+beat*3);
 g.restore();
}
