import {THREE,rng,perso,chien,lerp,clamp,ease,box,ball,glow,mat} from './base.js';
import {sets,props,halo} from './sets.js';
const W=1080,H=1920,K=.6667;
const cv=document.getElementById('c');cv.width=W;cv.height=H;const cx=cv.getContext('2d');
const rd=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rd.setSize(W*K,H*K,false);rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFShadowMap;rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.25;
let bas=0,V,beats,cast={},cache={},FPS=30,D;
const words=s=>s.replace(/\*/g,'').split(/\s+/).filter(Boolean).length;
export function timing(v){let t=0;return v.beats.map((b,i)=>{const d=Math.max(b.dur||Math.max(2.3,1.05+.27*words(b.txt||'')+(b.say?.3+.12*words(b.say):0)),(b.vd||0)+.55);const r={t0:t,d};t+=d;return r})}
window.timing=timing;
function grad(a,b){const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,a);g.addColorStop(.75,b);x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function build(i){if(cache[i])return cache[i];const b=V.beats[i];const S=sets[b.set](b.opt||{});const sc=new THREE.Scene();sc.background=grad(...S.ciel);sc.fog=new THREE.Fog(S.fog[0],S.fog[1],S.fog[2]);sc.add(S.g);
 const sun=new THREE.DirectionalLight(S.sun[0],S.sun[1]);sun.position.set(...S.sun[2]).multiplyScalar(1.4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:45});sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;sc.add(sun,new THREE.HemisphereLight(...S.hemi));
 const A=(b.a||[]).map((a,k)=>{const c=V.cast[a.id];const m=c.type==='chien'?chien(c):perso(c);if(a.tient){const p=props[a.tient]();m.userData[a.main?'hR':'hold'].add(p)}sc.add(m);return{a,m,ph:k*1.9+(a.ph||0)}});
 const P=[];const r=rng(77+i);for(const f of[].concat(b.fx||[],S.bulles?['bulles']:[])){const n={neige:110,petales:60,pluie:130,etincelles:40,bulles:46,fumee:14,confettis:80,braises:50,coeurs:10}[f];for(let k=0;k<n;k++){let m;
   if(f==='fumee'){m=new THREE.Sprite(new THREE.SpriteMaterial({map:halo(),color:'#6b625c',transparent:true,opacity:.35,depthWrite:false}))}
   else if(f==='etincelles'||f==='braises'){m=new THREE.Sprite(new THREE.SpriteMaterial({map:halo(),color:f==='braises'?'#ff8a3a':'#ffe58a',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}))}
   else m=f==='neige'?box(.07,.07,.07,glow('#fff')):f==='pluie'?box(.02,.42,.02,glow('#a9c6ea',.6)):f==='bulles'?ball(.05+r()*.07,glow('#d6fbff',.55),8):f==='petales'?box(.13,.02,.1,glow('#ffc3d6')):box(.12,.02,.18,glow(['#ff5d7a','#ffd35c','#5cc8a7','#5aa9f0'][k%4]));
   m.castShadow=false;sc.add(m);P.push({f,m,x:(r()-.5)*(f==='fumee'?14:11),y:r(),z:3-r()*11,v:.6+r()*.8,ph:r()*6.28})}}
 return cache[i]={S,sc,A,P}}
function parts(P,t,bt){for(const p of P){const m=p.m;const c=(v,h)=>((p.y+t*v*p.v)%1)*h;
 if(p.f==='neige')m.position.set(p.x+Math.sin(t+p.ph)*.4,8-c(.16,8),p.z);
 if(p.f==='petales'){m.position.set(p.x+Math.sin(t*1.2+p.ph)*.8,7-c(.13,7),p.z);m.rotation.set(t*2+p.ph,t+p.ph,0)}
 if(p.f==='confettis'){m.position.set(p.x+Math.sin(t*2+p.ph)*.4,8-c(.3,8),p.z);m.rotation.set(t*5+p.ph,t*3,0)}
 if(p.f==='pluie')m.position.set(p.x,8-c(1.5,8),p.z);
 if(p.f==='bulles')m.position.set(p.x+Math.sin(t*2+p.ph)*.15,c(.16,8),p.z);
 if(p.f==='etincelles'){m.position.set(p.x*.45+Math.sin(t+p.ph)*.3,.6+c(.12,4.5),p.z*.5);m.scale.setScalar(.16+.14*Math.sin(t*5+p.ph*3))}
 if(p.f==='braises'){m.position.set(p.x*.7+Math.sin(t*2+p.ph)*.3,c(.25,6),p.z*.6);m.scale.setScalar(.12+.08*Math.sin(t*9+p.ph))}
 if(p.f==='fumee'){m.position.set(p.x+Math.sin(t*.4+p.ph),1+c(.06,6),p.z-5);m.scale.setScalar(4+p.v*2)}
 if(p.f==='coeurs')m.position.set(p.x*.3,1+c(.2,3),p.z*.2)}}
const cam=new THREE.PerspectiveCamera(42,W/H,.1,120);
// ---------- texte ----------
function parse(s){let hl=false;const o=[];for(const w of s.split(/\s+/)){let a=w;const st=a.startsWith('*')||/^[«"(…]*\*/.test(a);if(st)hl=true;const en=/\*[^*]*$/.test(a.replace(/^[^*]*\*/,st?'':'$&'))&&(st?(a.match(/\*/g)||[]).length>1:true)&&a.includes('*');{const w0=a.replace(/\*/g,'');const seul=/^[:;?!»]+$/.test(w0)||(!/[\p{L}\p{N}]/u.test(w0)&&w0!=='/'&&s.trim().endsWith(a));if(seul&&o.length)o[o.length-1].w+=' '+w0;else o.push({w:w0,hl})}if((st&&(a.match(/\*/g)||[]).length>1)||(!st&&a.includes('*')))hl=false}return o}
function wrap(ws,size,max,font){cx.font=`${size}px ${font}`;const sp=cx.measureText(' ').width*1.12;const L=[[]];let x=0;for(const w of ws){const l=cx.measureText(w.w).width;if(x&&(x+l>max||w.w==='/')){L.push([]);x=0}if(w.w==='/')continue;L[L.length-1].push({...w,l});x+=l+sp}return{L,sp}}
function texte(s,bt,d,hook,col){const ws=parse(s);let size=hook?122:98,R;const max=930,font='Anton, "Noto Color Emoji"';do{R=wrap(ws,size,max,font);size-=4}while(R.L.length>(hook?4:4)&&size>60);size+=4;const lh=size*1.22;const y0=300+(hook?20:0);let k=0;const n=ws.length;const per=Math.min(.13,(d*.42)/n);
 bas=y0+R.L.length*lh;cx.textBaseline='alphabetic';cx.lineJoin='round';cx.textAlign='left';
 R.L.forEach((l,i)=>{const w=l.reduce((a,b)=>a+b.l,0)+R.sp*(l.length-1);let x=W/2-w/2;const y=y0+size+i*lh;for(const q of l){const T=hook?9:bt-k*per;k++;if(T>0){const p=clamp(T/.14),sc=hook?1+Math.max(0,.08-bt*.3):lerp(.6,1,p)+Math.sin(p*3.14)*.1;cx.save();cx.globalAlpha=p;cx.translate(x+q.l/2,y-size*.36);cx.scale(sc,sc);cx.font=`${size}px ${font}`;cx.textAlign='center';cx.shadowColor='rgba(0,0,0,.55)';cx.shadowBlur=18;cx.shadowOffsetY=8;cx.lineWidth=size*.2;cx.strokeStyle='#0d0b14';cx.strokeText(q.w,0,size*.36);cx.shadowColor='transparent';cx.fillStyle=q.hl?col:'#fff';cx.fillText(q.w,0,size*.36);cx.restore()}x+=q.l+R.sp}})}
function pill(s,c,bt){cx.font='600 38px Poppins, "Noto Color Emoji"';const w=cx.measureText(s).width+64;cx.fillStyle=c;cx.beginPath();cx.roundRect(W/2-w/2,214,w,68,34);cx.fill();cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(s,W/2,250)}
function bulle(s,px,py,bt){const p=clamp((bt-.25)/.18);if(p<=0)return;const sz=52;cx.font=`700 ${sz}px Poppins, "Noto Color Emoji"`;const L=[''];for(const w of s.split(' ')){const t=(L[L.length-1]+' '+w).trim();if(cx.measureText(t).width>560)L.push(w);else L[L.length-1]=t}const w=Math.max(...L.map(l=>cx.measureText(l).width))+72,h=L.length*sz*1.22+46;const X=clamp(px,w/2+40,W-w/2-110),Y=Math.max(bas+h/2+28,py-h/2-46);cx.save();cx.translate(px,py-20);cx.scale(p,p);cx.translate(-px,-(py-20));cx.shadowColor='rgba(0,0,0,.35)';cx.shadowBlur=24;cx.shadowOffsetY=8;cx.fillStyle='#fff';cx.beginPath();cx.roundRect(X-w/2,Y-h/2,w,h,38);cx.fill();cx.shadowColor='transparent';const bx=clamp(px,X-w/2+60,X+w/2-60);cx.beginPath();cx.moveTo(bx-24,Y+h/2-3);cx.lineTo(bx+24,Y+h/2-3);cx.lineTo(px,Y+h/2+42);cx.fill();cx.fillStyle='#1b1722';cx.textAlign='center';cx.textBaseline='middle';L.forEach((l,i)=>cx.fillText(l,X,Y+(i-(L.length-1)/2)*sz*1.22+3));cx.restore()}
window.load=async v=>{V=v;cache={};await Promise.all(['98px Anton','600 38px Poppins','700 52px Poppins','60px "Noto Color Emoji"'].map(f=>document.fonts.load(f,'Aé😱')));beats=timing(v);D=beats.at(-1).t0+beats.at(-1).d;return{D,beats}};
window.frame=(i,q=.93)=>{const t=i/FPS;let k=beats.findIndex(b=>t<b.t0+b.d);if(k<0)k=beats.length-1;const b=V.beats[k],T=beats[k],bt=t-T.t0,u=bt/T.d;for(const c in cache)if(+c<k)delete cache[c];
 const{S,sc,A,P}=build(k);S.up&&S.up(t,bt);parts(P,t,bt);
 for(const{a,m,ph}of A){const e=a.lin?u:ease(clamp((bt-(a.t0||0))/((a.t1||T.d)-(a.t0||0))));const p=a.at||[0,0],q=a.to||p;m.position.set(lerp(p[0],q[0],e),a.y||0,lerp(p[1],q[1],e));let dir=a.dir;if(dir===undefined)dir=a.to?Math.atan2(q[0]-p[0],q[1]-p[1]):0;let act=a.act||'idle';if(a.to&&(e>=.999)&&(act==='walk'||act==='run')){act=a.puis||'idle';if(a.dir2!==undefined)dir=a.dir2}if(a.act2&&bt>a.tact){act=a.act2;if(a.dir2!==undefined)dir=a.dir2}m.rotation.y=dir;m.userData.pose(t,{...a,act,ph,face:(a.face2&&bt>(a.tface??a.tact??T.d/2))?a.face2:a.face,parle:a.say&&bt>.3&&bt<T.d*.75})}
 const c=b.cam||{p:[0,2,7],l:[0,1.4,0]};const e=ease(u)*.6+u*.4;const p=c.p,p2=c.p2||p,l=c.l,l2=c.l2||l;const sh=(c.secousse||0)*Math.exp(-Math.max(0,bt-(c.ts||0))*3)*(bt>=(c.ts||0)?1:0);cam.fov=c.fov||53;cam.setViewOffset(W,H,0,-H*.1,W,H);cam.position.set(lerp(p[0],p2[0],e)+Math.sin(t*.9)*.03+Math.sin(t*61)*sh,lerp(p[1],p2[1],e)+Math.sin(t*1.2)*.03+Math.cos(t*53)*sh,lerp(p[2],p2[2],e));cam.lookAt(lerp(l[0],l2[0],e),lerp(l[1],l2[1],e),lerp(l[2],l2[2],e));cam.updateProjectionMatrix();
 rd.render(sc,cam);cx.globalAlpha=1;const pz=1+Math.max(0,.07*(1-bt/.22));cx.drawImage(rd.domElement,W/2-W/2*pz,H/2-H/2*pz,W*pz,H*pz);
 const g1=cx.createLinearGradient(0,0,0,900);g1.addColorStop(0,'rgba(8,6,18,.62)');g1.addColorStop(1,'rgba(8,6,18,0)');cx.fillStyle=g1;cx.fillRect(0,0,W,900);
 {const ps=b.pill??V.pill;if(ps)pill(ps,b.pcol||V.pcol||'#b03be8',bt)}if(b.txt)texte(b.txt,bt,T.d,k===0,V.hl||'#ffd22e');
 for(const{a,m}of A)if(a.say){const v=new THREE.Vector3(0,m.userData.headTop+.12+(a.y||0),0).applyMatrix4(new THREE.Matrix4().makeRotationY(m.rotation.y)).add(new THREE.Vector3(m.position.x,0,m.position.z)).project(cam);bulle(a.say,(v.x+1)/2*W,(1-v.y)/2*H,bt)}
 if(k&&bt<.1){cx.globalAlpha=.55*(1-bt/.1);cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.globalAlpha=1}
 return cv.toDataURL('image/jpeg',q).slice(23)};
window.ready=1;
