// ---------- basics ----------
const W=1080,H=1920,G=1230,SPEED=1.08,END=64.7;
const cv=document.getElementById('c');cv.width=W;cv.height=H;const g=cv.getContext('2d');
const INK='#151B3F';let BGK='';
const P={blue:'#2377FF',blueD:'#1447C8',sky:'#8CCBFF',white:'#FFFFFF',red:'#FF3347',redD:'#B3152E',orange:'#FF8A14',yellow:'#FFCB05',purple:'#8A3FF0',purpleD:'#3C1191',green:'#22BD6A',greenD:'#0B7A42',pink:'#FF6FA8',navy:'#10247A'};
let T=0;
const PI=Math.PI,TAU=PI*2,rad=d=>d*PI/180,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor;
const cl=(v,a=0,b=1)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const eo=t=>1-Math.pow(1-t,3),ei=t=>t*t*t,eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const back=t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const ela=t=>t<=0?0:t>=1?1:Math.pow(2,-9*t)*sin((t*9-.75)*TAU/3)+1;
const pr=(u,a,b,e=eo)=>e(cl((u-a)/(b-a)));
const at=t0=>(T-t0)/SPEED;                    // real seconds since a voice-over timestamp
const pop=(t0,d=.3)=>at(t0)<0?0:back(cl(at(t0)/d));
const rnd=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)};
const mix=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return 'rgb('+A.map((v,i)=>Math.round(lerp(v,B[i],cl(t)))).join(',')+')'};
function at2(x,y,s,r,f,sy){g.save();g.translate(x,y);if(r)g.rotate(r);g.scale(s,sy===undefined?s:sy);f();g.restore()}
function fill(c){g.fillStyle=c;g.fill()} function ol(w=8,c=INK){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function rr(x,y,w,h,r,c,o=8,oc){g.beginPath();g.roundRect(x,y,w,h,r);if(c)fill(c);if(o)ol(o,oc)}
function circ(x,y,r,c,o=8,oc){g.beginPath();g.arc(x,y,max(0,r),0,TAU);if(c)fill(c);if(o)ol(o,oc)}
function ell(x,y,a,b,c,o=8,rot=0){g.beginPath();g.ellipse(x,y,max(0,a),max(0,b),rot,0,TAU);if(c)fill(c);if(o)ol(o)}
function poly(p,c,o=8,close=true){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(close)g.closePath();if(c)fill(c);if(o)ol(o)}
function line(p,w,c){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function limb(p,w,c){line(p,w+13,INK);line(p,w,c)}
function tex(){const q=g.createRadialGradient(540,760,80,540,860,1300);q.addColorStop(0,'rgba(255,255,255,.26)');q.addColorStop(.45,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(10,8,60,.34)');g.fillStyle=q;g.fillRect(-900,-900,W+1800,H+1800);g.fillStyle='rgba(255,255,255,.07)';for(let y=0;y<24;y++)for(let x=0;x<16;x++)g.fillRect(x*72+(y%2)*36-20,y*82,11,11)}
function grad(a,b,y0=0,y1=H){const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(-900,-900,W+1800,H+1800);tex();BGK='g'}
function rays(cx,cy,n,a,b,rot){rect(-900,-900,W+1800,H+1800,a);g.globalAlpha=.6;g.fillStyle=b;for(let i=0;i<n;i++){const q=rot*.5+i*TAU/n;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+cos(q)*3200,cy+sin(q)*3200);g.lineTo(cx+cos(q+PI/n)*3200,cy+sin(q+PI/n)*3200);g.fill()}g.globalAlpha=1;tex();BGK='r'}
function dots(c,sp,f){g.fillStyle=c;for(let y=0;y*sp<H+sp;y++)for(let x=0;x*sp<W+sp;x++){const r=f(x*sp,y*sp);if(r>.6){g.beginPath();g.arc(x*sp+(y%2)*sp/2,y*sp,r,0,TAU);g.fill()}}}
function star(x,y,r,c,rot=0,n=5,k=.45,o=7){const p=[];for(let i=0;i<n*2;i++){const q=rot-PI/2+i*PI/n,R=i%2?r*k:r;p.push([x+cos(q)*R,y+sin(q)*R])}poly(p,c,o)}
function burst(x,y,r,c,rot=0,o=10){star(x,y,r,c,rot,14,.74,o)}
function spark(x,y,r,c='#fff'){star(x,y,r,c,0,4,.28,0)}
function heart(x,y,s,c,o=7){at2(x,y,s,0,()=>{g.beginPath();g.moveTo(0,12);g.bezierCurveTo(-34,-10,-16,-36,0,-16);g.bezierCurveTo(16,-36,34,-10,0,12);fill(c);if(o)ol(o/max(s,.1))})}
function speed(n,c,u,dir=-1){for(let i=0;i<n;i++){const y=rnd(i)*H,l=200+rnd(i+50)*500,v=2600+rnd(i+9)*2200;let x=((rnd(i+3)*2000+u*v)%(W+900));x=dir<0?W-x+450:x-450;line([[x,y],[x+l,y]],4+rnd(i+7)*9,c)}}
function confetti(u,n=70,x0=540,y0=700){if(u<0)return;const cs=[P.blue,P.red,P.yellow,P.green,P.purple,P.orange,'#fff'];for(let i=0;i<n;i++){const a=rnd(i)*TAU,v=500+rnd(i+20)*1300;const x=x0+cos(a)*v*(1-Math.exp(-2*u))*.7,y=y0+sin(a)*v*(1-Math.exp(-2*u))*.7+520*u*u;at2(x,y,1,u*6+i,()=>rect(-13,-8*cos(u*9+i),26,16*cos(u*9+i),cs[i%7]))}}
function coin(x,y,r,a){at2(x,y,1,0,()=>{const k=max(.15,abs(cos(a)));ell(0,0,r*k,r,P.yellow,7);if(k>.4)txt('RM',0,0,r*.75*k,'#B46A00')})}
// ---------- text ----------
let FF='VideoFont';
function txt(s,x,y,sz,c='#fff',o={}){g.save();g.translate(x,y);if(o.r)g.rotate(o.r);const k=o.s===undefined?1:o.s;if(k<=0.01){g.restore();return}g.scale(k,k);g.font=`900 ${sz}px ${FF}`;g.textAlign=o.al||'center';g.textBaseline='middle';try{g.letterSpacing=(o.ls||-.012*sz)+'px'}catch(e){}g.lineJoin='round';if(o.max){const w=g.measureText(s).width;if(w>o.max)g.scale(o.max/w,o.max/w)}
 if(o.sh){g.fillStyle=o.shc||INK;g.strokeStyle=o.shc||INK;g.lineWidth=(o.w||sz*.2);g.strokeText(s,o.sh,o.sh);}
 if(o.w!==0&&o.st){g.strokeStyle=o.st;g.lineWidth=o.w||sz*.2;g.strokeText(s,0,0)}g.fillStyle=c;g.fillText(s,0,0);g.restore()}
const big=(s,x,y,sz,c,k=1,r=0,m=980)=>txt(s,x,y,sz,c,{st:INK,sh:sz*.07,s:k,r,max:m});
function tag(s,x,y,sz,bg,fg,k=1,r=0){if(k<=.01)return;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);g.font=`900 ${sz}px ${FF}`;try{g.letterSpacing='0px'}catch(e){}const w=g.measureText(s).width+sz*1.1;rr(-w/2+8,-sz*.78+10,w,sz*1.56,sz*.4,INK,0);rr(-w/2,-sz*.78,w,sz*1.56,sz*.4,bg,8);txt(s,0,sz*.04,sz,fg);g.restore()}
// ---------- stickman rig ----------
function ik(a,b,l1,l2,bend){let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.001;const m=l1+l2-.5;if(d>m){b=[a[0]+dx/d*m,a[1]+dy/d*m];dx=b[0]-a[0];dy=b[1]-a[1];d=m}
 const q=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),t=Math.atan2(dy,dx)+q*bend;return[a,[a[0]+cos(t)*l1,a[1]+sin(t)*l1],b]}
const BLUE={c:P.blue,hair:1};
const RED={c:P.red,hair:1};
const other=(c,shirt,o={})=>Object.assign({c:c[0]=='#'&&c=='#F2F4FF'?P.yellow:c,hair:1},o,{short:0,num:o.num});
const BH=()=>{}; 
function face(c,f,dark){ // f:{e,m,b,l:[x,y],sweat,blush}
 const l=f.l||[0,0],X=l[0]*16,Y=l[1]*12-4,e=f.e||'n',bl=(T*1.0+(f.bo||0))%2.7<.11&&e=='n';
 for(const s of[-1,1]){const x=X+s*22;
  if(f.glass){continue}
  if(e=='happy'||bl){g.beginPath();g.arc(x,Y+4,12,PI*1.1,PI*1.9);ol(8);continue}
  if(e=='closed'){g.beginPath();g.arc(x,Y-4,12,PI*.1,PI*.9);ol(8);continue}
  if(e=='x'){line([[x-10,Y-10],[x+10,Y+10]],8,INK);line([[x+10,Y-10],[x-10,Y+10]],8,INK);continue}
  if(e=='heart'){heart(x,Y+6,1.05+.15*sin(T*14),'#FF2D6F',4);continue}
  if(e=='star'){star(x,Y,21,P.yellow,T*3,5,.45,5);continue}
  if(c=='#fff'&&e=='n'){ell(x+l[0]*3,Y,10,15,INK,0);circ(x+l[0]*3+3,Y-6,4,'#fff',0);continue}
  const R=e=='wide'?[21,24]:[15,19];ell(x,Y,R[0],R[1],'#fff',5);
  const pr_=e=='wide'?6:9;circ(x+l[0]*6,Y+l[1]*7+2,pr_,INK,0);circ(x+l[0]*6+3,Y+l[1]*7-2,3,'#fff',0);
  if(e=='sleepy'){g.save();g.beginPath();g.ellipse(x,Y,R[0]+1,R[1]+1,0,0,TAU);g.clip();rect(x-30,Y-30,60,30+4*sin(T*3),c);line([[x-20,Y+4*sin(T*3)],[x+20,Y+4*sin(T*3)]],6,INK);g.restore()}
  }
 if(f.b!==undefined)for(const s of[-1,1]){const x=X+s*23,y=Y-32-(f.bu||0);line([[x-13,y+f.b*s*9],[x+13,y-f.b*s*9]],9,INK)}
 if(f.glass){rr(X-46,Y-16,42,30,10,INK,0);rr(X+4,Y-16,42,30,10,INK,0);line([[X-10,Y-8],[X+10,Y-8]],8,INK);line([[X-36,Y-6],[X-26,Y-10]],5,'#fff');line([[X+14,Y-6],[X+24,Y-10]],5,'#fff')}
 if(f.blush||c=='#fff'){g.globalAlpha=.42;ell(X-38,Y+24,11,7,'#FF5C86',0);ell(X+38,Y+24,11,7,'#FF5C86',0);g.globalAlpha=1}
 const m=f.m||'smile',mx=X*1.15,my=Y+31;g.beginPath();
 if(m=='smile'){g.arc(mx,my-9,15,PI*.12,PI*.88);ol(8)}
 else if(m=='grin'){g.moveTo(mx-22,my-9);g.quadraticCurveTo(mx,my-4,mx+22,my-9);g.quadraticCurveTo(mx+18,my+19,mx,my+19);g.quadraticCurveTo(mx-18,my+19,mx-22,my-9);fill('#7A0F2B');ol(6);g.save();g.clip();ell(mx,my+19,13,9,'#FF6B8A',0);rect(mx-22,my-10,44,8,'#fff');g.restore()}
 else if(m=='o'){const k=1+.12*sin(T*20);ell(mx,my+2,10*k,13*k,'#7A0F2B',6)}
 else if(m=='flat'){line([[mx-13,my],[mx+13,my]],8,INK)}
 else if(m=='sad'){g.arc(mx,my+13,14,PI*1.15,PI*1.85);ol(8)}
 else if(m=='teeth'){rr(mx-22,my-9,44,20,8,'#fff',6);line([[mx-9,my-8],[mx-9,my+10]],4,INK);line([[mx+9,my-8],[mx+9,my+10]],4,INK);line([[mx-20,my+1],[mx+20,my+1]],4,INK)}
 else if(m=='wob'){g.moveTo(mx-20,my);for(let i=0;i<=8;i++)g.lineTo(mx-20+i*5,my+(i%2?6:-5)*(1+.3*sin(T*30)));ol(7)}
 else if(m=='jaw'){const h=f.jaw||60;rr(mx-20,my-10,40,h,18,'#7A0F2B',7);ell(mx,my+h-24,13,10,'#FF6B8A',0)}
 else if(m=='talk'){const k=.35+.65*abs(sin(T*13));ell(mx,my+2,17,15*k,'#7A0F2B',6)}
 if(f.sweat)for(let i=0;i<4;i++){const q=(T*1.6+i*.25)%1,s=i%2?1:-1;g.globalAlpha=1-q;const dx=s*(58+q*46),dy=-38+q*q*70-(i>1?22:0);ell(dx,dy,8,12,'#BFF0FF',4);g.globalAlpha=1}
}
function headart(S,f){circ(0,0,62,'#fff',11);g.save();g.beginPath();g.arc(0,0,57,0,TAU);g.clip();g.globalAlpha=.10;g.beginPath();g.arc(-14,-14,66,0,TAU);g.rect(80,-80,-160,160);g.fillStyle='#20307A';g.fill('evenodd');g.globalAlpha=1;
 if(!S.sleep)for(const k of[0,1]){g.beginPath();g.moveTo(-64,-24-k*13);g.quadraticCurveTo(0,-44-k*13,64,-24-k*13);g.strokeStyle=S.c;g.lineWidth=8;g.stroke()}
 if(S.mask)rect(-70,-26,140,40,S.mask=='#FFCB05'?S.mask:'#4A57A8');g.restore();
 if(S.sleep){const q=sin(T*5)*8;poly([[-58,-26],[58,-26],[80,-96+q]],S.sleep,8);rr(-64,-38,128,24,12,'#fff',7);circ(82,-98+q,17,'#fff',7)}
 face('#fff',f)}
// pose: hx,hy hip; tor lean deg; hl,hr hands (relative to shoulder unless abs); fl,fr feet; el,er elbow bends; kl,kr knee bends
function man(x,y,s,S,p={},o={}){
 const q=Object.assign({hx:0,hy:-196,tor:0,hl:[-46,118],hr:[46,118],fl:[-34,-8],fr:[34,-8],el:1,er:-1,kl:1,kr:-1,hd:0,f:{}},p);
 g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.scale(o.flip?-s:s,(o.sy||1)*s);
 const t=rad(q.tor),nk=[q.hx+sin(t)*128,q.hy-cos(t)*128],sh=[q.hx+sin(t)*112,q.hy-cos(t)*112],hip=[q.hx,q.hy];
 const ht=rad(q.tor+q.hd),hc=[nk[0]+sin(ht)*60,nk[1]-cos(ht)*60],A=q.abs,w=S.buff?48:25;
 const sw=S.buff?74:0,px=cos(t),py=sin(t),sl=[sh[0]-px*sw,sh[1]-py*sw],srr=[sh[0]+px*sw,sh[1]+py*sw],la=S.buff?[94,92]:[82,80];
 const HL=A?q.hl:[sl[0]+q.hl[0],sl[1]+q.hl[1]],HR=A?q.hr:[srr[0]+q.hr[0],srr[1]+q.hr[1]];
 const aL=ik(sl,HL,...la,q.el),aR=ik(srr,HR,...la,q.er),lL=ik([hip[0]-(S.buff?20:9)*px,hip[1]],q.fl,102,98,q.kl),lR=ik([hip[0]+(S.buff?20:9)*px,hip[1]],q.fr,102,98,q.kr);
 if(!o.noshadow&&!o.r){g.globalAlpha=.22;ell((q.fl[0]+q.fr[0])/2,4,95,14,'#000',0);g.globalAlpha=1}
 if(S.cape){const fl=sin(T*9)*18;g.beginPath();g.moveTo(nk[0]-30,nk[1]+8);g.quadraticCurveTo(nk[0]-170,nk[1]+120+fl,nk[0]-190-fl,nk[1]+310+fl);g.quadraticCurveTo(nk[0]-60,nk[1]+270-fl,nk[0]+40,nk[1]+310);g.quadraticCurveTo(nk[0]+70,nk[1]+100,nk[0]+30,nk[1]+8);fill(S.cape);ol(8)}
 const N=INK,LW=S.buff?50:25,draw=halo=>{const hw=halo?20:0,col=halo?'#fff':N;
  const lb=(R,w)=>line(R,w+hw,col),cc=(x,y,r,c,o)=>halo?circ(x,y,r+o/2+10,'#fff',0):circ(x,y,r,c,o);
  const leg=(L,fr)=>{lb(L,S.buff?40:25);at2(L[2][0],L[2][1],1,rad(fr||0),()=>{const d=q.toe||0;g.beginPath();g.moveTo(-20,13);g.lineTo(-18,-14);g.quadraticCurveTo(8+d*10,-16,20+d*12,-2);g.quadraticCurveTo(36+d*12,2,34+d*12,13);g.closePath();if(halo)ol(26,'#fff');else{fill(S.c);ol(7);line([[-14,9],[28+d*12,9]],5,'#fff')}})};
  const arm=R=>{lb(R,S.buff?46:24);if(S.buff){const m=[(R[0][0]+R[1][0])/2,(R[0][1]+R[1][1])/2],k=(o.flex||0)*9;cc(m[0],m[1],38+k,N,0);cc(R[0][0],R[0][1],40,N,0);if(!halo){g.beginPath();g.arc(m[0],m[1],26+k,PI*1.1,PI*1.6);ol(7,'#5A6BC0');g.beginPath();g.arc(R[0][0],R[0][1],27,PI*1.1,PI*1.6);ol(7,'#5A6BC0')}}
   const a=.74,b=.86,A=[lerp(R[1][0],R[2][0],a),lerp(R[1][1],R[2][1],a)],B=[lerp(R[1][0],R[2][0],b),lerp(R[1][1],R[2][1],b)];if(!halo){g.lineCap='butt';g.beginPath();g.moveTo(...A);g.lineTo(...B);g.strokeStyle=S.c;g.lineWidth=S.buff?50:31;g.stroke();g.lineCap='round'}cc(R[2][0],R[2][1],S.buff?28:17,'#fff',7)};
  if(q.backarm)arm(aL);
  leg(lL,q.rl);leg(lR,q.rr);
  if(S.buff){const k=o.flex||0,T_=[[sl[0]-px*16,sl[1]-py*16-10],[srr[0]+px*16,srr[1]+py*16-10],[hip[0]+px*40,hip[1]+8],[hip[0]-px*40,hip[1]+8]];if(halo)poly(T_,'#fff',0),g.beginPath(),T_.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v)),g.closePath(),ol(28,'#fff');else{poly(T_,S.c,9);const lt='rgba(255,255,255,.32)';ell(sh[0]-36,sh[1]+32,36+k*6,26+k*6,lt,6);ell(sh[0]+36,sh[1]+32,36+k*6,26+k*6,lt,6);for(let i=0;i<2;i++)for(const d of[-1,1])rr(sh[0]+d*17-14,sh[1]+68+i*26,28,20,8,lt,5)}}
  else{lb([hip,sh],38);if(!halo){const u1=[lerp(hip[0],sh[0],.2),lerp(hip[1],sh[1],.2)];line([u1,sh],27,S.c);if(S.num)txt(S.num,(hip[0]+sh[0])/2+2,(hip[1]+sh[1])/2-6,24,'#fff')}}
  lb([sh,nk],20);
  if(!q.backarm)arm(aL);if(!q.front)arm(aR);
  at2(hc[0],hc[1],o.hs||1,ht,()=>{
   if(S.hair&&!S.sleep)for(const d of[-1,0,1]){const w=sin(T*9+d)*3;line([[d*14,-58],[d*25+w,-90+abs(d)*9]],halo?26:9,halo?'#fff':N)}
   if(halo){circ(0,0,77,'#fff',0);return}headart(S,q.f)});
  if(q.front)arm(aR)};
 draw(1);draw(0);
 if(o.after)o.after({hc,sh,hip,aL,aR});
 g.restore();return{hc,aL,aR}}
// ---------- pose library ----------
const pushup=(h,f)=>{const foot=[180,-10],S=[0,-h];S[0]=foot[0]-Math.sqrt(max(1,312*312-(h-10)*(h-10)));const dx=(S[0]-foot[0])/312,dy=(S[1]-foot[1])/312;const hip=[foot[0]+dx*200,foot[1]+dy*200];return{abs:1,hx:hip[0],hy:hip[1],tor:Math.atan2(dx,-dy)*180/PI,hd:38,hl:[-112,-6],hr:[-142,-6],el:-1,er:-1,fl:foot,fr:[192,-10],kl:1,kr:1,rl:70,rr:70,f}};
const run=(u,f,sp=11,lean=12)=>{const a=u*sp,F=k=>{const q=a+k;return[cos(q)*82+6,-8-max(0,-sin(q))*92]},b=abs(sin(a))*16;return{hx:0,hy:-182-b,tor:lean,fl:F(0),fr:F(PI),kl:-1,kr:-1,hl:[cos(a+PI)*72+8,62+sin(a)*16],hr:[cos(a)*72+8,62-sin(a)*16],el:1,er:1,toe:1,hd:-lean*.6,f}};
const walk=(u,f,sp=8)=>{const a=u*sp,F=k=>{const q=a+k;return[cos(q)*58,-8-max(0,-sin(q))*34]};return{hy:-188-abs(sin(a))*9,tor:-4,fl:F(0),fr:F(PI),kl:-1,kr:-1,hl:[cos(a+PI)*62,92],hr:[cos(a)*62,92],el:1,er:1,toe:1,f}};
const jack=(k,f)=>({hy:-188-k*40,hl:[-60-50*k+50*k*k,118-232*k],hr:[60+50*k-50*k*k,118-232*k],el:k>.5?-1:1,er:k>.5?1:-1,fl:[-34-50*k,-8-k*34],fr:[34+50*k,-8-k*34],f});
const squat=(k,f,hands)=>({hy:lerp(-196,-112,k),hx:-26*k,tor:22*k,fl:[-44,-8],fr:[52,-8],kl:-1,kr:-1,hl:hands||[92,20],hr:hands||[98,24],el:-1,er:-1,hd:-14*k,toe:1,f});
const flexP=(k,f)=>({hl:[-92+10*k,-70-14*k],hr:[92-10*k,-70-14*k],el:-1,er:1,fl:[-56,-8],fr:[56,-8],hy:-188,f});
const shrug=(k,f)=>({hl:[-92,20-24*k],hr:[92,20-24*k],el:-1.0,er:1.0,hd:10*sin(T*4),f});
// ---------- props ----------
function dumb(x,y,s=1,r=0,c=P.yellow){at2(x,y,s,r,()=>{line([[-46,0],[46,0]],20,INK);line([[-46,0],[46,0]],9,'#D7DCEB');for(const d of[-1,1]){rr(d*48-15,-31,30,62,9,c,7)}})}
function bar(x,y,w,r=0,c=[P.red,P.yellow],R=78){at2(x,y,1,r,()=>{line([[-w,0],[w,0]],24,INK);line([[-w,0],[w,0]],12,'#E4E8F5');for(const d of[-1,1]){rr(d*(w-70)-17,-R,34,R*2,12,c[0],8);rr(d*(w-112)-14,-R*.72,28,R*1.44,10,c[1],8)}})}
function sofa(x,y,s,o={}){at2(x,y,s,o.r||0,()=>{const c=o.c||P.orange,d=o.d||'#D9660F',sq=o.sq||0;
 for(const k of[-170,170])rr(k-14,-26,28,34,8,'#7A4320',7);
 rr(-205,-262+sq,410,200,48,c,9);rr(-240,-172,96,150,40,d,9);rr(144,-172,96,150,40,d,9);rr(-150,-118+sq*.5,300,96,24,c,9);line([[0,-112+sq*.5],[0,-30]],7,INK);
 if(o.f){at2(0,-176+sq,1.15,0,()=>face(c,o.f))}})}
function cat(x,y,s,l=[0,0],e='n'){at2(x,y,s,0,()=>{const q=sin(T*4)*12;g.beginPath();g.moveTo(40,-16);g.quadraticCurveTo(100,-20,92+q,-88);line2(20,INK);g.beginPath();g.moveTo(40,-16);g.quadraticCurveTo(100,-20,92+q,-88);line2(10,P.orange);ell(0,-46,46,50,P.orange,7);const X=l[0]*6,Y=l[1]*8;poly([[-44+X,-112+Y],[-38+X,-162+Y],[-8+X,-138+Y]],P.orange,7);poly([[44+X,-112+Y],[38+X,-162+Y],[8+X,-138+Y]],P.orange,7);circ(X,-106+Y,44,P.orange,7);for(const k of[-16,16]){if(e=='n'){ell(X+k,-110+Y,9,12,'#fff',4);circ(X+k+l[0]*3,-108+Y+l[1]*5,5,INK,0)}else{g.beginPath();g.arc(X+k,-106+Y,8,PI*1.1,PI*1.9);ol(6)}}poly([[X-5,-94+Y],[X+5,-94+Y],[X,-88+Y]],P.pink,3);g.beginPath();g.arc(X-7,-86+Y,7,0,PI);ol(4);g.beginPath();g.arc(X+7,-86+Y,7,0,PI);ol(4)})}
function line2(w,c){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function brain(x,y,s,f){at2(x,y,s,0,()=>{const c='#FF9CC8';for(const q of[[-62,-30,48],[-22,-62,50],[30,-60,50],[66,-24,46],[54,24,44],[-54,22,46],[0,20,62]])circ(...q,c,10);for(const q of[[-62,-30,44],[-22,-62,46],[30,-60,46],[66,-24,42],[54,24,40],[-54,22,42],[0,10,66]])circ(...q,c,0);line([[2,-98],[-6,-72],[4,-48]],7,'#D4508F');g.beginPath();g.arc(-50,-36,22,PI*.9,PI*1.9);ol(6,'#D4508F');g.beginPath();g.arc(52,-34,22,PI*1.1,PI*2.1);ol(6,'#D4508F');at2(0,8,1.05,0,()=>face(c,f))})}
function clock(x,y,r,h,m,c='#fff'){circ(x,y,r,c,10);for(let i=0;i<12;i++){const a=i*TAU/12;line([[x+cos(a)*r*.78,y+sin(a)*r*.78],[x+cos(a)*r*.86,y+sin(a)*r*.86]],7,INK)}line([[x,y],[x+sin(h)*r*.45,y-cos(h)*r*.45]],14,INK);line([[x,y],[x+sin(m)*r*.7,y-cos(m)*r*.7]],9,P.red);circ(x,y,10,INK,0)}
function check(x,y,s,c=P.green,k=1){if(k<=0)return;at2(x,y,s*k,0,()=>{circ(0,0,40,c,8);line([[-17,2],[-4,16],[19,-13]],12,'#fff')})}
function cross(x,y,s,k=1){if(k<=0)return;at2(x,y,s*k,0,()=>{circ(0,0,40,P.red,8);line([[-14,-14],[14,14]],12,'#fff');line([[14,-14],[-14,14]],12,'#fff')})}
function house(x,y,s,sy=1){at2(x,y,s,0,()=>{rr(-210,-300,420,300,14,'#FFF3D6',10);poly([[-262,-290],[0,-510],[262,-290]],P.red,10);rr(-50,-180,100,180,12,P.purple,9);circ(28,-88,8,P.yellow,4);for(const k of[-140,140]){rr(k-42,-220,84,84,10,P.sky,8);line([[k,-218],[k,-138]],6,INK)}rr(110,-490,56,110,8,P.orange,9)},s*sy)}
function cloud(x,y,s,c='#fff'){at2(x,y,s,0,()=>{g.fillStyle=c;for(const q of[[-70,0,44],[-20,-28,56],[44,-12,50],[84,8,34]]){g.beginPath();g.arc(...q,0,TAU);g.fill()}g.fillRect(-80,0,170,40)})}
function floor_(c,y=G,c2){const k=BGK=='r'?70:0,yl=y+k*.6-20*(k>0),yr=y-k-20*(k>0),sl=(yr-yl)/W,a=yl-900*sl*1,b=yr+900*sl;const p=[[-900,a],[W+900,b],[W+900,H+900],[-900,H+900]];poly(p,c,0);const q=g.createLinearGradient(0,y,0,H+100);q.addColorStop(0,'rgba(255,255,255,.10)');q.addColorStop(1,'rgba(8,6,50,.30)');g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.fillStyle=q;g.fill();
 if(c2){g.globalAlpha=.55;for(let i=-4;i<12;i++)line([[540+(i-4)*150,y+14],[540+(i-4)*330,H+200]],5,c2);g.globalAlpha=1}
 line([[-900,a],[W+900,b]],k?15:8,k?'#fff':'rgba(10,8,50,.45)')}
function mirrorWall(c1,c2){grad(c1,c2,0,G);}
function rack(x,y,s=1){at2(x,y,s,0,()=>{rr(-190,-210,380,18,6,'#3A3F63',7);rr(-190,-100,380,18,6,'#3A3F63',7);line([[-180,0],[-180,-250]],16,INK);line([[180,0],[180,-250]],16,INK);const c=[P.yellow,P.green,P.purple,P.orange];for(let r=0;r<2;r++)for(let i=0;i<3;i++)dumb(-118+i*118,-128-r*110,.72,0,c[(i+r)%4])})}
function plant(x,y,s=1){at2(x,y,s,0,()=>{for(let i=-2;i<3;i++){g.beginPath();const q=sin(T*2+i)*6;g.moveTo(0,-70);g.quadraticCurveTo(i*26,-170,i*48+q,-190+abs(i)*36);g.quadraticCurveTo(i*40+26,-120,0,-70);fill(P.green);ol(6)}poly([[-44,-80],[44,-80],[32,0],[-32,0]],P.red,8)})}
function win(x,y,w,h,day=1){rr(x,y,w,h,16,mix('#1B1F5E','#8FE0FF',day),12,'#fff');g.save();g.beginPath();g.rect(x,y,w,h);g.clip();circ(x+w*.68,y+lerp(h*1.3,h*.34,day),44,P.yellow,0);if(day<.6){circ(x+w*.35,y+lerp(h*.3,h*1.4,day*1.6),38,'#FFF6C9',0);for(let i=0;i<9;i++)spark(x+rnd(i)*w,y+rnd(i+30)*h,7+3*sin(T*5+i))}else cloud(x+w*.3+sin(T)*20,y+h*.6,.55);g.restore();line([[x+w/2,y],[x+w/2,y+h]],10,'#fff');line([[x,y+h/2],[x+w,y+h/2]],10,'#fff')}
function cam(z,cx,cy,r=0,ox=540,oy=900){g.translate(ox,oy);g.rotate(r);g.scale(z,z);g.translate(-cx,-cy)}
function shake(t0,a=26,d=.35){const u=at(t0);if(u<0||u>d)return;const k=(1-u/d)*a;g.translate(sin(u*95)*k,cos(u*81)*k)}
function spot(x,y,w,c){g.globalAlpha=.3;poly([[x-30,-50],[x+30,-50],[x+w,y],[x-w,y]],c,0);g.globalAlpha=1}
