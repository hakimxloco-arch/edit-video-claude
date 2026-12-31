// node render.js  -> 4 parallel browsers, then join + soundtrack
const{chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs');
const{fps,duration}=JSON.parse(fs.readFileSync(__dirname+'/timeline.json'));const total=Math.round(fps*duration),K=4,B=__dirname+'/build';fs.mkdirSync(B,{recursive:true});
async function part(i){const a=Math.floor(total*i/K),b=Math.floor(total*(i+1)/K);const br=await chromium.launch(),p=await br.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});
 await p.goto('file://'+__dirname+'/index.html#r'+(process.env.CAP?'cap':'')+(process.env.PAL?'&pal='+process.env.PAL:''));await p.evaluate(()=>document.fonts.load('100px Anton'));
 const ff=spawn('ffmpeg',['-v','error','-y','-f','mjpeg','-r',fps,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',`${B}/p${i}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let f=a;f<b;f+=5){const n=Math.min(5,b-f);const fr=await p.evaluate(([f,n,fps])=>Array.from({length:n},(_,k)=>{draw(X,(f+k)/fps);return X.canvas.toDataURL('image/jpeg',.94).slice(23)}),[f,n,fps]);
  for(const s of fr)if(!ff.stdin.write(Buffer.from(s,'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(c):r()));await br.close()}
(async()=>{await Promise.all([...Array(K).keys()].map(part));fs.writeFileSync(B+'/l.txt',[...Array(K).keys()].map(i=>`file 'p${i}.mp4'`).join('\n'));
 execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i',B+'/l.txt','-i',B+'/mix.wav','-c:v','copy','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','-ac','2','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',__dirname+'/vision-di-sebalik-kalau-kau-kurus'+(process.env.PAL?'-'+(process.env.PAL==='full'?'fullcolor':process.env.PAL):'')+(process.env.CAP?'-subtitle':'')+'.mp4'],{stdio:'inherit'})})()
