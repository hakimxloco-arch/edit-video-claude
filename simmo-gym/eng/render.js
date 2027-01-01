const {init,frame,DUR}=require('./scenes');const {createCanvas}=require('@napi-rs/canvas');const {spawn}=require('child_process');
(async()=>{await init();const k=+process.argv[2],n=+process.argv[3],F=Math.round(DUR*30),a=Math.floor(F*k/n),b=Math.floor(F*(k+1)/n);
const cv=createCanvas(1080,1920),c=cv.getContext('2d');
const ff=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','2',`../part${k}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=a;i<b;i++){frame(c,i/30);const d=c.getImageData(0,0,1080,1920).data;if(!ff.stdin.write(Buffer.from(d.buffer,d.byteOffset,d.byteLength)))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();ff.on('close',x=>{console.log(k,b-a,'frames exit',x);process.exit(x)})})()
