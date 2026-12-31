// node sheet.js out.jpg t1 t2 ...  -> contact sheet for checking frames
const{chromium}=require('playwright');(async()=>{const[,,out,...ts]=process.argv;const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/index.html#r'+(process.env.CAP?'cap':'')+(process.env.PAL?'&pal='+process.env.PAL:''));await p.evaluate(()=>document.fonts.load('100px Anton'));
const d=await p.evaluate(ts=>{const n=ts.length,C=Math.min(n,6),w=330,h=587,o=document.createElement('canvas');o.width=C*w;o.height=Math.ceil(n/C)*h;const q=o.getContext('2d');ts.forEach((t,i)=>{draw(X,t);const x=i%C*w,y=(i/C|0)*h;q.drawImage(X.canvas,x,y,w-4,h-4);q.fillStyle='red';q.font='22px sans-serif';q.fillText(t,x+8,y+24)});return o.toDataURL('image/jpeg',.88)},ts.map(Number));
require('fs').writeFileSync(out,Buffer.from(d.split(',')[1],'base64'));await b.close()})()
