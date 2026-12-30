const {sin,cos,PI}=Math;

// The flame itself is baked into the pilot's sprite. Only tiny coals
// lifting from the sides move independently of the pilot's banking.
export function drawEmberCrest(g,tier,t){
 for(let i=0;i<2+tier*2;i++){
  const u=(i*.382+t*(.65+i%3*.09))%1;
  const side=i%2?1:-1;
  const x=side*(31+9*sin(PI*u)+3*cos(i+u*8));
  const y=21-66*u+4*sin(i);
  const size=sin(PI*u)*(1.3+i%3*.45);
  g.fillStyle=i%3?'#ff8621':'#ffec91';
  g.beginPath();
  g.arc(x,y,size,0,2*PI);
  g.fill();
 }
}
