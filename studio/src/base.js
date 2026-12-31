import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
export function rng(s){let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mats={};
export function mat(c,o={}){const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new THREE.MeshLambertMaterial({color:c,...o}))}
export const glow=(c,op=1)=>{const k='g'+c+op;return mats[k]||(mats[k]=new THREE.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,fog:false}))};
const geos={};
export function box(w,h,d,c,r=0){const k=[w,h,d,r].join();const g=geos[k]||(geos[k]=r?new RoundedBoxGeometry(w,h,d,3,r):new THREE.BoxGeometry(w,h,d));const m=new THREE.Mesh(g,typeof c==='object'?c:mat(c));m.castShadow=m.receiveShadow=true;return m}
export function cyl(r1,r2,h,c,s=16){const k='c'+[r1,r2,h,s].join();const g=geos[k]||(geos[k]=new THREE.CylinderGeometry(r1,r2,h,s));const m=new THREE.Mesh(g,typeof c==='object'?c:mat(c));m.castShadow=m.receiveShadow=true;return m}
export function ball(r,c,s=14){const k='s'+r+s;const g=geos[k]||(geos[k]=new THREE.SphereGeometry(r,s,s));const m=new THREE.Mesh(g,typeof c==='object'?c:mat(c));m.castShadow=m.receiveShadow=true;return m}
export const at=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;return o};
export const add=(g,...o)=>{g.add(...o);return g};
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export function panneau(txt,w,h,bg,fg,font='Anton',ratio=.6){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
 const L=txt.split('\n');let s=c.height*ratio/L.length;x.font=`${s}px ${font}`;while(Math.max(...L.map(l=>x.measureText(l).width))>c.width*.9){s*=.94;x.font=`${s}px ${font}`}
 L.forEach((l,i)=>x.fillText(l,c.width/2,c.height/2+(i-(L.length-1)/2)*s*1.15));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}))}
// ---------- visages (dessinés, originaux) ----------
const faces={};
function face(kind,blink,open){const k=kind+blink+open;if(faces[k])return faces[k];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.lineCap='round';x.lineWidth=11;const ink='#2a1d1a';x.strokeStyle=x.fillStyle=ink;
 const eye=(cx)=>{const y=112;
  if(blink||kind==='dort'){x.beginPath();x.arc(cx,y-6,19,.15*Math.PI,.85*Math.PI);x.stroke();return}
  if(kind==='rire'){x.beginPath();x.arc(cx,y+12,20,1.15*Math.PI,1.85*Math.PI);x.stroke();return}
  const R=kind==='choc'?30:23;x.beginPath();x.ellipse(cx,y,R*.82,R,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx+7,y-9,R*.34,0,7);x.fill();x.beginPath();x.arc(cx-6,y+9,R*.17,0,7);x.fill();x.fillStyle=ink;};
 eye(72);eye(184);
 const brow=(cx,s)=>{x.beginPath();if(kind==='triste'){x.moveTo(cx-24*s,82);x.lineTo(cx+18*s,66)}else if(kind==='colere'){x.moveTo(cx-24*s,64);x.lineTo(cx+20*s,80)}else if(kind==='choc'){x.moveTo(cx-20,60);x.quadraticCurveTo(cx,48,cx+20,60)}else return;x.stroke()};
 brow(72,1);brow(184,-1);
 if(kind==='joie'||kind==='rire'||kind==='triste'){x.fillStyle='rgba(235,90,90,.35)';x.beginPath();x.ellipse(40,150,22,14,0,0,7);x.ellipse(216,150,22,14,0,0,7);x.fill();x.fillStyle=ink}
 x.beginPath();
 if(open){x.ellipse(128,172,kind==='choc'?20:24,kind==='choc'?26:19,0,0,7);x.fill();x.fillStyle='#e0605e';x.beginPath();x.ellipse(128,183,13,7,0,0,7);x.fill()}
 else if(kind==='joie'||kind==='rire'){x.arc(128,150,30,.18*Math.PI,.82*Math.PI);x.stroke()}
 else if(kind==='triste'){x.arc(128,196,24,1.2*Math.PI,1.8*Math.PI);x.stroke()}
 else if(kind==='choc'){x.ellipse(128,176,15,20,0,0,7);x.fill()}
 else if(kind==='colere'){x.moveTo(104,180);x.lineTo(152,174);x.stroke()}
 else{x.moveTo(110,172);x.lineTo(146,172);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return faces[k]=t}
// ---------- personnage en blocs ----------
export function perso(o={}){const g=new THREE.Group();const S={skin:'#f2c29b',shirt:'#3d7dd8',pants:'#2c3550',hair:'#3a2418',shoes:'#22222a',...o};
 const body=new THREE.Group();g.add(body);
 const ours=S.kind==='ours';if(ours){S.shirt=S.pants=S.skin=S.hair=S.color||'#7a4a2a';S.shoes='#5b361e'}
 const tw=ours?.92:.68;
 const torso=box(tw,.62,ours?.66:.42,S.shirt,.13);torso.position.y=.75;body.add(torso);
 if(S.robe){const r=cyl(.34,.5,.62,S.shirt,10);r.position.y=.42;body.add(r)}
 if(S.belly||ours){const b=box(tw*.66,.44,.06,S.belly||'#c79a6b',.03);b.position.set(0,.72,ours?.33:.21);body.add(b)}
 if(S.tie){const t=box(.1,.34,.04,S.tie,.02);t.position.set(0,.8,.225);body.add(t)}
 const mk=(w,h,d,c,foot)=>{const p=new THREE.Group();const m=box(w,h,d,c,w*.3);m.position.y=-h/2+.04;p.add(m);if(foot){const f=box(w*1.08,.14,d*1.35,foot,.05);f.position.set(0,-h+.05,.05);p.add(f)}return p};
 const L=mk(.27,.46,.3,S.pants,S.shoes),R=mk(.27,.46,.3,S.pants,S.shoes);L.position.set(-tw*.26,.5,0);R.position.set(tw*.26,.5,0);body.add(L,R);
 const AL=mk(.21,.52,.23,S.shirt),AR=mk(.21,.52,.23,S.shirt);for(const a of[AL,AR]){const h=box(.2,.17,.21,S.skin,.07);h.position.y=-.5;a.add(h)}
 AL.position.set(-tw/2-.11,.99,0);AR.position.set(tw/2+.11,.99,0);body.add(AL,AR);
 const head=new THREE.Group();head.position.y=1.08;body.add(head);
 const hd=box(.86,.76,.76,S.skin,.2);hd.position.y=.4;head.add(hd);
 const fm=new THREE.MeshBasicMaterial({map:face('neutre',0,0),transparent:true,depthWrite:false});const fp=new THREE.Mesh(new THREE.PlaneGeometry(.66,.66),fm);fp.position.set(0,.37,.387);head.add(fp);
 if(ours){const sn=box(.36,.26,.2,'#c79a6b',.09);sn.position.set(0,.24,.42);head.add(sn);const n=box(.15,.1,.06,'#22160f',.03);n.position.set(0,.31,.53);head.add(n);for(const s of[-1,1]){const e=box(.24,.24,.14,S.skin,.08);e.position.set(s*.33,.82,0);head.add(e);const i=box(.13,.13,.04,'#c79a6b',.02);i.position.set(s*.33,.82,.07);head.add(i)}}
 else if(S.hair!=='none'){const st=S.style||'court';const top=box(.92,.24,.82,S.hair,.1);top.position.set(0,.76,-.02);head.add(top);const bk=box(.92,st==='long'?.95:.5,.22,S.hair,.09);bk.position.set(0,st==='long'?.33:.55,-.36);head.add(bk);
  for(const s of[-1,1]){const sd=box(.12,st==='long'?.8:.3,.5,S.hair,.05);sd.position.set(s*.45,st==='long'?.38:.64,-.12);head.add(sd)}
  const fr=box(.8,.15,.1,S.hair,.05);fr.position.set(st==='meche'?.1:0,.72,.38);fr.rotation.z=st==='meche'?-.18:0;head.add(fr);
  if(st==='couettes')for(const s of[-1,1]){const q=box(.22,.5,.22,S.hair,.09);q.position.set(s*.56,.42,-.1);q.rotation.z=s*.25;head.add(q);const el=box(.16,.1,.16,S.ribbon||'#ff5d7a',.04);el.position.set(s*.5,.66,-.1);head.add(el)}
  if(st==='chignon'){const q=ball(.2,S.hair);q.position.set(0,1,-.16);head.add(q)}}
 if(S.moustache){const m=box(.34,.08,.07,S.moustache,.03);m.position.set(0,.23,.4);head.add(m)}
 if(S.hat){const h=S.hat;if(h.t==='casque'){const c=ball(.52,h.c,16);c.scale.set(1,.62,.96);c.position.y=.7;head.add(c);const b=cyl(.56,.6,.06,h.c,20);b.position.y=.68;head.add(b)}
  else if(h.t==='feutre'){const b=cyl(.62,.62,.06,h.c,20);b.position.y=.82;head.add(b);const c=cyl(.4,.45,.34,h.c,16);c.position.y=1;head.add(c);const r=cyl(.455,.46,.08,h.b||'#222',16);r.position.y=.89;head.add(r)}
  else if(h.t==='casquette'){const c=box(.94,.24,.86,h.c,.1);c.position.y=.8;head.add(c);const v=box(.7,.06,.34,h.c,.03);v.position.set(0,.72,.52);head.add(v)}
  else if(h.t==='toque'){const c=cyl(.4,.36,.3,h.c,14);c.position.y=.95;head.add(c);const d=ball(.46,h.c);d.scale.y=.5;d.position.y=1.14;head.add(d)}
  else if(h.t==='beret'){const c=cyl(.52,.44,.16,h.c,16);c.position.set(.08,.86,0);c.rotation.z=-.16;head.add(c)}
  else if(h.t==='plongee'){const c=ball(.62,glow('#bfeaff',.3),18);c.position.y=.42;c.castShadow=false;head.add(c);const b=cyl(.5,.54,.14,h.c,18);b.position.y=-.02;head.add(b);const tk=box(.5,.62,.24,h.c,.08);tk.position.set(0,.78,-.36);body.add(tk)}}
 if(S.scale)g.scale.setScalar(S.scale);
 const hold=new THREE.Group();hold.position.set(0,.72,.52);body.add(hold);const hR=new THREE.Group();hR.position.y=-.55;AR.add(hR);
 g.userData={hold,hR,headTop:1.95*(S.scale||1),pose(t,a){const w=a.act||'idle',ph=t*9.5+(a.ph||0);let f=a.face||'neutre';
  L.rotation.set(0,0,0);R.rotation.set(0,0,0);AL.rotation.set(0,0,-.08);AR.rotation.set(0,0,.08);body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);body.scale.set(1,1,1);
  const br=Math.sin(t*2.6+(a.ph||0));body.scale.y=1+br*.012;head.rotation.z=Math.sin(t*1.3+(a.ph||0))*.03;
  if(w==='walk'||w==='run'){const k=w==='run'?1.55:1,s=Math.sin(ph*k),A=w==='run'?1:.62;L.rotation.x=s*A;R.rotation.x=-s*A;AL.rotation.x=-s*A;AR.rotation.x=s*A;body.position.y=Math.abs(Math.cos(ph*k))*.08*k;if(w==='run')body.rotation.x=.16}
  if(w==='jump'){const j=Math.abs(Math.sin(t*5.2));body.position.y=j*.42;AL.rotation.z=-2.5;AR.rotation.z=2.5;body.scale.y=.94+j*.1}
  if(w==='wave'){AR.rotation.z=2.5+Math.sin(t*11)*.35}
  if(w==='panique'){AL.rotation.z=-2.7+Math.sin(t*17)*.3;AR.rotation.z=2.7+Math.sin(t*19)*.3;const s=Math.sin(t*16);L.rotation.x=s*.9;R.rotation.x=-s*.9;body.position.y=Math.abs(s)*.08}
  if(w==='salut'){AR.rotation.set(-.35,0,2.75);body.rotation.x=-.04}
  if(w==='sit'){L.rotation.x=R.rotation.x=-1.5;body.position.y=-.3;AL.rotation.x=AR.rotation.x=-.5}
  if(w==='hold'||w==='lit'){AL.rotation.set(-1.15,0,.22);AR.rotation.set(-1.15,0,-.22);if(w==='lit'){head.rotation.x=.26}}
  if(w==='litassis'){L.rotation.x=R.rotation.x=-1.5;body.position.y=-.3;AL.rotation.set(-1.15,0,.22);AR.rotation.set(-1.15,0,-.22);head.rotation.x=.2}
  if(w==='porte'){AL.rotation.set(-1.45,0,.12);AR.rotation.set(-1.45,0,-.12);const s=Math.sin(ph*.8);L.rotation.x=s*.5;R.rotation.x=-s*.5;body.rotation.x=-.08;body.position.y=Math.abs(Math.cos(ph*.8))*.05}
  if(w==='tete_basse'){head.rotation.x=.42;AL.rotation.x=AR.rotation.x=.05}
  if(w==='pointe'){AR.rotation.set(-1.5,0,0)}
  if(w==='batterie'){AL.rotation.set(-.75+Math.sin(t*22)*.35,0,.1);AR.rotation.set(-.75-Math.sin(t*22)*.35,0,-.1);L.rotation.x=R.rotation.x=-1.5;body.position.y=-.3;head.rotation.x=.12+Math.sin(t*11)*.12}
  if(w==='danse'){const s=Math.sin(t*8);body.rotation.y=s*.4;body.position.y=Math.abs(s)*.12;AL.rotation.set(-1+s*.7,0,-.5);AR.rotation.set(-1-s*.7,0,.5);head.rotation.z=s*.14}
  if(w==='allonge'){body.rotation.x=-1.5;body.position.y=.25}
  if(w==='flotte'){body.position.y=Math.sin(t*1.6)*.12;AL.rotation.z=-1-Math.sin(t*2)*.25;AR.rotation.z=1+Math.sin(t*2)*.25;L.rotation.x=Math.sin(t*2)*.3;R.rotation.x=-Math.sin(t*2)*.3}
  if(w==='nage'){body.rotation.x=1.05;AL.rotation.z=-1.6-Math.sin(t*4)*.6;AR.rotation.z=1.6+Math.sin(t*4)*.6;L.rotation.x=Math.sin(t*7)*.4;R.rotation.x=-Math.sin(t*7)*.4;head.rotation.x=-.8}
  if(w==='lutte'){AL.rotation.set(-1.5,0,.1);AR.rotation.set(-1.5,0,-.1);body.rotation.x=.18;body.rotation.z=Math.sin(t*7+(a.ph||0))*.12;body.position.x=Math.sin(t*5)*.08}
  if(a.sanglot)body.position.y+=Math.abs(Math.sin(t*9))*.03;
  const bl=((t+(a.ph||0)*.37)%3.1)<.12?1:0;const op=a.parle?(Math.sin(t*21)>0?1:0):(f==='choc'?1:0);fm.map=face(f,bl,op);}};
 return g}
// ---------- chien ----------
export function chien(o={}){const S={color:'#ecd7ae',belly:'#fff4dc',ear:'#d9b981',...o};const g=new THREE.Group(),b=new THREE.Group();g.add(b);
 const body=new THREE.Group();b.add(body);const to=box(.5,.48,.98,S.color,.17);to.position.y=.56;body.add(to);const be=box(.4,.16,.8,S.belly,.07);be.position.y=.36;body.add(be);
 const legs=[];for(const[x,z]of[[-.16,.34],[.16,.34],[-.16,-.34],[.16,-.34]]){const p=new THREE.Group();p.position.set(x,.42,z);const m=box(.17,.44,.18,S.color,.06);m.position.y=-.2;p.add(m);const f=box(.18,.1,.22,S.belly,.04);f.position.set(0,-.37,.02);p.add(f);b.add(p);legs.push(p)}
 const head=new THREE.Group();head.position.set(0,.82,.52);b.add(head);const h=box(.64,.56,.54,S.color,.17);h.position.y=.16;head.add(h);
 const sn=box(.3,.24,.26,S.belly,.09);sn.position.set(0,.04,.34);head.add(sn);const no=box(.13,.09,.06,'#22160f',.03);no.position.set(0,.13,.47);head.add(no);
 const fm=new THREE.MeshBasicMaterial({map:face('neutre',0,0),transparent:true,depthWrite:false});const eyes=new THREE.Mesh(new THREE.PlaneGeometry(.54,.27),fm);eyes.geometry.attributes.uv.array.set([0,.8,1,.8,0,.4,1,.4]);eyes.position.set(0,.24,.275);head.add(eyes);
 for(const s of[-1,1]){const e=box(.18,.26,.1,S.ear,.05);e.position.set(s*.23,s<0||!S.oreille?.5:.44,-.02);e.rotation.z=(s>0&&S.oreille)?-1.1:-s*.12;head.add(e)}
 const tail=new THREE.Group();tail.position.set(0,.74,-.46);const q=box(.17,.42,.17,S.color,.07);q.position.set(0,.18,0);tail.add(q);const q2=box(.16,.2,.17,S.belly,.06);q2.position.set(0,.38,.1);tail.add(q2);b.add(tail);
 const col=box(.5,.1,.46,S.collier||'#a33a2c',.04);col.position.set(0,.74,.36);col.rotation.x=.5;b.add(col);
 if(S.scale)g.scale.setScalar(S.scale);const hold=new THREE.Group();g.add(hold);
 g.userData={hold,hR:hold,headTop:1.35*(S.scale||1),pose(t,a){const w=a.act||'idle',s=Math.sin(t*12);b.position.set(0,0,0);b.rotation.set(0,0,0);body.rotation.set(0,0,0);head.position.set(0,.82,.52);head.rotation.set(0,0,Math.sin(t*1.4)*.06);legs.forEach(l=>l.rotation.set(0,0,0));
  const happy=a.face==='joie'||a.face==='rire';tail.rotation.set(-.35,0,Math.sin(t*(happy?17:3))*(happy?.6:.12));
  if(w==='walk'||w==='run'){const A=w==='run'?.95:.55;legs[0].rotation.x=legs[3].rotation.x=s*A;legs[1].rotation.x=legs[2].rotation.x=-s*A;b.position.y=Math.abs(s)*.05}
  if(w==='sit'){b.rotation.x=-.5;b.position.set(0,.02,.05);legs[0].rotation.x=legs[1].rotation.x=.5;legs[2].rotation.x=legs[3].rotation.x=-.75;head.rotation.x=.5+(a.baisse||0);tail.rotation.x=-.9}
  if(w==='dort'){b.position.y=-.3;legs[0].rotation.x=legs[1].rotation.x=-1.45;legs[2].rotation.x=legs[3].rotation.x=1.45;head.position.set(0,.55,.6);b.scale.y=1+Math.sin(t*1.8)*.015}
  if(w==='jump'){b.position.y=Math.abs(Math.sin(t*6))*.4;b.rotation.x=-.2}
  if(w==='statue'){b.rotation.x=-.5;legs[0].rotation.x=legs[1].rotation.x=.5;legs[2].rotation.x=legs[3].rotation.x=-.75;head.rotation.x=.5;tail.rotation.set(-.9,0,0)}
  if(w==='recule'){b.rotation.x=.1;head.rotation.x=.35;b.position.z=-.1;tail.rotation.x=.9}
  fm.map=face(w==='dort'?'dort':(a.face||'neutre'),((t+.4)%3.3)<.12?1:0,0)}};
 if(S.bronze){g.traverse(m=>{if(m.isMesh&&m!==eyes)m.material=mat('#8a6a3c',{emissive:'#1c1204'})});eyes.visible=true}
 return g}
