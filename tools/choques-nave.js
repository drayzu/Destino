// The ship pass (vela, 250–268.3): where the camera goes through the ship's parts, every 0.02 beats, in the
// ship's frame. Use: PUERTO=5197 node tools/chasis.mjs "$(cat tools/choques-nave.js)" (CAMARA.md, «Vela»).
(()=>{const ts=viaje.tramos();const i=ts.map(t=>t[0]).indexOf('vela');const ac=peli.tramos[i].acto;const ini=ts[i][2];
const t=viaje.trayecto(250,268.3,0.02);const out=[];const muestra=[];
for(let k=0;k<t.length;k+=12){const at=t[k];const p=at-ini;const nz=ac.tl.get('nz',p);
let x=t[k+1]-0.9,y=t[k+2]-0.1,z=t[k+3]-(0.2+nz);
const c=Math.cos(-0.15),s=Math.sin(-0.15);const lx=c*x+s*z,lz=-s*x+c*z;x=lx;z=lz;
const r=Math.hypot(x,y);const ang=(Math.atan2(y,x)*180/Math.PI+360)%360;const hits=[];
if(Math.hypot(x,y,z-0.26)<0.205&&z>0.43&&r<0.09)hits.push('escudo');
for(const zr of [-0.22,0,0.22]){if(Math.abs(z-zr)<0.047&&r>0.105&&r<0.135)hits.push('anillo'+zr);if(Math.abs(z-zr)<0.004&&r>0.03&&r<0.116)hits.push('rayos'+zr);}
if(r<0.05&&z>-0.65&&z<0.47)hits.push('espina');
for(const f of [45,135,225,315]){const a=(ang-f)*Math.PI/180;const d=r*Math.abs(Math.sin(a));const al=Math.cos(a)*r;const sw=0.05*(al-0.024)/0.166;if(al>0.024&&al<0.19&&z<-0.295-sw&&z>-0.455-sw&&d<0.008)hits.push('aleta'+f);}
for(const f of [0,90,180,270]){const tx=0.042*Math.cos(f*Math.PI/180),ty=0.042*Math.sin(f*Math.PI/180);if(Math.hypot(x-tx,y-ty)<0.02&&z>-0.62&&z<-0.46)hits.push('tanque'+f);}
if(z<-0.6&&r<0.08&&z>-0.8)hits.push('tobera');
if(hits.length)out.push(at.toFixed(2)+':'+hits.join('+'));
if(Math.abs((at*2)-Math.round(at*2))<0.01&&at>=255)muestra.push(at.toFixed(1)+'[z'+z.toFixed(2)+' r'+r.toFixed(3)+' '+ang.toFixed(0)+'°]');}
return (out.join(' ')||'sin choques')+'\n'+muestra.join(' ');})()
