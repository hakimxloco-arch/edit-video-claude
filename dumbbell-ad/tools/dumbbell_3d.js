const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const s=http.createServer((q,r)=>{const f=path.join(__dirname,q.url);r.setHeader('content-type',/js$/.test(f)?'text/javascript':'text/html');fs.createReadStream(f).on('error',()=>r.end()).pipe(r)}).listen(8123);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('console',m=>/error/i.test(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log(e.message));await p.goto('http://localhost:8123/db.html');await p.waitForFunction('window.ok');
const O=process.argv[2];const sv=async(n,...a)=>fs.writeFileSync(O+'/'+n,Buffer.from((await p.evaluate(a=>shot(...a),a)).split(',')[1],'base64'));
await sv('db_side.png',1000,460,.62,0,0,.6,9.2);await sv('db_hero.png',1100,900,.75,-.5,.16,2.2,10.6);
const N=48;for(let i=0;i<N;i++)await sv(`spin_${String(i).padStart(2,'0')}.png`,700,520,.52,-1.05+2.1*i/(N-1),.12,2.2,11.6);
await b.close();s.close()})()
