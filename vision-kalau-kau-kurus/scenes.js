// All times are absolute seconds on the final timeline (see timeline.json).
const bgc=x=>({'#fff':'#c3def4','#ededed':'#e3f0fb','#ececec':'#e3f0fb','#e8e8e8':'#deedfa','#e4e4e4':'#d9eaf8','#dcdcdc':'#d3e6f7','#f1f1f1':'#b2d1ec','#d9d9d9':'#cbe1f4','#efefef':'#d9ecfa','#f3f3f3':'#e3f1fc'})[x]||x;
const BG=(a='#fff',b='#ededed')=>{const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,FX(a.startsWith('rgb')?a:ENVS[ENV][0],bgc(a)));g.addColorStop(1,FX(b.startsWith('rgb')?b:ENVS[ENV][1],bgc(b)));c.fillStyle=g;c.fillRect(-W,-H,3*W,3*H)};
const cam=(x,y,z,f,r=0)=>{c.save();c.translate(W/2,H/2);c.rotate(r);c.scale(z,z);c.translate(-x,-y);f();c.restore()};
const floorL=(y=GY,col=INK,fill=FX(ENVS[ENV][2],'#a9cbe8'))=>{c.fillStyle=fill;c.fillRect(-1500,y,4100,1800);line([[-1500,y],[2600,y]],7,col)};
const shadow=(x,w,y=GY)=>ell(x,y+12,w,12,'rgba(0,0,0,.13)');
const text=(s,x,y,sz,col=INK,o={})=>{c.save();c.translate(x,y);c.rotate(o.r||0);c.scale(o.s||1,o.s||1);c.font=`${sz}px Anton`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(o.st){c.strokeStyle=o.st;c.lineWidth=o.lw||20;c.strokeText(s,0,0)}c.fillStyle=col;c.fillText(s,0,0);c.restore()};
const shake=(t,t0,d,a)=>{const k=1-seg(t,t0,t0+d);return t<t0?[0,0]:[sin(t*91)*a*k*k,cos(t*77)*a*k*k]};
const blink=t=>(t%2.7)>2.58;
function rays(x,y,n,rot,col,R=1800){c.fillStyle=col;for(let i=0;i<n;i++){const a=rot+i*2*PI/n;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*R,y+sin(a)*R);c.lineTo(x+cos(a+PI/n)*R,y+sin(a+PI/n)*R);c.fill()}}
function poof(x,y,k,R=260,seed=1){if(k<=0||k>=1)return;for(let i=0;i<14;i++){const a=i/14*2*PI+rnd(i+seed),d=R*outC(k)*(.55+.5*rnd(i*3+seed)),r=(70+50*rnd(i+9))*(1-k)*1.2;ell(x+cos(a)*d,y+sin(a)*d*1.2,r,r,'#fff',INK,6)}
  for(let i=0;i<14;i++){const a=i/14*2*PI+rnd(i+seed),d=R*outC(k)*(.55+.5*rnd(i*3+seed)),r=(70+50*rnd(i+9))*(1-k)*1.2;ell(x+cos(a)*d,y+sin(a)*d*1.2,r-4,r-4,'#fff')}}
function star(x,y,r,rot=0,f=FX('#ffd93b','#fff')){const p=[];for(let i=0;i<8;i++){const a=rot+i*PI/4,q=i%2?r*.28:r;p.push([x+cos(a)*q,y+sin(a)*q])}if(r>4)poly(p,f,f===INK?null:INK,5)}
function sweat(x,y,t,n=4,s=1,dir=0){for(let i=0;i<n;i++){const k=(t*1.7+i/n)%1,a=-PI/2+(i-(n-1)/2)*.7+dir,d=60+110*k;const px=x+cos(a)*d*s,py=y+sin(a)*d*s+150*k*k*s,r=(13*(1-k)+3)*s;c.beginPath();c.moveTo(px,py-r*1.7);c.quadraticCurveTo(px+r*1.3,py+r*.4,px,py+r);c.quadraticCurveTo(px-r*1.3,py+r*.4,px,py-r*1.7);c.fillStyle=FX('#8fdcff','#fff');c.strokeStyle=INK;c.lineWidth=5*s;c.stroke();c.fill()}}
const speed=(t,n=14,col='rgba(0,0,0,.25)',v=2600)=>{for(let i=0;i<n;i++){const y=230+rnd(i)*1080,x=1300-((t*v*(.7+.6*rnd(i+5))+rnd(i+9)*1700)%1700);line([[x,y],[x+160+170*rnd(i+3),y]],5,col)}};
function dumb(x,y,s=1,r=0){grp(()=>{rr(-34,-6,68,12,4,'#fff',INK,5);for(const d of[-1,1]){rr(d*40-11,-27,22,54,7,DARK,INK,5);rr(d*58-8,-19,16,38,6,DARK,INK,5)}},x,y,s,r)}
function barbell(x,y,s=1,L=250,r=0){grp(()=>{line([[-L-50,0],[L+50,0]],16);line([[-L-48,0],[L+48,0]],7,'#fff');for(const d of[-1,1]){rr(d*L-15,-88,30,176,12,DARK,INK);rr(d*(L+32)-11,-62,22,124,9,DARK,INK)}},x,y,s,r)}
function mirror(x,y,rx,ry,f,stand=true){if(stand){line([[x-rx*.6,y+ry*.7],[x-rx*.8,GY]],16);line([[x+rx*.6,y+ry*.7],[x+rx*.8,GY]],16)}
  ell(x,y,rx+20,ry+20,FX('#a85a22',DARK));ell(x,y,rx+9,ry+9,null,FX('#ffd23f','#fff'),5);c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.clip();const g=c.createLinearGradient(x-rx,y-ry,x+rx,y+ry);g.addColorStop(0,FX('#f4fdff','#fafafa'));g.addColorStop(1,FX('#a9dcf0','#d9d9d9'));c.fillStyle=g;c.fillRect(x-rx,y-ry,2*rx,2*ry);f();
  c.fillStyle='rgba(255,255,255,.45)';poly([[x-rx*.9,y-ry*.1],[x-rx*.2,y-ry],[x+rx*.02,y-ry],[x-rx*.9,y+ry*.2]],'rgba(255,255,255,.5)');c.restore()}
const thin=o=>fig({hair:false,out:'shorts',fat:0,mus:0,...o});
function rack(x,y,n=3){for(const yy of[0,110,220]){for(let i=0;i<n;i++)dumb(x+75+i*140,y+yy-25,.85);rr(x-10,y+yy,n*140+20,14,4,FX('#ffb91c','#fff'),INK)}for(const d of[0,n*140])rr(x+d-8,y-60,16,GY-y+60,4,FX('#ffb91c','#fff'),INK)}

// ---- title ----
function S0(t){BG();const[dx,dy]=shake(t,.5,.35,16);cam(540+dx,960+dy,1+.03*t,()=>{
  clouds(t,90,5);skyline();floorL();const L=[['VISION',330,250,-.1],['DI SEBALIK',540,130,.18],['KALAU KAU KURUS',705,130,.4]];
  for(const[s,y,sz,t0]of L){const k=seg(t,t0,t0+.2);if(k>0)text(s,540,y,sz,s==='VISION'?FX('#ffd93b','#fff'):'#fff',{st:INK,lw:26,s:lerp(2.4,1,back(k)),r:(1-k)*.12})}
  const land=.35,y=t<land?lerp(-700,0,inC(seg(t,0,land))):0,imp=t>land?elas(seg(t,land,land+.8)):1;
  const b=sin(t*13)*max(0,1-seg(t,land,1.6));shadow(540,150);
  fig({x:540,y:GY+y,s:1.05,fat:1,sq:t>land?lerp(.62,1,imp):1.12,jig:b*16,...mix(P0(1,0,t),{...P0(1,0,t),hands:[[-150,-330],[P0(1,0).hands[1][0],-190]],el:[-1,-.6]},back(seg(t,1.1,1.35))),face:t<.55?'worry':t<1.1?'smile':'grin',ph:t*9,ly:t<1.1&&t>.6?-1:0,tilt:t>1.1?sin(t*14)*.05:0,
   ...(t>1.1?{hands:[[-168+sin(t*16)*22,-345],[140,-190]]}:{})})})}

// ---- 1: mirror imagination ----
function S1(t){BG();const zk=io(seg(t,5.3,5.62));const sh=shake(t,5.05,.5,9);
 cam(lerp(540,322,zk)+sh[0],lerp(960,770,zk)+sh[1],lerp(1,1.95,zk)+.02*seg(t,2.2,6),()=>{room(t,{win:[70,250,330,330],pic:[],rug:420,plant:1035,ps:.9});
  const m=back(seg(t,4.2,4.75)),mus=clamp(m,0,1.12),fat=1-clamp(m),flx=t>4.9?.5+.5*sin((t-4.9)*9):0;
  mirror(760,830,232,430,()=>{ if(t>4.2)rays(760,800,14,t*.5,'rgba(0,0,0,.07)',700);
    let p=t<4.7?P0(fat,mus,t):t<5.4?DBI(0,1,flx):{...MOST(1,flx)};if(t>4.7&&t<4.95)p=mix({...P0(0,1),flex:0},{...DBI(0,1,0)},back(seg(t,4.7,4.95)));
    fig({x:760,y:1215,s:1.36,dir:-1,fat,mus,...p,face:t<4.2?'smile':t<4.9?'smug':'laugh',fx:t<4.2?14:6,op:.6+.4*sin(t*22),bw:sin(t*12)*4,blink:t<4.2&&blink(t),tilt:t>4.9?sin(t*9)*.07:0});
    poof(760,820,seg(t,4.15,4.75),190)},true);
  if(t>4.85&&t<5.4)for(let i=0;i<4;i++){const k=(t*1.4+i*.25)%1;star([505,1015,520,1000][i],[620,560,1000,930][i],34*sin(k*PI),t*2+i)}
  const wk=seg(t,2.2,3.0),x=lerp(-160,300,wk),sho=t>5.0;const hop=sho?max(0,sin(seg(t,5.0,5.3)*PI))*70:0;shadow(x,130);
  const p=wk<1?{...WALK((t-2.2)*11,1,0,.75),jig:sin(t*22)*9}:P0(1,0,t);
  let q=p,fc='smile';if(wk>=1){if(t<3.9){q={...p,hands:[p.hands[0],[104+8*sin(t*14),-232]],el:[.6,-.9]};fc='smile'}else if(!sho){fc=t<4.25?'soft':'worry';}
   else{q={...p,hands:[[-92,-376+6*sin(t*40)],[92,-376+6*sin(t*40)]],el:[-1,1]};fc='shock'}}
  fig({x,y:GY-hop,s:1.4,fat:1,...q,face:fc,fx:t>5.25?14:24,lx:.8,ph:t*9,op:1+.15*elas(seg(t,5.0,5.5)),sq:sho?lerp(1.18,1,elas(seg(t,5.02,5.6))):1,blink:t<4.2&&blink(t),jig:(q.jig||0)+(sho?sin(t*30)*8*(1-seg(t,5.1,5.9)):0),armsTop:sho});
  if(sho){for(let i=0;i<5;i++){const a=-PI/2+(i-2)*.42,k=outC(seg(t,5.0,5.25));line([[x+cos(a)*150,705+sin(a)*130],[x+cos(a)*(150+60*k),705+sin(a)*(130+60*k)]],8)}}})}

// ---- 3: gym / oversized / mirror flex / confidence chart ----
function gymBG(){gymWall(NOW,{name:775})}
function S3a(t){BG();const wk=seg(t,14.6,16.0),x=lerp(-220,540,wk),pz=io(seg(t,16.1,16.5));
 cam(540,960-30*pz,1+.1*pz,()=>{gymBG();
  // trio in background, heads follow hero
  const lk=clamp((x-540)/400,-1,1),see=t>15.2;
  grp(()=>{const dr=seg(t,15.35,15.6);thin({x:0,y:0,s:1,sh:FX('#1fa35c'),face:see?'shock':'push',fx:-18*(see?1:0)+lk*14,lx:lk,hip:[0,-182],hands:[[-60,-190],[62,see?-200:-215-55*max(0,sin(t*7))]],el:[.6,-1],hold:(i,h)=>{if(i===1&&!see)dumb(h[0],h[1],.9)}});if(see)dumb(95,lerp(-210,-22,inC(dr))-26*max(0,sin(seg(t,15.6,15.85)*PI)),.9,dr*.5)},150,GY-70,.98);
  grp(()=>{const fl=seg(t,15.55,16.05);rr(-120,-26,250,26,12,DARK,INK);line([[118,-20],[150,-330]],14);rr(105,-350,80,34,8,DARK,INK);const off=fl>0;if(fl<1)thin({x:off?-fl*560:0,sh:FX('#8b46d6'),y:off?-30-sin(fl*2.6)*230:-26,s:1,rot:-fl*5.5,...RUN(t*15),face:off?'shock':see?'shock':'smile',fx:off?0:see?-22:22,lx:off?0:-1})},870,GY-70,.98);
  const bob=t*9.5;
  if(wk<1)for(let i=0;i<3;i++)ell(x-120-i*50,GY-8-i*8,18-4*i,14-3*i,'#fff','#999',4);
  shadow(x,140);const fr=wk>=1;
  fig({x,y:GY+30,s:1.62,mus:1,out:'gym',...(fr?(t<16.25?HIPS(0,1):{...DBI(0,1,.5+.5*sin(t*12))}):WALK(bob,0,1,1.05)),head:fr?[0,0]:[0,4*sin(bob*2)],face:fr?'smug':'proud',bw:sin(t*13)*4,hsw:sin(t*9)*8,tilt:fr?0:-.06});
  if(see)for(const[a,b]of[[150,720],[880,690]])text('!',a,b-30-20*elas(seg(t,15.25,15.7)),120,FX('#ff3b30','#fff'),{st:FX('#fff',INK),lw:18,s:elas(seg(t,15.2,15.6)),r:.08*sin(t*20)});
  if(fr)for(let i=0;i<4;i++){const q=(t*1.3+i/4)%1;star([320,770,290,800][i],[560,540,900,860][i],34*sin(q*PI),t)}})}
function burst(t){{// flashback: shirt bursts
  const bu=t>18.75;BG('#f1f1f1','#d9d9d9');const tr=seg(t,17.8,18.75);const sh=shake(t,18.75,.45,24);cam(540+sh[0]+(bu?0:sin(t*80)*7*tr),940+sh[1],1.06+.28*io(tr)-(bu?.18*outC(seg(t,18.75,18.9)):0),()=>{room(t,{win:[60,240,290,290],pic:[[800,270,200,170]],plant:60});shadow(540,180);
   if(bu)rays(540,850,16,.1,'rgba(0,0,0,.09)');
   const fr=false;fig({x:540,s:1.62,fat:1+.18*tr*(bu?.3:1),out:bu?'shorts':'tight',ride:.42+.06*tr,hip:[0,-182],hands:bu?[[-178,-300],[178,-300]]:fr?[[-150,-200],[150,-200]]:[[-196,-296],[196,-296]],el:bu?[-.5,.5]:[.5,-.5],face:bu?(t>19.3?'worry':'shock'):fr?'soft':'strain',ph:t*20,op:1.2,jig:bu?sin(t*34)*22*(1-seg(t,18.75,19.4)):10*tr+sin(t*60)*4*tr,hsx:fr?1:1+.06*tr});
   if(!bu&&!fr)for(let i=0;i<Math.ceil(tr*4);i++){const y=690+i*40;line([[552,y],[532,y+14],[556,y+24],[538,y+38]],7)}
   if(bu){const k=seg(t,18.75,19.3);for(let i=0;i<13;i++){const a=i/13*2*PI+.2,d=lerp(80,720+260*rnd(i),outC(k));grp(()=>{poly([[-46,-30],[30,-44],[50,10],[4,40],[-40,24]],'#c4c4c4',INK,7);line([[-32,-4],[36,-10]],8,'#8b8b8b')},540+cos(a)*d,800+sin(a)*d*.95+k*k*160,.75+.8*k*rnd(i+3),i+k*6)}
     for(let i=0;i<3;i++){const s=lerp(.3,4.2+i,k);grp(()=>{ell(0,0,20,20,'#fff',INK,5);for(const[a,b]of[[-6,-6],[6,-6],[-6,6],[6,6]])ell(a,b,2.6,2.6,INK)},540+[-1,.2,1][i]*430*k,800+[-.5,-1.2,.3][i]*330*k,s,k*5)}}})}}
// ---- 4: the bench ----
const SIT=(f,m,t)=>({hip:[0,-112],feet:[[-62-8*f,0],[62+8*f,0]],kn:[1,-1],hands:[[-88-14*f,-128],[88+14*f,-128]],el:[.9,-.9]});
function S4(t){const d=io(seg(t,30.2,33)),v=n=>floor(lerp(255,n,d));const mx=(a,b)=>`rgb(${a.map((x,i)=>Math.round(lerp(x,b[i],d)))})`;BG(mx(FX([231,235,240],[195,222,244]),FX([20,20,50],[14,24,48])),mx(FX([247,244,236],[227,240,251]),FX([62,46,104],[40,66,108])));
 const z=lerp(1,1.42,io(seg(t,29,37))),gk=io(seg(t,37.3,38.6)),pan=io(seg(t,37.0,38.2));
 cam(lerp(540,665,pan),lerp(960,1010,seg(t,29,37)),lerp(z,1.18,pan),()=>{
  c.globalAlpha=1-.86*d;gymWall(t,{bag:930,name:760});rack(720,900,2);c.globalAlpha=1;
  const cone=(x,a)=>{c.save();c.globalAlpha=a;const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,FX('rgba(255,222,140,.6)','rgba(255,255,255,.55)'));g.addColorStop(1,FX('rgba(255,222,140,.2)','rgba(255,255,255,.22)'));poly([[x-60,-200],[x+60,-200],[x+330,GY+20],[x-330,GY+20]],g);ell(x,GY+20,330,46,'rgba(255,255,255,.55)');c.restore()};
  floorL(GY,INK,mx(FX([51,54,63],[169,203,232]),FX([30,26,60],[22,38,70])));cone(540,d);if(gk>0)cone(830,gk*.5);
  for(let i=0;i<16;i++){const a=d*.5*(.5+.5*sin(t+i));ell(340+rnd(i)*420+20*sin(t*.5+i),GY-((rnd(i+7)*1100+t*28)%1100),3.5,3.5,`rgba(255,255,255,${a})`)}
  const by=GY-150;for(const x of[250,960])line([[x,by+20],[x-10,GY]],18);rr(200,by,810,44,14,FX('#d8342c',DARK),INK,8);
  const fc=t<30.2?(t<29.4?'grin':'smile'):t<31.4?'flat':t<35.3?'sad':t<37.5?'flat':t<38.9?'soft':'det';
  const br=sin(t*1.8)*1.5,dn=io(seg(t,30.5,31.6))*(1-io(seg(t,36.9,37.5)));
  const lk=io(seg(t,37.5,37.9))*(1-io(seg(t,39.0,39.25)));
  const p=SIT(0,1,t);p.hands=mix(p.hands,[[-20,-168],[20,-168]],io(seg(t,30.6,31.5))*(1-io(seg(t,38.9,39.2))));p.hip=[0,-112+br*.5];
  fig({x:540,s:1.55,mus:1,out:'gym',...p,fist:true,face:fc,fy:14*dn,fx:20*lk,lx:lk,ly:dn*.9,head:[3*lk,10*dn],lean:0,tilt:.04*dn+.06*lk,blink:(t>29&&(t%3.1)>2.98)||(t>36.9&&t<37.05),armsTop:true,hsw:t<30?sin(t*12)*6:0});
  if(gk>0){const up=0;fig({x:830,s:1.42,fat:1,...SIT(1,0,t),alpha:.0+.92*gk,skin:'#dedede',face:t<38.7?'soft':'smile',fx:-18*(1-0),lx:-1,armsTop:true,tilt:-.05,blink:t>38.4&&t<38.5})}
 });
 const g=c.createRadialGradient(540,900,500,540,900,1200);g.addColorStop(0,'rgba(8,12,28,0)');g.addColorStop(1,`rgba(8,12,28,${.6*d})`);c.fillStyle=g;c.fillRect(0,0,W,H)}

// ---- 5: montage ----
function runShot(t,fat,mus,out='shorts',easy=false){if(FULL)ENV='road';BG('#fff','#e4e4e4');clouds(t*3,250,4);const T=t*1;ell(790,420,95,95,FX('#ffd93b','#fff'),FX('#ffb01f','#c9c9c9'),7);
 for(let i=0;i<6;i++){const x=((i*330-T*190)%1980+1980)%1980-300,h=230+260*rnd(i);rr(x,GY-h,210,h,0,FX(['#f28b6b','#f5c15a','#7fb6ea','#8fd09a','#c39be6','#f49ab0'][i],L1),FX('#00000033',EDGE),6);for(let a=0;a<3;a++)for(let b=0;b<floor(h/90);b++)rr(x+26+a*58,GY-h+30+b*85,34,40,3,FX('#fff6cf','#d8ebfa'),FX('#00000033',EDGE),4)}
 for(let i=0;i<4;i++){const x=((i*520-T*640)%2080+2080)%2080-400;line([[x,GY],[x,GY-240]],16,FX('#8a5a34',EDGE));ell(x,GY-310,95,110,FX('#3bab58',L3),FX('#1f7a3b',EDGE),8)}
 floorL();for(let i=0;i<8;i++){const x=((i*280-T*1250)%2240+2240)%2240-400;line([[x,GY+70],[x+150,GY+70]],9,FX('#ffd23f','#fff'))}speed(t,10);
 const p=t*14.5;shadow(500,150);fig({x:500,s:1.56,fat,mus,out,...RUN(p),face:easy?'grin':'push',jig:fat*14*sin(p*2),tilt:.03*sin(p*2),hsw:-16+5*sin(p*2)});if(!easy)sweat(470,640,t,4,1,-.9);
 for(let i=0;i<3;i++){const k=(t*3+i/3)%1;ell(380-k*170,GY-14-k*34,20*(1-k)+4,16*(1-k)+3,'#fff','#999',4)}}
function liftShot(t,fat,mus,out='shorts'){if(FULL)ENV='gym';BG('#fff','#dcdcdc');const s=sin(t*7.4),u=(s+1)/2;const sh=[0,0];cam(540,945,1.04+.05*seg(t,42.1,44.1),()=>{gymWall(t,{wx:650,bag:120});rack(60,820,2);shadow(540,170);
  const S=[1-u,u].map(io);const X=84+26*fat+30*mus;const hd=(k,sg)=>[sg*lerp(X+28,X+14,k),lerp(-196,-338,k)];
  fig({x:560,s:1.62,fat,mus,out,hip:[0,-180+3*s],lean:s*2.5,hands:[hd(S[0],-1),hd(S[1],1)],el:[lerp(.5,.75,S[0]),-lerp(.5,.75,S[1])],flex:.7,fist:true,face:'push',tilt:s*.05,hsw:s*6,jig:6*fat*s,hold:(i,h)=>dumb(h[0],h[1],1.05,i?.1:-.1)});sweat(560,610,t,5)})}
function pushShot(t,fat,mus,out='shorts',food=true){if(FULL)ENV='gym';BG('#fff','#dcdcdc');cam(560,1010,1.06,()=>{gymWall(t,{wx:110});rack(120,890,3);floorL();const d=(1+cos((t-44.1)*6.2))/2;const h=lerp(74,146,io(d))+ (fat*8),A=Math.asin((h-12)/344),fx=-196;const hip=[fx+cos(A)*192,-12-sin(A)*192];
  const sx=fx+cos(A)*(192+TL*.92);shadow(540,330);
  if(food){const bx=900+18*sin(t*3.1),by=790+10*sin(t*4),aw=t>45.1&&t<46.0;line([[bx-10,-200],[bx,by-70]],5);grp(()=>{c.beginPath();c.moveTo(-88,-8);c.quadraticCurveTo(-84,-82,0,-82);c.quadraticCurveTo(84,-82,88,-8);c.closePath();c.fillStyle=FX('#f0a03c','#fff');c.fill();c.strokeStyle=INK;c.lineWidth=7;c.stroke();for(const[x,y]of[[-34,-50],[4,-62],[38,-46],[-6,-34]])ell(x,y,7,4,FX('#fff3cf',INK),null,0,.4);c.beginPath();for(let i=-90;i<=90;i+=6)c.lineTo(i,4+7*sin(i*.16));c.lineWidth=FX(13,9);c.strokeStyle=FX('#45b649',INK);c.stroke();rr(-86,14,172,24,10,FX('#6b3518',DARK),INK);rr(-88,42,176,34,14,FX('#f0a03c','#fff'),INK,7)},bx,by,1,.08*sin(t*3));for(let i=0;i<3;i++){const x=bx-40+i*40;c.beginPath();for(let q=0;q<=60;q+=6)c.lineTo(x+9*sin(q*.12+t*6+i),by-104-q);c.lineWidth=5;c.strokeStyle='#999';c.stroke()}}
  const tempt=food&&t<45.0;
  fig({x:500,s:1.72,fat,mus,out,side:true,hip,lean:90-A*180/PI,feet:[[fx-8,0],[fx+6,0]],footRot:[1.1,1.1],kn:[-.1,-.1],hands:[[sx-4,-8],[sx+10,-8]],el:[1,1],head:[-4,-26],face:tempt?'worry':'push',ph:t*8,lx:tempt?1:.5,ly:tempt?-1:.6,fx:tempt?24:20,tilt:tempt?-.12:.06,jig:fat*10*d});sweat(840,GY-h*1.72-110,t,4,.9)})}
function stairShot(t,k){if(FULL)ENV='dark';c.fillStyle='#0a1428';c.fillRect(0,0,W,H);const dx=540,dy=500;let g=c.createRadialGradient(dx,dy,20,dx,dy,760);g.addColorStop(0,FX('rgba(255,244,200,.95)','rgba(255,255,255,.95)'));g.addColorStop(.25,FX('rgba(255,205,90,.45)','rgba(255,255,255,.35)'));g.addColorStop(1,FX('rgba(255,180,60,0)','rgba(255,255,255,0)'));
 cam(540,lerp(960,850,k),lerp(1,1.35,k),()=>{c.fillStyle=g;c.fillRect(-500,-500,2100,2900);rays(dx,dy,20,t*.12,FX('rgba(255,200,70,.13)','rgba(255,255,255,.06)'),1500);
  const N=17;for(let i=N;i>=0;i--){const q=i/N,e=1-Math.pow(1-q,1.75),y=lerp(1400,600,e),w=lerp(460,64,e),q2=max(0,(i-1)/N),e2=1-Math.pow(1-q2,1.75),y2=lerp(1400,600,e2),w2=lerp(460,64,e2),b=lerp(70,235,q);if(i>0){poly([[dx-w,y],[dx+w,y],[dx+w,y2],[dx-w,y2]],FX(`rgb(${b*.75|0},${b*.42|0},${b*.12|0})`,`rgb(${b*.5|0},${b*.5|0},${b*.5|0})`));poly([[dx-w,y],[dx+w,y],[dx+w2,y+(y2-y)*.35],[dx-w2,y+(y2-y)*.35]],FX(`rgb(${min(255,b*1.1+20)|0},${b*.78|0},${b*.25|0})`,`rgb(${b|0},${b|0},${b|0})`))}}
  rr(dx-46,430,92,172,2,'#fff');
  const p=t*9,y=lerp(1290,985,k),s=lerp(1.3,.92,k);fig({x:dx,y,s,mus:.85,out:'gym',back:true,hip:[5*sin(p),-184-6*abs(cos(p))],lean:2*sin(p),feet:[[-34,-max(0,58*sin(p))],[34,-max(0,-58*sin(p))]],kn:[.5,-.5],footDir:.01,hands:[[-112,-215-34*sin(p)],[112,-215+34*sin(p)]],el:[.8,-.8],fist:true});})}
function S5(t){
 if(t<48.15)runShot(t-7,lerp(1,.7,seg(t,46.9,48.15)),0);
 else if(t<49.4)liftShot(t-6,lerp(.66,.42,seg(t,48.15,49.4)),lerp(.05,.3,seg(t,48.15,49.4)));
 else if(t<50.9)pushShot(t-5.1,lerp(.38,.1,seg(t,49.4,50.9)),lerp(.35,.6,seg(t,49.4,50.9)));
 else if(t<52.1)stairShot(t,io(seg(t,50.7,52.3)));
 else{c.fillStyle=INK;c.fillRect(0,0,W,H);const f=[()=>runShot(t,0,1,'gym'),()=>liftShot(t,0,1,'gym'),()=>pushShot(t,0,1,'gym',false)];const src=[[430,850,.78],[560,800,.72],[620,1130,.8]];
  for(let i=0;i<3;i++){const k=back(seg(t,52.1+i*.2,52.3+i*.2));if(k<=0)continue;const y=i*640,ox=(1-k)*(i%2?-1200:1200);c.save();c.translate(ox,0);poly([[0,y+(i?-28:0)],[W,y+(i?28:0)],[W,y+640+(i<2?20:0)],[0,y+640-(i<2?36:0)]],'#fff');c.clip();c.translate(540,y+320);const z=src[i][2]*(1.05+.1*seg(t,52.1,53.25));c.scale(z,z);c.translate(-src[i][0],-src[i][1]);f[i]();c.restore()}}}

// ---- 6: final ----
function S6(t){const pose=t>53.9,v=seg(t,53.9,54.0);
 if(!pose){BG('#1b3570','#4a7fc0');cam(540+30*seg(t,51.7,53.9),960,1.02+.08*seg(t,51.7,53.9),()=>{const g=c.createRadialGradient(740,830,100,740,830,800);g.addColorStop(0,FX('rgba(255,205,95,.7)','rgba(255,255,255,.75)'));g.addColorStop(1,FX('rgba(255,140,80,0)','rgba(255,255,255,0)'));c.fillStyle=g;c.fillRect(-300,-300,1800,2500);floorL(GY,INK,FX('#2a1c57','rgba(12,26,56,.55)'));
   const nod=sin(seg(t,52.3,52.8)*PI)*9,b=io(seg(t,52.75,53.1)),im=seg(t,53.1,53.3);
   mirror(760,830,232,430,()=>{const p=P0(1,0,t);p.hands=[p.hands[0],mix(p.hands[1],[168,-262],b)];fig({x:775,y:1215,s:1.33,dir:-1,fat:1,...p,el:[.6,lerp(-.6,-1,b)],fist:true,face:t<52.8?'soft':'grin',fx:20,lx:.8,head:[0,nod*.7],blink:t>52.2&&t<52.3})});
   shadow(300,150);const p=P0(0,1,t);p.hands=[p.hands[0],mix(p.hands[1],[163,-272],b)];fig({x:305,s:1.45,mus:1,out:'gym',...p,el:[1,lerp(-1,-1,b)],fist:true,face:'proud',fx:24,lx:.9,head:[0,nod],armsTop:true});
   if(im>0&&im<1)for(let i=0;i<8;i++){const a=i*PI/4;line([[550+cos(a)*(30+40*im),935+sin(a)*(30+40*im)],[550+cos(a)*(50+90*im),935+sin(a)*(50+90*im)]],9)}})}
 else{BG('#1b3570','#4a7fc0');const s1=shake(t,53.92,.6,30),s2=shake(t,55.95,.3,16),s3=shake(t,56.2,.45,26),sh=[s1[0]+s2[0]+s3[0],s1[1]+s2[1]+s3[1]],z=lerp(1.35,1,outC(seg(t,53.9,54.25)))+.035*seg(t,54.25,58.9);
  cam(540+sh[0],960+sh[1],z,()=>{rays(540,960,20,t*.14,FX('rgba(255,205,80,.2)','rgba(255,255,255,.09)'));const g=c.createRadialGradient(540,960,100,540,960,820);g.addColorStop(0,FX('rgba(255,205,95,.65)','rgba(255,255,255,.55)'));g.addColorStop(1,FX('rgba(255,140,80,0)','rgba(255,255,255,0)'));c.fillStyle=g;c.fillRect(-300,-300,1800,2500);
   floorL(GY,INK,FX('#2a1c57','rgba(12,26,56,.55)'));mirror(540,955,350,385,()=>{const f=.5;fig({x:540,y:1345,s:1.62,mus:1,out:'gym',back:true,alpha:.28,...DBI(0,1,.8)})},true);
   shadow(540,200);const fl=.5+.5*sin((t-53.9)*4.2);
   fig({x:540,y:GY+10,s:1.56,mus:1,out:'gym',wide:1.12,...(t>56.75?mix({...DBI(0,1,fl)},{...HIPS(0,1),flex:0},io(seg(t,56.75,57.1))):DBI(0,1,fl)),face:t<56.75?'det':'proud',sq:lerp(1.16,1,elas(seg(t,53.9,54.6)))*(1+.006*sin(t*3)),blink:t>57.3&&t<57.4,hsw:sin(t*3)*4});
   const a=back(seg(t,55.85,56.05)),b=back(seg(t,56.1,56.32));
   if(a>0)text('START',540,250,205,'#fff',{s:lerp(2.6,1,a),st:INK,lw:26});if(b>0)text('SEKARANG',540,468,205,FX('#ffd93b','#fff'),{s:lerp(2.6,1,b)*(1+.015*sin(t*6)),st:INK,lw:26});
   for(let i=0;i<12;i++){const q=(t*.35+rnd(i))%1;ell(60+960*rnd(i+3),GY-q*1100,5,5,`rgba(255,255,255,${.7*sin(q*PI)})`)}})}
 }

// ---- transitions ----
const CUTS=[[1.6,'iris'],[5.3,'ink'],[8.1,'whip'],[11.5,'ink'],[14.7,'whip'],[17.9,'ink'],[21.75,'whip'],[23.45,'whip'],[26.55,'ink'],[30.25,'whip'],[31.75,'whip'],[33.7,'ink'],[36.9,'whip'],[38.4,'whip'],[40.75,'iris'],[46.9,'ink'],[48.15,'whip'],[49.4,'whip'],[50.9,'whip'],[53.25,'flashw']];
const FL=[[7.35,.35],[25.55,.15],[32.65,.25],[52.1,.15],[54.5,.35]];
function trans(t){for(const[T,k]of CUTS){const d=k==='whip'?.13:k==='iris'?(T<2?.2:.3):.2,q=(t-T)/d;if(abs(q)>=1)continue;
  if(k==='iris'){const r=1150*Math.pow(abs(q),1.4);c.fillStyle='#13203c';c.beginPath();c.rect(0,0,W,H);c.moveTo(540+r,900);c.arc(540,900,r,0,2*PI,true);c.closePath();c.fill()}
  else if(k==='flashw'){c.fillStyle=`rgba(255,255,255,${1-abs(q)})`;c.fillRect(0,0,W,H)}
  else{const x=-q*(W*1.0+500);const n=k==='ink'?'#13203c':FX('#ffc72e','#5fa3dc');poly([[x-500-240,H],[x-500,0],[x+W+500,0],[x+W+260,H]],n);line([[x-500-240,H],[x-500,0]],14,k==='ink'?'#5fa3dc':'#fff');line([[x+W+500,0],[x+W+260,H]],14,k==='ink'?'#5fa3dc':'#fff')}}
 for(const[T,d]of FL)if(t>=T&&t<T+d){c.fillStyle=`rgba(255,255,255,${.95*(1-(t-T)/d)})`;c.fillRect(0,0,W,H)}
 const e=seg(t,59.2,59.5);if(e>0){c.fillStyle=`rgba(8,12,24,${e})`;c.fillRect(0,0,W,H)}}
const SCENES=[[1.6,S0],[5.3,t=>S1(t+.7)],[8.1,aura],[11.5,t=>S3a(14.6+(t-8.1)*.75)],[14.7,glow],[17.9,skincare],[21.75,outfits],[26.55,wardrobe],[30.25,beach],[31.75,pool],[33.7,hideBelly],[36.9,breathe],[38.4,t=>runShot(t,0,1,'gym',true)],[40.75,sideStairs],[46.9,t=>S4(28.6+(t-40.75)*1.82)],[53.25,S5],[54.5,t=>S6(51.9+(t-53.25)*1.59)],[99,t=>S6(t-.6)]];
let NOW=0;
function draw(ctx,t){c=ctx;NOW=t;setPalette(t);c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.save();SCENES.find(s=>t<s[0])[1](t);c.restore();trans(t);if(location.hash.includes('cap'))caption(ctx,t)}
