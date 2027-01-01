// ---------- helpers ----------
const W=1080,H=1920,INK='#14213d',TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const P=(t,a,b)=>cl((t-a)/(b-a));
const ss=x=>x*x*(3-2*x), eo=x=>1-Math.pow(1-x,3), ei=x=>x*x*x;
const back=x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const elas=x=>x<=0?0:x>=1?1:Math.pow(2,-9*x)*Math.sin((x*8-.75)*TAU/3)+1;
const L=(a,b,x)=>a+(b-a)*x;
const mix=(a,b,x)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],x)):typeof a==='number'?L(a,b,x):(x<.5?a:b);
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const sin=Math.sin,cos=Math.cos;
function at(c,x,y,s,r,f){c.save();c.translate(x,y);c.rotate(r||0);if(Array.isArray(s))c.scale(s[0],s[1]);else c.scale(s,s);f(c);c.restore()}
function pose(a,b,x){a={...STAND,...a};const o={...a};for(const k in b)o[k]=(k in a&&k!=='face')?mix(a[k],b[k],x):(k==='face'&&x<.5&&a.face?a.face:b[k]);return o}
function fs(c,f,s=INK,w=8){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}}
function circ(c,x,y,r,f,s=null,w=8){c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);fs(c,f,s,w)}
function ell(c,x,y,a,b,f,s=null,w=8,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);fs(c,f,s,w)}
function rr(c,x,y,w,h,r,f,s=null,lw=8){c.beginPath();c.roundRect(x,y,w,h,r);fs(c,f,s,lw)}
function ln(c,p,s=INK,w=8){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));fs(c,null,s,w)}
function poly(c,p,f,s=null,w=8){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();fs(c,f,s,w)}
function lg(c,y0,y1,...cs){const g=c.createLinearGradient(0,y0,0,y1);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g}
function rg(c,x,y,r,...cs){const g=c.createRadialGradient(x,y,0,x,y,r);cs.forEach((k,i)=>g.addColorStop(i/(cs.length-1),k));return g}
function txt(c,s,x,y,sz,f,st,w=14,al='center'){c.font=`700 ${sz}px AptosD`;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';if(st){c.strokeStyle=st;c.lineWidth=w;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
function label(c,s,x,y,sz,bg,fg='#fff',p=1,rot=0){at(c,x,y,p,rot,()=>{c.font=`700 ${sz}px AptosD`;const w=c.measureText(s).width+sz*1.1;rr(c,-w/2,-sz*.78,w,sz*1.56,sz*.5,bg,'#fff',sz*.12);txt(c,s,0,sz*.04,sz,fg)})}
function cam(c,z,x,y,r,f){c.save();c.translate(W/2,H/2);c.rotate(r||0);c.scale(z,z);c.translate(-x,-y);f();c.restore()}

function zm(c,z,x,y,f){c.save();c.translate(x,y);c.scale(z,z);c.translate(-x,-y);f();c.restore()}
// ---------- backgrounds ----------
function burst(c,a,b,x,y,n,rot){c.fillStyle=a;c.fillRect(-400,-400,W+800,H+800);c.fillStyle=b;for(let i=0;i<n;i++){const q=rot+i*TAU/n;c.beginPath();c.moveTo(x,y);c.lineTo(x+2600*cos(q),y+2600*sin(q));c.lineTo(x+2600*cos(q+Math.PI/n),y+2600*sin(q+Math.PI/n));c.fill()}}
function bg(c,...cs){c.fillStyle=lg(c,0,H,...cs);c.fillRect(-400,-400,W+800,H+800)}
function dots(c,t,col,sp=90,r=14,a=.25){c.save();c.globalAlpha*=a;c.fillStyle=col;for(let y=-1;y<H/sp+2;y++)for(let x=-1;x<W/sp+2;x++){c.beginPath();c.arc(x*sp+(y%2?sp/2:0)+(t*20)%sp,y*sp-(t*20)%sp,r*(1-y*sp/H*.7),0,TAU);c.fill()}c.restore()}
function blobs(c,t,cols,n=7){for(let i=0;i<n;i++){const x=rnd(i)*W+sin(t*.5+i)*50,y=rnd(i+40)*H+cos(t*.4+i*2)*60,r=170+rnd(i+9)*180;c.fillStyle=rg(c,x,y,r,cols[i%cols.length],cols[i%cols.length].slice(0,7)+'00');c.fillRect(x-r,y-r,2*r,2*r)}}
function floor(c,y,col,line='#ffffff55'){c.fillStyle=col;c.fillRect(-400,y,W+800,H);c.fillStyle=line;c.fillRect(-400,y,W+800,10)}
function shadow(c,x,y,w,a=.25){ell(c,x,y,w,w*.13,`rgba(10,20,50,${a})`)}
function spark(c,x,y,s,col='#fff',r=0){at(c,x,y,s,r,()=>{c.beginPath();for(let i=0;i<8;i++){const q=i*TAU/8,l=i%2?.18:1;c.lineTo(cos(q)*l,sin(q)*l)}c.closePath();c.fillStyle=col;c.fill()})}
function confetti(c,t,n=60){const C=['#ffd60a','#2f80ff','#ff8c1a','#9b5cff','#2ecc71','#fff'];for(let i=0;i<n;i++){const y=((rnd(i)*H+t*(260+rnd(i+3)*260))%(H+100))-50,x=rnd(i+70)*W+sin(t*2+i)*40;at(c,x,y,[1,cos(t*6+i)],t*2+i,()=>{c.fillStyle=C[i%6];c.fillRect(-11,-16,22,32)})}}
function ring(c,x,y,p,col,R=500){if(p<=0||p>=1)return;c.save();c.globalAlpha*=1-p;c.beginPath();c.arc(x,y,R*eo(p),0,TAU);c.strokeStyle=col;c.lineWidth=50*(1-p)+4;c.stroke();c.restore()}
function speed(c,t,x,y,col='#fff',n=40){c.save();c.globalAlpha*=.55;for(let i=0;i<n;i++){const q=i*TAU/n+rnd(i+Math.floor(t*15))*.15,a=620+rnd(i*3+Math.floor(t*15))*260;c.beginPath();c.moveTo(x+cos(q-.012)*1700,y+sin(q-.012)*1700);c.lineTo(x+cos(q)*a,y+sin(q)*a);c.lineTo(x+cos(q+.012)*1700,y+sin(q+.012)*1700);c.fillStyle=col;c.fill()}c.restore()}

// ---------- props (origin-centred) ----------
function dumbbell(c,col='#2f80ff'){rr(c,-90,-13,180,26,10,'#cfd8e6',INK,7);for(const s of[-1,1]){rr(c,s*78-18,-52,36,104,12,col,INK,8);rr(c,s*112-15,-36,30,72,10,col,INK,8);c.fillStyle='#ffffff66';c.fillRect(s*78-9,-38,8,50)}}
function egg(c){c.beginPath();c.moveTo(0,-62);c.bezierCurveTo(42,-62,56,2,52,24);c.bezierCurveTo(46,66,-46,66,-52,24);c.bezierCurveTo(-56,2,-42,-62,0,-62);fs(c,'#fff6e6',INK,8);ell(c,-18,-14,9,20,'#fff',null,0,.4)}
function eggcut(c){ell(c,0,0,74,56,'#fff',INK,8);circ(c,4,0,30,'#ffc21a');circ(c,-5,-9,8,'#fff3b0')}
function chicken(c){c.save();c.rotate(.6);rr(c,-15,40,30,86,14,'#fff6e6',INK,8);circ(c,-14,126,19,'#fff6e6',INK,8);circ(c,14,126,19,'#fff6e6',INK,8);rr(c,-10,50,20,70,10,'#fff6e6');c.beginPath();c.moveTo(-22,64);c.bezierCurveTo(-96,20,-86,-96,0,-100);c.bezierCurveTo(86,-96,96,20,22,64);c.closePath();fs(c,'#f08a24',INK,8);c.beginPath();c.arc(-8,-28,46,2.8,4.4);fs(c,null,'#ffd08a',12);c.restore()}
function milk(c){poly(c,[[-46,-46],[46,-46],[46,90],[-46,90]],'#fff',INK,8);poly(c,[[-46,-46],[-26,-90],[26,-90],[46,-46]],'#2f80ff',INK,8);rr(c,-26,-112,52,24,6,'#fff',INK,8);c.fillStyle='#2f80ff';c.fillRect(-42,40,84,46);txt(c,'SUSU',0,4,32,'#2f80ff')}
function broccoli(c){rr(c,-16,10,32,66,12,'#9ad16b',INK,7);for(const q of[[-36,-6,32],[36,-6,32],[0,-34,42]])circ(c,q[0],q[1],q[2],'#2eb35c',INK,7);circ(c,0,-4,28,'#2eb35c')}
function rice(c){c.beginPath();c.arc(0,0,54,Math.PI,0);c.closePath();fs(c,'#fff',INK,7);c.beginPath();c.moveTo(-66,0);c.lineTo(66,0);c.quadraticCurveTo(60,58,0,58);c.quadraticCurveTo(-60,58,-66,0);fs(c,'#ff8c1a',INK,7)}
function phone(c,t){rr(c,-36,-62,72,124,14,'#22304f',INK,7);rr(c,-27,-50,54,100,6,'#7cc7ff');const o=(t*160)%60;c.save();c.beginPath();c.rect(-27,-50,54,100);c.clip();for(let i=-1;i<3;i++){rr(c,-21,-44+i*60-o+30,42,44,6,['#ff5d8f','#ffd60a','#9b5cff'][(i+3+Math.floor(t*160/60))%3])}c.restore()}
function heart(c,col='#ff3d71'){c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-60,-10,-34,-54,0,-22);c.bezierCurveTo(34,-54,60,-10,0,30);fs(c,col,'#fff',6)}
function trophy(c){c.beginPath();c.arc(-52,-40,28,0,TAU);fs(c,null,INK,24);fs(c,null,'#ffc21a',11);c.beginPath();c.arc(52,-40,28,0,TAU);fs(c,null,INK,24);fs(c,null,'#ffc21a',11);c.beginPath();c.moveTo(-56,-86);c.lineTo(56,-86);c.quadraticCurveTo(52,20,0,26);c.quadraticCurveTo(-52,20,-56,-86);fs(c,'#ffd60a',INK,8);rr(c,-10,24,20,36,4,'#ffc21a',INK,7);rr(c,-46,58,92,32,8,'#7a4a24',INK,8);spark(c,0,-38,34,'#fff')}
function shaker(c,liq='#7a4a24',fill=.7){c.beginPath();c.moveTo(-52,-60);c.lineTo(52,-60);c.lineTo(42,96);c.lineTo(-42,96);c.closePath();fs(c,'#dff0ffee',INK,8);c.save();c.clip();c.fillStyle=liq;c.fillRect(-60,96-150*fill,120,160);c.restore();c.beginPath();c.moveTo(-52,-60);c.lineTo(52,-60);c.lineTo(42,96);c.lineTo(-42,96);c.closePath();fs(c,null,INK,8);rr(c,-60,-96,120,40,10,'#2f80ff',INK,8);rr(c,-8,-124,46,32,8,'#ffd60a',INK,7);c.fillStyle='#ffffff88';c.fillRect(-32,-40,10,104)}
// tall shake glass. kind: 'choc' | 'coffee'
function glass(c,kind,t=0){const ch=kind==='choc';const path=()=>{c.beginPath();c.moveTo(-88,-170);c.lineTo(88,-170);c.lineTo(66,180);c.quadraticCurveTo(0,200,-66,180);c.closePath()};
 // straw
 c.save();c.rotate(.13);rr(c,18,-300,26,300,10,ch?'#ffd60a':'#2f80ff',INK,7);c.restore();
 path();c.fillStyle='#ffffff55';c.fill();c.save();path();c.clip();c.fillStyle=ch?lg(c,-150,190,'#8a5230','#5b2f17','#3f1f0e'):lg(c,-140,190,'#f0d9b5','#c48b52','#6f3f1e');c.fillRect(-100,-132,200,340);
 // swirls
 c.globalAlpha=.55;for(let i=0;i<4;i++){c.beginPath();for(let x=-100;x<=100;x+=10)c.lineTo(x,-70+i*66+sin(x*.04+t*1.5+i*1.7)*20);fs(c,null,ch?'#b9794a':'#fbeeda',ch?9:13)}c.globalAlpha=1;
 if(!ch)for(let i=0;i<5;i++)at(c,-46+(i%3)*44+sin(t+i)*4,-100+Math.floor(i/3)*62+cos(t*1.3+i)*5,1,.3+i*.9,()=>{rr(c,-23,-23,46,46,10,'#ffffff77','#ffffffcc',5)});
 c.restore();path();fs(c,null,INK,9);c.globalAlpha*=.6;ln(c,[[-64,-90],[-52,110]],'#fff',12);c.globalAlpha/=.6;
 if(ch){c.beginPath();c.moveTo(-96,-160);c.bezierCurveTo(-110,-220,-50,-240,-40,-225);c.bezierCurveTo(-30,-280,40,-280,46,-228);c.bezierCurveTo(90,-240,112,-200,96,-160);c.closePath();fs(c,'#fff4e4',INK,9);ln(c,[[-60,-196],[-30,-214],[0,-190],[32,-216],[62,-190]],'#5b2f17',10)}
 else{c.beginPath();c.ellipse(0,-166,92,24,0,0,TAU);fs(c,'#f7e6cb',INK,9);for(let i=0;i<3;i++)at(c,-34+i*32,-168,.42,i,bean)}}
function choco(c){rr(c,-52,-52,104,104,12,'#5b2f17',INK,8);rr(c,-36,-36,72,72,8,'#7a4425');ln(c,[[-34,34],[-34,-34],[34,-34]],'#a5673d',8)}
function bean(c){ell(c,0,0,34,48,'#6b3b1c',INK,7);c.beginPath();c.moveTo(0,-44);c.bezierCurveTo(24,-14,-24,14,0,44);fs(c,null,'#32180a',8);ell(c,-16,-14,5,13,'#a5693c')}
function cart(c,t=0){ln(c,[[-170,-120],[-120,-120],[-70,70],[110,70]],INK,34);poly(c,[[-112,-92],[150,-92],[112,36],[-78,36]],'#ffd60a',INK,11);c.save();poly(c,[[-112,-92],[150,-92],[112,36],[-78,36]],null,null);c.clip();for(let i=0;i<5;i++)ln(c,[[-60+i*46,-100],[-44+i*36,46]],'#d99a00',7);ln(c,[[-120,-30],[150,-30]],'#d99a00',7);c.restore();poly(c,[[-112,-92],[150,-92],[112,36],[-78,36]],null,INK,11);ln(c,[[-170,-120],[-120,-120],[-70,70],[110,70]],'#ffb300',15);for(const x of[-46,86]){circ(c,x,112,26,INK);circ(c,x,112,10,'#fff');const a=t*6;ln(c,[[x,112],[x+17*cos(a),112+17*sin(a)]],'#fff',5)}}
function podium(c,w,col='#ffd60a',col2='#d99a00'){c.beginPath();c.moveTo(-w,0);c.lineTo(-w,70);c.ellipse(0,70,w,w*.16,0,Math.PI,0,true);c.lineTo(w,0);fs(c,col2);ell(c,0,0,w,w*.16,col,'#ffffffaa',6)}
function check(c,p,col='#2ecc71'){circ(c,0,0,46,col,'#fff',9);c.save();c.beginPath();c.rect(-40,-40,80*p,80);c.clip();ln(c,[[-20,2],[-5,18],[22,-16]],'#fff',13);c.restore()}
function bubble(c,w,h,dir=-1){for(const q of[[dir*w*.42,h*.68,26],[dir*w*.56,h*.9,15]])circ(c,q[0],q[1],q[2],'#fff',INK,7);const b=[[-.3,-.2,.34],[.05,-.3,.38],[.34,-.1,.32],[.2,.2,.32],[-.15,.22,.34],[-.38,.1,.28]];for(const q of b)circ(c,q[0]*w,q[1]*h,q[2]*h,'#fff',INK,16);for(const q of b)circ(c,q[0]*w,q[1]*h,q[2]*h,'#fff')}
function arrow(c,col='#ffd60a'){poly(c,[[-26,-90],[26,-90],[26,10],[66,10],[0,90],[-66,10],[-26,10]],col,INK,10)}
function sweat(c){c.beginPath();c.moveTo(0,-30);c.bezierCurveTo(26,6,20,26,0,26);c.bezierCurveTo(-20,26,-26,6,0,-30);fs(c,'#5cc8ff','#fff',5)}
function note(c){ell(c,-14,24,17,13,INK,null,0,-.3);ln(c,[[1,20],[1,-40],[26,-28]],INK,9)}
let BOT;
// bottle: bottom-centre at origin, h px tall, shine 0..1 sweep
let _b;
function bottle(c,h,shine=-1,glow='#ffffff'){const w=h*BOT.width/BOT.height;if(glow){c.fillStyle=rg(c,0,-h*.5,h*.78,glow+'dd',glow+'55',glow+'00');c.fillRect(-h,-h*1.4,2*h,1.9*h)}ell(c,0,-h*.012,w*.52,h*.045,'rgba(5,10,30,.45)');c.drawImage(BOT,-w/2,-h,w,h);
 if(shine>0&&shine<1){_b=_b||new OffscreenCanvas(BOT.width,BOT.height);const g=_b.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,_b.width,_b.height);g.drawImage(BOT,0,0);g.globalCompositeOperation='source-in';const x=L(-500,BOT.width+500,shine),q=g.createLinearGradient(x-130,0,x+130,90);q.addColorStop(0,'#fff0');q.addColorStop(.5,'#ffffff88');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,_b.width,_b.height);c.drawImage(_b,-w/2,-h,w,h)}}

// ---------- stickman ----------
function ik(a,b,l1,l2,s){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,m=l1+l2-1;if(d>m){dx*=m/d;dy*=m/d;d=m}const e=[a[0]+dx,a[1]+dy],q=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),g=Math.atan2(dy,dx)+s*q;return[[a[0]+l1*cos(g),a[1]+l1*sin(g)],e]}
const STAND={hip:[0,-322],lean:0,tilt:0,hl:[-95,-330],hr:[95,-330],fl:[-52,0],fr:[52,0],el:1,er:-1,kl:1,kr:-1};
function man(c,p,f={},t=0,opt={}){p={...STAND,...p};const T=215,R=98,lw=opt.lw||30;
 const up=[sin(p.lean),-cos(p.lean)],nk=[p.hip[0]+up[0]*T,p.hip[1]+up[1]*T],sh=[nk[0]-up[0]*22,nk[1]-up[1]*22];
 const hd=[nk[0]+sin(p.lean+p.tilt)*(R-2),nk[1]-cos(p.lean+p.tilt)*(R-2)];
 const A=ik(sh,p.hl,118,112,p.el),B=ik(sh,p.hr,118,112,p.er),C=ik(p.hip,p.fl,166,162,p.kl),D=ik(p.hip,p.fr,166,162,p.kr);
 const segs=[[p.hip,...C],[p.hip,...D],[p.hip,nk],[sh,...A],[sh,...B]];
 const shoe=(e,dir)=>{c.save();c.translate(...e);c.scale(dir,1);c.beginPath();c.moveTo(-22,-24);c.lineTo(16,-24);c.bezierCurveTo(28,-8,58,-8,58,12);c.lineTo(-22,12);c.closePath();fs(c,opt.shoe||'#ff8c1a',INK,8);c.fillStyle='#fff';c.fillRect(-19,4,73,7);c.restore()};
 for(const s of segs)ln(c,s,'#fff',lw+18);circ(c,...hd,R+12,'#fff');
 if(opt.behind)opt.behind(c,{A,B,hd,nk});
 for(const s of segs)ln(c,s,INK,lw);
 shoe(C[1],p.dl||p.dir||(p.fl[0]<p.fr[0]?-1:1));shoe(D[1],p.dr||p.dir||1);
 for(const e of[A[1],B[1]])circ(c,...e,21,'#fff',INK,9);
 // wristbands
 for(const q of[A,B]){const m=[L(q[0][0],q[1][0],.72),L(q[0][1],q[1][1],.72)],g=[L(q[0][0],q[1][0],.6),L(q[0][1],q[1][1],.6)];ln(c,[g,m],'#2f80ff',lw+4)}
 at(c,hd[0],hd[1],1,p.lean*.6+p.tilt,()=>head(c,f,t,R));
 return{hl:A[1],hr:B[1],hd,nk,sh}}
function head(c,f,t,R){const lx=(f.look||[0,0])[0]*22,ly=(f.look||[0,0])[1]*16;
 circ(c,0,0,R,f.skin||'#fff',INK,13);
 c.save();c.beginPath();c.arc(0,0,R-5,0,TAU);c.clip();c.fillStyle='#ff8c1a';c.beginPath();c.moveTo(-R,-52);c.quadraticCurveTo(lx,-34,R,-52);c.lineTo(R,-78);c.quadraticCurveTo(lx,-62,-R,-78);c.fill();c.fillStyle='#fff';c.fillRect(-R,-60,2*R,4);c.fillStyle='rgba(20,33,61,.08)';c.beginPath();c.arc(-18,-16,R*1.05,0,TAU);c.rect(R*2,-R*2,-R*4,R*4);c.fill('evenodd');c.restore();
 // hair tuft
 ln(c,[[-16,-R],[-24,-R-26]],INK,9);ln(c,[[2,-R],[4,-R-34]],INK,9);ln(c,[[18,-R+2],[30,-R-22]],INK,9);
 const e=f.eyes||'normal',ex=34,ey=-12+ly;const bl=(t%2.7)<.1&&(e==='normal'||e==='big');
 for(const s of[-1,1]){const x=s*ex+lx;
  if(bl||e==='closed'){c.beginPath();c.arc(x,ey-4,15,.2,Math.PI-.2);fs(c,null,INK,8)}
  else if(e==='happy'){c.beginPath();c.arc(x,ey+8,16,Math.PI+.15,-.15);fs(c,null,INK,9)}
  else if(e==='squint')ln(c,[[x+s*13,ey-13],[x-s*13,ey],[x+s*13,ey+13]],INK,9);
  else if(e==='big'){circ(c,x,ey,27,'#fff',INK,7);circ(c,x+(f.look||[0,0])[0]*12,ey+(f.look||[0,0])[1]*12,f.pup||12,INK);circ(c,x+(f.look||[0,0])[0]*12-4,ey-5,4,'#fff')}
  else if(e==='star')at(c,x,ey,1+.12*sin(t*14),0,()=>{c.beginPath();for(let i=0;i<10;i++){const q=-Math.PI/2+i*TAU/10,l=i%2?12:28;c.lineTo(cos(q)*l,sin(q)*l)}c.closePath();fs(c,'#ffc21a',INK,6)})
  else if(e==='half'){ell(c,x,ey,14,16,INK);c.fillStyle=f.skin||'#fff';c.fillRect(x-20,ey-20,40,18);ln(c,[[x-18,ey-2],[x+18,ey-2]],INK,8)}
  else if(e==='x'){ln(c,[[x-13,ey-13],[x+13,ey+13]],INK,9);ln(c,[[x+13,ey-13],[x-13,ey+13]],INK,9)}
  else{ell(c,x,ey,12,17,INK);circ(c,x-4,ey-7,4.5,'#fff')}
  if(f.brow!=null&&e!=='star'){const b=f.brow,y=ey-(e==='big'?42:33)-(f.bh||0)*(f.skew?(s>0?1:-.2):1);ln(c,[[x-s*17,y+b*13],[x+s*17,y-b*13]],INK,10)}
  if(f.cheek)ell(c,x+s*16,ey+32,15,9,'#ff8fa355')}
 const my=36+ly*.7,m=f.mouth||'smile';c.save();c.translate(lx,my);
 if(m==='smile'){c.beginPath();c.arc(0,-10,25,.35,Math.PI-.35);fs(c,null,INK,9)}
 else if(m==='grin'||m==='talk'){const o=m==='talk'?.45+.55*Math.abs(sin(t*11)):1;c.beginPath();c.moveTo(-32,-9);c.quadraticCurveTo(0,-4,32,-9);c.bezierCurveTo(30,8+36*o,-30,8+36*o,-32,-9);c.closePath();fs(c,'#7a1230',INK,8);c.save();c.clip();ell(c,0,10+26*o,20,13,'#ff6b81');c.fillStyle='#fff';c.fillRect(-32,-12,64,13);c.restore()}
 else if(m==='flat')ln(c,[[-20,2],[20,2]],INK,9);
 else if(m==='smirk'){c.beginPath();c.moveTo(-18,6);c.quadraticCurveTo(10,10,26,-9);fs(c,null,INK,9)}
 else if(m==='o')ell(c,0,4,13,17,'#7a1230',INK,8);
 else if(m==='whistle')circ(c,6,2,8,'#7a1230',INK,7);
 else if(m==='grit'){rr(c,-34,-13,68,32,12,'#fff',INK,8);ln(c,[[-30,3],[30,3]],INK,5);for(const x of[-15,0,15])ln(c,[[x,-9],[x,15]],INK,5)}
 else if(m==='wobble'){c.beginPath();for(let x=-28;x<=28;x+=4)c.lineTo(x,4+sin(x*.35+t*20)*5);fs(c,null,INK,9)}
 else if(m==='tongue'){c.beginPath();c.moveTo(-28,-6);c.lineTo(28,-6);c.quadraticCurveTo(24,28,0,28);c.quadraticCurveTo(-24,28,-28,-6);fs(c,'#7a1230',INK,8);rr(c,-2,8,26,44+5*sin(t*9),13,'#ff6b81',INK,7)}
 else if(m==='lick'){c.beginPath();c.arc(0,-10,27,.25,Math.PI-.25);fs(c,null,INK,9);at(c,20,6,1,-.6+sin(t*10)*.25,()=>rr(c,-9,-2,20,28,10,'#ff6b81',INK,6))}
 c.restore();
 if(f.shades){rr(c,-62+lx,-36+ly,56,38,12,INK);rr(c,6+lx,-36+ly,56,38,12,INK);ln(c,[[-90,-26],[90,-26]],INK,9);ln(c,[[-50+lx,-10+ly],[-36+lx,-28+ly]],'#7cc7ff',7);ln(c,[[18+lx,-10+ly],[32+lx,-28+ly]],'#7cc7ff',7)}
 if(f.glasses){circ(c,-ex+lx,ey,31,'#ffffff33','#9b5cff',8);circ(c,ex+lx,ey,31,'#ffffff33','#9b5cff',8);ln(c,[[-5+lx,ey],[5+lx,ey]],'#9b5cff',8)}
 if(f.sweat)for(let i=0;i<4;i++){const q=(t*1.4+i*.25)%1,s=i%2?1:-1;c.globalAlpha=1-q;at(c,s*(R+10+q*80),-40-60*sin(q*3)+q*60,.7,s*.5,sweat);c.globalAlpha=1}}
