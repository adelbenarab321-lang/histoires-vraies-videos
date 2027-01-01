// usage : node rendu.mjs <lot.mjs> [id|all] [--apercu]   → out/<id>.mp4 ou out/<id>_apercu.jpg
import {createRequire} from 'module';import {spawn,execFileSync} from 'child_process';import fs from 'fs';import path from 'path';import http from 'http';
const require=createRequire(import.meta.url);let chromium;try{({chromium}=require('playwright'))}catch{({chromium}=require(execFileSync('npm',['root','-g']).toString().trim()+'/playwright'))}
const dir=path.dirname(new URL(import.meta.url).pathname);process.chdir(dir);fs.mkdirSync('out',{recursive:true});
const [lot,qui='all',...fl]=process.argv.slice(2);const V=(await import(path.resolve(lot))).default.filter(v=>qui==='all'||qui.split(',').includes(v.id));const ap=fl.includes('--apercu');
const srv=http.createServer((q,r)=>{const f=path.join(dir,q.url==='/'?'index.html':q.url.slice(1));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'font/ttf'});r.end(d||'')})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const v of V){const pg=await b.newPage();pg.on('pageerror',e=>console.log('ERR',v.id,e.message));pg.on('console',m=>m.type()==='error'&&console.log('ERR',v.id,m.text()));
 if(v.voix!==false){fs.writeFileSync(`out/${v.id}_voix.json`,JSON.stringify({id:v.id,vitesse:v.vitesse,lignes:v.beats.map(b=>b.voix??b.txt??'')}));const du=JSON.parse(execFileSync('python3',['voix.py',`out/${v.id}_voix.json`]).toString().trim().split('\n').pop());v.beats.forEach((b,i)=>{if(du[i])b.vd=du[i]})}
 await pg.goto(`http://localhost:${srv.address().port}/`);await pg.waitForFunction('window.ready',{timeout:60000});const T=await pg.evaluate(v=>load(v),v);
 const N=Math.round(T.D*30);const t0=Date.now();
 if(ap){const L=[];let k=0;for(const x of T.beats)for(const f of[.45,.9]){const o=`out/_${v.id}_${String(k++).padStart(2,'0')}.jpg`;fs.writeFileSync(o,Buffer.from(await pg.evaluate(i=>frame(i),Math.round((x.t0+x.d*f)*30)),'base64'));L.push(o)}
  execFileSync('ffmpeg',['-v','error','-y','-framerate','1','-i',`out/_${v.id}_%02d.jpg`,'-vf',`scale=300:-1,tile=${Math.min(8,k)}x${Math.ceil(k/8)}`,'-frames:v','1',`out/${v.id}_apercu.jpg`]);L.forEach(f=>fs.unlinkSync(f));console.log(v.id,T.D.toFixed(1)+'s',((Date.now()-t0)/k|0)+'ms/img')}
 else{fs.writeFileSync(`out/${v.id}.json`,JSON.stringify({id:v.id,D:T.D,musique:v.musique,beats:v.beats.map((x,i)=>({...T.beats[i],vd:x.vd||0,sfx:x.sfx||[],say:(x.a||[]).some(a=>a.say)}))}));execFileSync('python3',['son.py',`out/${v.id}.json`,`out/${v.id}.wav`]);
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',`out/${v.id}.wav`,'-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',`out/${v.id}.mp4`],{stdio:['pipe','inherit','inherit']});
  for(let i=0;i<N;i++){const d=Buffer.from(await pg.evaluate(i=>frame(i),i),'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(v.id,T.D.toFixed(1)+'s',((Date.now()-t0)/1000|0)+'s de calcul',(fs.statSync(`out/${v.id}.mp4`).size/1e6).toFixed(1)+' Mo')}
 await pg.close()}
await b.close();srv.close();process.exit(0);
