// usage: node render.js still t1 t2 ... | node render.js video out.mp4
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const R=path.join(__dirname,'..'),FPS=30,DUR=+(64.7/1.08).toFixed(2);
// Drop a licensed Aptos Display Bold here and it is used automatically.
const aptos=['AptosDisplay-Bold.ttf','Aptos-Display-Bold.ttf','Aptos-Display-Bold.otf'].map(f=>path.join(R,'assets/fonts',f)).find(f=>fs.existsSync(f));
const font=aptos||'/usr/share/fonts/opentype/inter/InterDisplay-Black.otf';
async function page(b){const p=await b.newPage();p.on('pageerror',e=>{console.error('PAGE',e);process.exit(1)});
 await p.setContent('<canvas id="c"></canvas>');
 await p.evaluate(async d=>{const f=new FontFace('VideoFont',Uint8Array.from(atob(d),c=>c.charCodeAt(0)).buffer);await f.load();document.fonts.add(f)},fs.readFileSync(font).toString('base64'));
 const src=['engine.js','scenes.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
 await p.addScriptTag({content:'const WORDS='+fs.readFileSync(path.join(R,'assets/vo/words.json'),'utf8')+';\n'+src+'\nbuildSubs();window.shot=(t,q)=>{frame(t);return cv.toDataURL("image/jpeg",q).slice(23)};'});return p}
(async()=>{const [mode,...a]=process.argv.slice(2);console.log('font:',path.basename(font));
 const b=await chromium.launch();
 if(mode=='still'){const p=await page(b);const o=a.shift();for(const t of a)fs.writeFileSync(path.join(o,`s_${(+t).toFixed(2).padStart(5,'0')}.jpg`),Buffer.from(await p.evaluate(t=>shot(t,.85),+t/1.08),'base64'));await b.close();return}
 const N=Math.round(DUR*FPS),K=4,tmp=a[1];
 await Promise.all([...Array(K)].map(async(_,k)=>{const s=Math.floor(N*k/K),e=Math.floor(N*(k+1)/K),p=await page(b);
  const f=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-vf','scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',path.join(tmp,`p${k}.mp4`)],{stdio:['pipe','inherit','inherit']});
  for(let i=s;i<e;i++){const d=Buffer.from(await p.evaluate(t=>shot(t,.95),i/FPS),'base64');if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r))}
  f.stdin.end();await new Promise(r=>f.on('close',r))}));
 await b.close();fs.writeFileSync(path.join(tmp,'l.txt'),[...Array(K)].map((_,k)=>`file 'p${k}.mp4'`).join('\n'));
 const r=spawn('ffmpeg',['-y','-v','error','-f','concat','-i',path.join(tmp,'l.txt'),'-c','copy',a[0]],{stdio:'inherit'});r.on('close',c=>process.exit(c))})();
