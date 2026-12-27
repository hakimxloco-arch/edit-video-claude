// node src/render.js              -> output/preview-v2.mp4
// node src/render.js --at 1,8.5   -> still untuk semakan
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),at=process.argv.indexOf('--at'),FPS=30,W=4;
const foot=fs.existsSync(root+'/footage/frames')?fs.readdirSync(root+'/footage/frames').length:0;
(async()=>{const b=await chromium.launch(),dir=root+'/frames';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);
 const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto(`file://${root}/src/index.html?footage=${foot}`);return p};
 const shot=async(p,t,n)=>{await p.evaluate(t=>seek(t),t);await p.screenshot({path:`${dir}/${String(n).padStart(5,'0')}.jpg`,type:'jpeg',quality:94})};
 if(at>0){const p=await mk();let i=0;for(const t of process.argv[at+1].split(','))await shot(p,+t,i++);return b.close()}
 const N=60*FPS;let n=0;await Promise.all(Array.from({length:W},async()=>{const p=await mk();while(n<N){const i=n++;await shot(p,i/FPS,i);if(i%300==0)console.log(i)}}));await b.close();
 execFileSync('ffmpeg',['-v','error','-y','-framerate',FPS,'-i',dir+'/%05d.jpg','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',root+'/output/preview-v2.mp4']);
})();
