// [VERSI=cgi] node render.js <folder keluar> <bahagian i> <n> [frame,frame,...]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');(async()=>{const [o,i,n,l]=process.argv.slice(2);fs.mkdirSync(o,{recursive:true});
const V=process.env.VERSI=='cgi';const D=JSON.parse(fs.readFileSync(path.join(__dirname,V?'../audio/cgi_timeline.json':'../audio/timeline.json'))).duration,F=Math.floor(D*24);const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+path.join(__dirname,V?'cgi.html':'index.html'));await p.evaluate(a=>{window.ANIME=a=='anime';window.KUNING=a=='gambar';if(window.KUNING)document.body.className='kuning'},process.env.WATAK||'');await p.evaluate(async()=>{seek(1);await Promise.all([document.fonts.load('80px Anton'),document.fonts.load('800 40px Inter')])});
for(const f of l?l.split(',').map(Number):[...Array(F).keys()].filter(f=>f%n==i)){await p.evaluate(t=>seek(t),f/24);await p.screenshot({path:`${o}/${String(f).padStart(5,'0')}.png`,omitBackground:true})}
await b.close()})()
