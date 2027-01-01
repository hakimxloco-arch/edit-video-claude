// node render.js <cut> <out.mp4> [workers] | node render.js <cut> --sheet out.png t1 t2 ...
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process');
const [cut,out,...rest]=process.argv.slice(2);const R=__dirname,FONT=process.env.APTOS||path.join(R,'assets/Aptos-Display-Bold.ttf');
const TLJ=fs.readFileSync(`${R}/build/${cut}.json`,'utf8'),dur=JSON.parse(TLJ).dur,b64=f=>fs.readFileSync(f).toString('base64');
async function page(b){const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+R+'/src/index.html');
 await p.evaluate(async([tl,font,bot])=>{TL=JSON.parse(tl);const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));const f=new FontFace('AptosD',bin(font).buffer,{weight:'700'});await f.load();document.fonts.add(f);BOT=await createImageBitmap(new Blob([bin(bot)]));window.cx=document.getElementById('c').getContext('2d');window.fr=t=>{draw(cx,t);return document.getElementById('c').toDataURL('image/jpeg',.93).slice(23)}},[TLJ,b64(FONT),b64(R+'/assets/bottle.png')]);return p}
(async()=>{const b=await chromium.launch();
 if(out==='--sheet'){const [o,...ts]=rest;const p=await page(b);const r=await p.evaluate(ts=>{const n=ts.length,co=Math.min(6,n),k=document.createElement('canvas');k.width=co*330;k.height=Math.ceil(n/co)*587;const g=k.getContext('2d');ts.forEach((t,i)=>{draw(cx,t);g.drawImage(document.getElementById('c'),(i%co)*330,Math.floor(i/co)*587,326,580);g.fillStyle='#f0f';g.font='24px sans-serif';g.fillText(t,(i%co)*330+6,Math.floor(i/co)*587+24)});return k.toDataURL('image/jpeg',.9).slice(23)},ts.map(Number));fs.writeFileSync(o,Buffer.from(r,'base64'));await b.close();return}
 const N=Math.round(dur*30),K=+rest[0]||4,parts=[];
 await Promise.all([...Array(K)].map(async(_,k)=>{const a=Math.floor(N*k/K),z=Math.floor(N*(k+1)/K),f=`${R}/build/${cut}_${k}.mp4`;parts[k]=f;const p=await page(b);
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-threads','2',f],{stdio:['pipe','inherit','inherit']});
  for(let i=a;i<z;i++){const d=Buffer.from(await p.evaluate(t=>fr(t),i/30),'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
 await b.close();fs.writeFileSync(`${R}/build/${cut}.txt`,parts.map(p=>`file '${p}'`).join('\n'));
 execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',`${R}/build/${cut}.txt`,'-c','copy',out]);console.log('ok',out,N)})();
