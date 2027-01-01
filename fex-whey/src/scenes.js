// Each scene: (c,T,d,w) T=local time, d=length, w(i)=start time of spoken word i in this line
const runP=ph=>({hip:[0,-335+Math.abs(sin(ph))*-22],lean:.2,tilt:-.1,fl:[135*cos(ph),-Math.max(0,sin(ph))*150],fr:[-135*cos(ph),-Math.max(0,-sin(ph))*150],hl:[50-120*cos(ph),-430-40*sin(ph)],hr:[50+120*cos(ph),-430+40*sin(ph)],el:1,er:1,kl:-1,kr:-1,dl:1,dr:1});
const curlP=q=>({hl:[-118,L(-330,-500,q)],hr:[118,L(-500,-330,q)],el:1,er:-1,fl:[-70,0],fr:[70,0],hip:[0,-318]});
const strP=(t)=>({hip:[10*sin(t),-318],lean:.34*sin(t),hl:[-20+230*sin(t),-735+40*Math.abs(sin(t))],hr:[20+230*sin(t),-735+40*Math.abs(sin(t))],el:-1,er:1,fl:[-95,0],fr:[95,0]});
const strut=(ph)=>({hip:[0,-325-Math.abs(sin(ph))*18],lean:-.06,fl:[95*cos(ph),-Math.max(0,sin(ph))*90],fr:[-95*cos(ph),-Math.max(0,-sin(ph))*90],hl:[-95*cos(ph)-20,-350],hr:[95*cos(ph)+20,-350],el:1,er:1,kl:-1,kr:-1,dl:1,dr:1});
const DB=(c,p,col,s=.8,r=0)=>at(c,p[0],p[1],s,r,()=>dumbbell(c,col));
function gym(c,t,A,B,F){bg(c,A,B);dots(c,t,'#ffffff',100,12,.14);
 for(let i=0;i<3;i++){const x=90+i*340;rr(c,x,560,220,330,18,'#ffffff22','#ffffff55',8)}
 floor(c,1380,F);c.fillStyle='#00000014';for(let i=0;i<8;i++)poly(c,[[i*200-300+((i*200-300)-540)*.0,1390],[i*200-210,1390],[540+(i*200-210-540)*1.7,1920],[540+(i*200-300-540)*1.7,1920]],'#00000012');
 // rack
 rr(c,690,1190,360,20,8,INK);rr(c,690,1300,360,20,8,INK);rr(c,700,1170,18,230,8,INK);rr(c,1020,1170,18,230,8,INK);['#ff8c1a','#2ecc71','#ffd60a'].forEach((k,i)=>at(c,765+i*105,1168,.42,0,()=>dumbbell(c,k)));['#2f80ff','#9b5cff','#ff5d8f'].forEach((k,i)=>at(c,765+i*105,1278,.42,0,()=>dumbbell(c,k)))}
function chocBg(c,t){bg(c,'#a5602f','#6b3518','#3d1c0c');blobs(c,t,['#d98a4a88','#8a4a2488','#ffb36655']);c.beginPath();c.moveTo(-20,-20);for(let i=0;i<=12;i++){const x=i*92;c.quadraticCurveTo(x-46,150+90*rnd(i+5)+30*sin(t*1.5+i),x,90)}c.lineTo(1100,-20);c.closePath();fs(c,'#4a2410',null);c.beginPath();c.moveTo(-20,1940);for(let x=-20;x<=1100;x+=20)c.lineTo(x,1330+36*sin(x*.008+t*2)+18*sin(x*.02-t*3));c.lineTo(1100,1940);c.closePath();fs(c,lg(c,1300,1920,'#8a4a24','#4a2410'),'#c98450',12)}
function cofBg(c,t){bg(c,'#f3cf9a','#c98a4b','#7a4623');blobs(c,t,['#fff0d088','#e8a55a88','#ffffff44']);for(let i=0;i<6;i++){c.beginPath();for(let y=0;y<700;y+=20)c.lineTo(100+i*180+sin(y*.012+t*2+i)*34,700-y);c.save();c.globalAlpha=.16;fs(c,null,'#fff',26);c.restore()}c.beginPath();c.moveTo(-20,1940);for(let x=-20;x<=1100;x+=20)c.lineTo(x,1330+30*sin(x*.009-t*2)+16*sin(x*.02+t*3));c.lineTo(1100,1940);c.closePath();fs(c,lg(c,1300,1920,'#8a5630','#4f2b14'),'#f7e6cb',14)}
function floaters(c,t,f,n,seed=0,pop=1){const S=[[95,330],[985,300],[70,760],[1005,820],[150,1390],[920,1420],[520,1560],[300,1700],[780,1740],[110,1610],[990,1640]];for(let i=0;i<n;i++){const s=S[i];at(c,s[0]+sin(t*1.3+i+seed)*22,s[1]+cos(t*1.6+i*2)*30,(.75+rnd(i+seed)*.55)*back(cl(pop*1.6-i*.05)),t*(i%2?.8:-.7)+i,f)}}

const SC={
L1(c,T,d,w){ // hook: skinny stickman vs dumbbell
 const g=w(3)+.15,fail=w(5),face=w(9)-.05;const str=P(T,g,fail),sh=str>0&&str<1?1:0;
 const z=T<g?L(1,1.18,ss(P(T,0,g))):T<face?1.08+.1*str:L(1.18,2.0,back(P(T,face,face+.28)));
 const cy=T<face?960:L(960,930,P(T,face,face+.28)),shk=T>fail&&T<fail+.35?(1-P(T,fail,fail+.35))*26:0;
 const split=rnd(1);burst(c,'#ffd60a','#ffc400',540,820,14,T*.18);
 poly(c,[[-50,1420],[1130,1300],[1130,1990],[-50,1990]],'#2f80ff');poly(c,[[-50,1420],[1130,1300],[1130,1330],[-50,1450]],'#fff');dots(c,T,'#fff',100,14,.18);
 if(T>=face)speed(c,T,540,720,'#fff');
 cam(c,z,L(540,425,P(T,face,face+.28))+rnd(Math.floor(T*40))*shk,cy+rnd(Math.floor(T*40)+9)*shk,T>=face?-.05:0,()=>{
  const lift=ss(str)*70*(T<fail?1:1-ei(P(T,fail,fail+.16))),wob=sh*sin(T*70)*5;
  const q=ss(P(T,g-.35,g));let p=pose({hl:[-100,-325],hr:[100,-325],lean:.05,tilt:.14},{hip:[-30,-205],lean:.42,tilt:-.1,hl:[88,-62],hr:[172,-62],fl:[-120,0],fr:[40,0],el:1,er:1},q);
  if(q>=1){p.hl=[88+wob,-62-lift];p.hr=[172+wob,-62-lift];p.hip=[-30+wob,-205-lift*.5]}
  let f={brow:.8,mouth:'flat',look:[.8,1],eyes:'normal'};
  if(T>g)f={eyes:'squint',mouth:'grit',brow:1,sweat:1,skin:mix(1,1,1)&&`rgb(255,${Math.round(L(255,130,str))},${Math.round(L(255,120,str))})`,cheek:1};
  if(T>=fail){const r=back(P(T,fail,fail+.35));p=pose(p,{hip:[-40,-300],lean:-.12,tilt:-.1,hl:[-170,-300+20*sin(T*18)],hr:[110,-300+20*sin(T*18+1)],el:1,er:-1,fl:[-95,0],fr:[40,0]},r);f={eyes:'x',mouth:'tongue',brow:-.8,sweat:1,cheek:1}}
  if(T>=face){p.hl=[-70,-300];p.hr=[30,-300];p.tilt=.12;f={eyes:'normal',look:[-1,-.9],mouth:'whistle',brow:-.5,bh:8,cheek:1}}
  shadow(c,480,1562,250);at(c,500,1560,1.32,0,()=>{man(c,p,f,T);});
  const dx=500+130*1.32,dy=1560-62*1.32-lift*1.32;at(c,dx,dy+4,1.45,wob*.01,()=>dumbbell(c,'#9b5cff'));
  if(T<g&&T>.25)for(let i=0;i<3;i++)spark(c,dx-110+i*110,dy-130-20*sin(T*6+i),26*back(P(T,.25+i*.1,.6+i*.1)),'#fff',T);
  if(T>=fail&&T<fail+.5){const r=P(T,fail,fail+.5);for(let i=0;i<8;i++)circ(c,dx+(i-3.5)*70*(1+r),1555-40*sin(r*3)*rnd(i),42*(1-r),'#ffffffcc');}
  if(T>=face)for(let i=0;i<4;i++){const r=((T-face)*.9+i*.25)%1;c.save();c.globalAlpha=1-r;at(c,265-60*r,700-r*190+20*sin(r*9),.9,sin(T*5+i)*.3,()=>note(c));c.restore()}
 });
 if(T>=fail&&T<face)at(c,760,420,back(P(T,fail,fail+.25)),-.1,()=>{const bx=R=>[...Array(28)].map((_,i)=>{const q=i*TAU/28,l=R*(i%2?.68:1);return[cos(q)*l*1.15,sin(q)*l*.8]});poly(c,bx(235),'#ff8c1a',INK,14);poly(c,bx(180),'#ffb627');txt(c,'DUSH!',0,4,104,'#fff',INK,18)});
},
L2(c,T,d,w){ // gym
 const b=w(8)-.18;
 if(T<b){gym(c,T,'#9b5cff','#5b2bd6','#3a1a9e');
  at(c,540,360,1+.02*sin(T*20),0,()=>{rr(c,-250,-110,500,200,40,INK,'#ffd60a',14);txt(c,'GYM',0,-6,170,'#ffd60a','#ff8c1a',10)});
  const a=P(T,0,w(3)),fl=P(T,w(4)-.1,w(4)+.25),z=1+.12*ss(fl);
  cam(c,z,540,1000,.02*sin(T*3),()=>{const x=L(-60,470,eo(a));shadow(c,x,1602,200);
   at(c,x,1600,1.32,0,()=>{let p=strut(T*11);if(a>=.98||fl>0)p=pose(strut(T*11),{hip:[0,-320],lean:0,hl:[-160,-655+12*sin(T*14)],hr:[160,-655+12*sin(T*14+2)],el:-1,er:1,fl:[-80,0],fr:[80,0],kl:1,kr:-1,dl:-1,dr:1},back(Math.max(fl,0)));
    man(c,p,{shades:1,mouth:fl>0?'grin':'smirk',cheek:fl>0},T);});
   for(let i=0;i<5;i++)spark(c,x+[-210,210,-150,230,0][i],[760,700,980,930,560][i],34*(.5+.5*sin(T*7+i*2)),'#ffd60a',T)});
  if(T>w(5))at(c,845,640,back(P(T,w(5),w(5)+.3)),0,()=>{bubble(c,330,250);at(c,10,0,1.1,.08*sin(T*6),()=>trophy(c))});
 }else{const q=T-b,lup=w(12)-b;gym(c,T,'#ffb627','#ff7a1a','#c94f00');
  const z=q>lup?1.1+.12*back(P(q,lup,lup+.25)):1.1;
  cam(c,z,540,1000,0,()=>{rr(c,190,1305,520,54,24,'#2f80ff',INK,10);rr(c,240,1355,34,240,10,INK);rr(c,626,1355,34,240,10,INK);
   DB(c,[860,1560],'#2ecc71',1.1);shadow(c,450,1602,330);let r;
   at(c,430,1600,1.28,0,()=>{r=man(c,{hip:[0,-262],lean:.12,tilt:q>lup?-.15:.2,fl:[60,0],fr:[130,0],kl:-1,kr:-1,dl:1,dr:1,hl:q>lup?[-60,-280]:[120,-372],hr:[150,-385],el:-1,er:-1},q>lup?{eyes:'big',look:[-.9,-.6],mouth:'whistle',brow:-.6,bh:8,cheek:1,sweat:1}:{eyes:'half',look:[.6,.9],mouth:'smirk'},T);at(c,r.hr[0]+18,r.hr[1]-46,.95,.15,()=>phone(c,T))});
   for(let i=0;i<5;i++){const k=(q*.8+i*.2)%1;c.save();c.globalAlpha=1-k;at(c,690+40*sin(i*3+k*5),1060-k*330,.8,sin(i)*.3,()=>heart(c));c.restore()}});
  const po=back(P(q,.25,.55)),fade=1-P(q,lup,lup+.5)*.0;at(c,790,400,po*(q>lup?1+.03*sin(T*30):1),0,()=>{bubble(c,470,330);const off=q>lup?ei(P(q,lup,lup+.55)):0;c.save();c.globalAlpha=1-off*.85;at(c,-105,0-off*60,.95,off,()=>egg(c));at(c,10,-25-off*90,.8,-off,()=>chicken(c));at(c,122,10-off*60,.85,off,()=>milk(c));c.restore();if(off>.3)txt(c,'?',0,8,250*back(P(off,.3,.8)),'#ff3d71',INK,20)});
 }
},
L3(c,T,d,w){ // cinematic blue/orange motivation
 const B=w(3),C=w(8)-.1,D=w(12)-.15;
 if(T<D){const sun=T/D;c.fillStyle=lg(c,0,1500,'#0b2a6b','#2f6fd6','#ff9a3c','#ffcf70');c.fillRect(0,0,W,H);
  const sy=L(900,620,sun);c.fillStyle=rg(c,540,sy,620,'#fff2c4','#ffb34799','#ff8c1a00');c.fillRect(0,0,W,H);circ(c,540,sy,165,'#fff4cf');
  for(let i=0;i<14;i++){c.save();c.globalAlpha=.06;at(c,540,sy,1,i*TAU/14+T*.15,()=>poly(c,[[0,0],[1500,-90],[1500,90]],'#fff'));c.restore()}
  for(let k=0;k<3;k++){const y=[1150,1260,1370][k],sp=[30,90,190][k];c.beginPath();c.moveTo(-20,1940);for(let x=-20;x<=1100;x+=20)c.lineTo(x,y+60*sin((x+T*sp*(T<B?2:1))*.006+k*2)+25*sin((x+T*sp)*.015+k));c.lineTo(1100,1940);c.closePath();fs(c,['#2b57a8','#173a80','#0c2459'][k])}
  c.fillStyle='#081a45';c.fillRect(0,1560,W,400);for(let i=0;i<7;i++){c.fillStyle='#ffcf7088';const x=((i*220-T*(T<B?900:0))%1540+1540)%1540-200;c.fillRect(x,1640,120,14)}
  const zoom=1+.05*sun;cam(c,zoom,540,1000,0,()=>{shadow(c,540,1602,220,.5);at(c,540,1600,1.35,0,()=>{
   if(T<B){man(c,runP(T*13),{eyes:'normal',brow:.7,mouth:'smile',look:[1,0]},T)}
   else if(T<C){const q=.5+.5*sin((T-B)*5.2-1.2);const r=man(c,curlP(q),{brow:.8,mouth:'grit',look:[0,0]},T);DB(c,r.hl,'#ff8c1a');DB(c,r.hr,'#ff8c1a')}
   else man(c,strP((T-C)*2.4),{eyes:'closed',mouth:'smile',brow:-.2},T)})});
  if(T<B)for(let i=0;i<12;i++){const y=560+rnd(i)*900,x=1200-((T*1900+rnd(i+5)*1500)%1600);c.save();c.globalAlpha=.5;ln(c,[[x,y],[x+170,y]],'#fff',6);c.restore()}
  for(let i=0;i<22;i++)circ(c,rnd(i)*W,(rnd(i+20)*1500-T*60*(1+rnd(i))+1600)%1600,4+rnd(i+2)*6,'#ffe9b0aa');
 }else{const q=T-D;burst(c,'#2ecc71','#28b865',540,900,16,T*.2);floor(c,1400,'#158a47');
  shadow(c,540,1602,210);at(c,540,1600,1.3,0,()=>{man(c,{hl:[-165,-690],hr:[165,-690],el:-1,er:1,hip:[0,-320-8*Math.abs(sin(T*9))]},{eyes:'star',mouth:'grin',cheek:1},T)});
  at(c,540,470,back(P(q,.02,.35)),0,()=>{ell(c,0,0,380,190,'#fff',INK,14);ell(c,0,0,300,142,'#eef6ff','#cfe0f5',6);at(c,-170,0,1.15,0,()=>chicken(c));at(c,5,-45,1.15,.1,()=>eggcut(c));at(c,15,70,1,0,()=>broccoli(c));at(c,185,5,1.35,0,()=>rice(c))});}
},
L4(c,T,d,w){ // education infographic
 c.fillStyle='#f4f9ff';c.fillRect(0,0,W,H);c.strokeStyle='#dbe9fb';c.lineWidth=3;for(let i=0;i<30;i++){c.beginPath();c.moveTo(0,i*72+(T*18)%72);c.lineTo(W,i*72+(T*18)%72);c.moveTo(i*72,0);c.lineTo(i*72,H);c.stroke()}
 poly(c,[[0,1480],[W,1380],[W,H],[0,H]],'#2f80ff');poly(c,[[0,1480],[W,1380],[W,1410],[0,1510]],'#ffd60a');
 const ph=P(T,w(5)-.25,w(5)+.2);// move hex up & cards in
 const cy=L(560,330,ss(ph)),cs=L(1,.66,ss(ph));
 for(let i=0;i<3;i++){const a=-Math.PI/2+i*TAU/3+T*.5,R=L(330,300,ph),r=back(P(T,w(2)+i*.16,w(2)+.35+i*.16));const x=L(540+cos(a)*R,[150,320,770][i],ss(ph)),y=L(cy+sin(a)*R*.95,330+12*sin(T*3+i),ss(ph));
  c.save();c.setLineDash([14,14]);if(r>0&&ph<.5)ln(c,[[540,cy],[L(540,x,r),L(cy,y,r)]],'#9dbfe8',6);c.restore();at(c,x,y,r*L(1,.7,ph),0,()=>{circ(c,0,0,112,['#ffe7a3','#ffd0b0','#cfe4ff'][i],'#fff',12);at(c,0,i==2?8:i==1?-14:0,i==1?.95:1.15,.1*sin(T*3+i),()=>[egg,chicken,milk][i](c))})}
 if(ph>0)at(c,930,330+12*sin(T*3+4),.7*back(ph),0,()=>{circ(c,0,0,112,'#d3f5df','#fff',12);at(c,0,0,1.15,0,()=>eggcut(c))});
 at(c,540,cy,cs*elas(P(T,.05,.7)),0,()=>{c.beginPath();for(let i=0;i<6;i++)c.lineTo(185*cos(i*TAU/6+.52),185*sin(i*TAU/6+.52));c.closePath();c.save();c.shadowColor='#2f80ff66';c.shadowBlur=40;fs(c,lg(c,-180,180,'#4a97ff','#1b5fe0'),'#fff',16);c.restore();txt(c,'PROTEIN',0,-8,74,'#fff');txt(c,'nutrien penting',0,54,36,'#ffe066')});
 // cards
 const card=(x,p,col,t1,f)=>at(c,x,790,back(p),0,()=>{c.save();c.shadowColor='#14213d33';c.shadowBlur=30;c.shadowOffsetY=12;rr(c,-215,-195,430,390,44,'#fff');c.restore();rr(c,-215,100,430,95,[0,0,44,44],col);txt(c,t1,0,148,46,'#fff');f()});
 const arm=g=>{c.beginPath();c.moveTo(-135,58);c.bezierCurveTo(-90,84,-10,84,40,64);c.bezierCurveTo(86,50,92,10,82,-30);c.lineTo(72,-78);c.lineTo(22,-78);c.lineTo(20,-34);c.bezierCurveTo(-4,-62-g,-66,-66-g,-96,-24);c.bezierCurveTo(-108,-16,-122,-14,-135,-14);c.closePath();fs(c,'#ffb38a',INK,9);rr(c,2,-132,86,62,24,'#ffb38a',INK,9);for(const x of[24,45,66])ln(c,[[x,-126],[x,-100]],INK,6);c.beginPath();c.ellipse(-38,-10-g*.5,46,25+g*.3,-.12,0,TAU);fs(c,'#ff6b6b',INK,6);ell(c,-48,-18-g*.5,18,6,'#ffc4c4')};
 card(290,P(T,w(6)-.1,w(6)+.25),'#ff8c1a','Pembinaan otot',()=>at(c,10,-45,1.15,0,()=>arm(8+6*sin(T*5))));
 card(790,P(T,w(8)-.1,w(8)+.25),'#9b5cff','Pemulihan otot',()=>{at(c,0,-45,1,0,()=>arm(4));c.save();c.translate(0,-45);c.rotate(T*2.2);for(let i=0;i<2;i++){c.beginPath();c.arc(0,0,126,i*Math.PI,i*Math.PI+2.3);fs(c,null,'#2ecc71',15);at(c,126*cos(i*Math.PI+2.3),126*sin(i*Math.PI+2.3),1,i*Math.PI+2.3+Math.PI/2,()=>poly(c,[[-6,-28],[34,0],[-6,28]],'#2ecc71'))}c.restore()});
 // teacher → runner
 const act=w(11);if(T<act){const point=T>w(1);at(c,200,1800,.68,0,()=>{const r=man(c,{hr:point?[170,-600+10*sin(T*8)]:[120,-400],er:point?-1:-1,hl:[-110,-330]},{glasses:1,mouth:'talk',look:[.7,-.5],brow:-.2},T);if(point)ln(c,[r.hr,[r.hr[0]+90,r.hr[1]-110]],'#7a4a24',14)})}
 else{const q=T-act;const x=L(-80,640,eo(P(q,0,.9)))+q*20;shadow(c,x,1792,120);at(c,x,1800,.68,0,()=>man(c,runP(T*13),{brow:.5,mouth:'grin',look:[1,0]},T));for(let i=0;i<5;i++)ln(c,[[x-180-i*26,1420+i*70],[x-290-i*40,1420+i*70]],'#ffffffaa',9)}
},
L5(c,T,d,w){ // prepare shake -> product reveal
 const B=w(7)-.12;
 if(T<B){burst(c,'#9b5cff','#8a47f5',540,800,14,T*.25);dots(c,T,'#fff',110,12,.16);const sk=P(T,w(2),w(2)+.15);
  at(c,430,1560,1.3,0,()=>{const s=sk>0?sin(T*42):0;const r=man(c,{hl:sk?[-175+s*18,-610+s*34]:[-165,-440],hr:sk?[-120+s*18,-500+s*34]:[-60,-470],el:sk?1:1,er:sk?-1:-1,hip:[s*5,-320],tilt:sk?-.1:.1},sk?{eyes:'happy',mouth:'grin',cheek:1}:{mouth:'lick',look:[-.7,.9]},T);
   if(sk){at(c,r.hl[0]+6,r.hl[1]+10,.9,-.3+s*.1,()=>shaker(c,'#8a5230',.75));for(let i=0;i<4;i++){c.save();c.globalAlpha=.7;ln(c,[[-262-i*6,-720+i*60],[-296-i*6,-735+i*60]],'#fff',9);c.restore()}}
  });
  rr(c,-40,1040,1160,70,16,'#ffb347',INK,10);c.fillStyle='#e0862a';c.fillRect(-40,1105,1160,815);c.fillStyle='#00000012';for(let i=0;i<4;i++)c.fillRect(i*300-40,1105,12,815);
  at(c,850,1045,1,0,()=>bottle(c,560,-1,'#ffffff'));
  if(!sk){at(c,190,940,1,0,()=>shaker(c,'#8a5230',.25+.3*P(T,0,w(2))));at(c,262,720,1,-.7,()=>{rr(c,10,-12,110,22,8,'#2f80ff',INK,7);rr(c,-50,-28,70,56,14,'#2f80ff',INK,8)});for(let i=0;i<14;i++){const k=(T*3+i/14)%1;circ(c,212-k*20+rnd(i)*22,745+k*170,9*(1-k*.4),'#c99262')}}
 }else{const q=T-B;burst(c,'#1d6bff','#0f4fd6',540,640,18,T*.3);c.fillStyle=rg(c,540,640,760,'#ffe37a','#ffd60a66','#ffd60a00');c.fillRect(0,0,W,H);
  speed(c,T,540,640,'#ffffff',26);ring(c,540,700,P(q,.16,.8),'#fff',800);ring(c,540,700,P(q,.28,1),'#ffd60a',900);
  const sh=q>.16?(1-P(q,.16,.45))*18*sin(T*80):0;
  at(c,540+sh,1030,1,0,()=>podium(c,430));
  const drop=q<.16?L(-1100,0,ei(q/.16)):0,sq=q<.16?1:1+.07*(1-elas(P(q,.16,.7)));const z=1+.05*ss(P(q,.3,d-B));
  at(c,540+sh,1036+drop,[z*sq,z*(2-sq)],0,()=>bottle(c,800,P(q,.45,1.25),'#ffffff'));
  for(let i=0;i<14;i++){const k=P(q,.16,1),a=i*TAU/14;if(k<1&&k>0)spark(c,540+cos(a)*(300+380*eo(k)),640+sin(a)*(360+380*eo(k)),40*(1-k),i%2?'#ffd60a':'#fff',T*3)}
  at(c,250,1745,.6,0,()=>man(c,{hl:[-130,-690],hr:[130,-690],el:-1,er:1,hip:[0,-325-40*Math.abs(sin(T*9))],fl:[-60,-36*Math.abs(sin(T*9))],fr:[60,-36*Math.abs(sin(T*9))]},{eyes:'star',mouth:'grin',cheek:1},T));
  label(c,'FEX NUTRITION',680,1400,64,'#ff8c1a','#fff',back(P(q,.35,.65)),-.03);label(c,'WHEY PROTEIN',690,1520,64,'#14213d','#ffd60a',back(P(q,w(9)-w(7),w(9)-w(7)+.3)),-.03);
 }
},
L6(c,T,d,w){ // choose flavour → choc → coffee
 const B=w(6)-.05,C=w(10)+.05;
 if(T<B){c.fillStyle='#8a4a24';c.fillRect(0,0,W,H);poly(c,[[600,0],[W,0],[W,H],[480,H]],'#f0b566');poly(c,[[588,0],[612,0],[492,H],[468,H]],'#fff');dots(c,T,'#fff',100,13,.15);
  const s=sin(T*6.5);at(c,215,510,back(P(T,.0,.3))*1.15*(1+.05*Math.max(0,-s)),-.05,()=>glass(c,'choc',T));at(c,865,510,back(P(T,.1,.4))*1.15*(1+.05*Math.max(0,s)),.05,()=>glass(c,'coffee',T));
  shadow(c,540,1642,200);at(c,540,1640,1.25,0,()=>man(c,{tilt:s*.14,lean:s*.08,hl:s<0?[-205,-560]:[-90,-420],hr:s>0?[205,-560]:[90,-420],el:s<0?1:1,er:-1,hip:[s*14,-318]},{eyes:'big',pup:15,look:[cl(s*2.5,-1,1),-.5],mouth:'lick',brow:-.5,bh:8,cheek:1,sweat:1},T));
 }else if(T<C)HL.choc(c,T-B,T);else HL.coffee(c,T-C,T);
},
L7(c,T,d,w){ // can't decide + checklist
 burst(c,'#2f80ff','#2472f0',540,980,16,-T*.25);dots(c,T,'#fff',100,12,.15);const A=w(6)-.1;
 const sw=sin(T*8);const q=P(T,A,A+.35);
 const gx=L(0,-400,ei(q));
 at(c,200+gx*.0,700,1.05*(1-q)*back(P(T,w(2)+.05,w(3)+.15)),-.08+.05*sw,()=>glass(c,'choc',T));at(c,880,700,1.05*(1-q)*back(P(T,w(4)-.1,w(5)+.15)),.08-.05*sw,()=>glass(c,'coffee',T));
 if(q>0)at(c,540,400,back(q),-.02,()=>{c.save();c.shadowColor='#0005';c.shadowBlur=40;c.shadowOffsetY=14;rr(c,-370,-235,740,470,44,'#fff');c.restore();rr(c,-370,-235,740,120,[44,44,0,0],'#ffd60a');txt(c,'SENARAI NAK CUBA',0,-172,60,INK);
  [['Chocolate',w(8),choco],['Coffee',w(10),bean]].forEach((r,i)=>{const y=-30+i*150;at(c,-285,y,.85,.1*sin(T*5+i),()=>r[2](c));txt(c,r[0],-205,y+2,72,INK,null,0,'left');rr(c,232,y-42,84,84,20,'#eaf1fb','#b9cdea',7);const k=P(T,r[1],r[1]+.22);if(k>0)at(c,274,y,back(k)*1.05,0,()=>check(c,k))})});
 shadow(c,540,1662,190);at(c,540,1660,1.16,0,()=>{if(!q)man(c,{tilt:sw*.16,hl:[-62,-560],hr:[62,-560],el:1,er:-1,hip:[sw*16,-318],lean:sw*.06},{eyes:'big',pup:16,look:[cl(sw*3,-1,1),-.2],mouth:'wobble',brow:-.9,bh:6,sweat:1,cheek:1},T);else man(c,{hl:[-165,-655],hr:[165,-655+14*sin(T*16)],el:-1,er:1,hip:[0,-320-14*Math.abs(sin(T*9))]},{eyes:'happy',mouth:'grin',cheek:1},T)});
},
L8(c,T,d,w){ // supplementary option
 bg(c,'#3ddc84','#17b46a','#0c8f55');dots(c,T,'#fff',100,14,.16);floor(c,1420,'#0a7445');circ(c,770,640,420,'#ffffff22');
 const it=[[egg,w(0)],[chicken,w(1)],[milk,w(3)],[shaker,w(6)]];
 rr(c,60,150,960,210,60,'#ffffffee');txt(c,'PROTEIN HARIAN',540,120,0.01,'#fff');
 it.forEach((q,i)=>{const x=175+i*243,p=back(P(T,q[1]-.05,q[1]+.28));if(i==3&&p>0)at(c,x,255,p,0,()=>circ(c,0,0,94+4*sin(T*9),'#ffd60a'));at(c,x,i==1?240:i==3?258:255,p*(i==1?.72:i==3?.7:.95),.08*sin(T*4+i),()=>q[0](c));if(i<3)txt(c,'+',x+121,255,92*back(P(T,it[i+1][1]-.05,it[i+1][1]+.2))+.01,'#17b46a')});
 label(c,'Pilihan tambahan',790,420,46,'#2f80ff','#fff',back(P(T,w(6),w(6)+.3)),.02);
 at(c,800,1030,1,0,()=>{podium(c,265,'#ffd60a','#d99a00');bottle(c,520,P(T,w(4),w(4)+.9),'#ffffff')});
 shadow(c,255,1642,200);at(c,255,1640,1.28,0,()=>{const dr=P(T,w(8),w(8)+.3);const r=man(c,{hl:[-100,-330],hr:mix([150,-500+6*sin(T*5)],[105,-560],ss(dr)),tilt:-.1*dr,er:-1},dr>.5?{eyes:'happy',mouth:'smile',cheek:1}:{mouth:'talk',look:[.6,-.2],brow:-.3},T);at(c,r.hr[0]+8,r.hr[1]-26,.42,-.25*dr,()=>glass(c,'choc',T))});
},
L9(c,T,d,w){ // discipline
 const B=w(7)-.15;
 if(T<B){bg(c,'#ff9a3c','#ff6a1a','#d9480f');burst(c,'#ff8c1a','#ff7a0a',540,760,14,T*.15);dots(c,T,'#fff',100,12,.16);const z=L(1,1.12,ss(P(T,0,B)));
  cam(c,z,540,940,0,()=>{shadow(c,430,1702,230);at(c,430,1700,1.5,0,()=>{const s=sin(T*13);man(c,{hl:[-85,-345],hr:[165+34*s,-545],el:1,er:-1,hip:[0,-320]},{brow:.9,mouth:'talk',look:[.1,0]},T)});
   at(c,810,520,back(P(T,w(2),w(2)+.3)),.04*sin(T*6),()=>{circ(c,0,0,180,'#fff',INK,12);at(c,0,18,1.25,0,()=>shaker(c,'#8a5230',.7))});
   label(c,'Bukan magik!',815,735,54,'#9b5cff','#fff',back(P(T,w(4),w(4)+.3)),-.05)});
 }else{const q=T;bg(c,'#1f4fd8','#16389e','#0e2673');dots(c,T,'#7cc7ff',100,13,.2);
  const pn=(x,y,ww,h,p,col,f,lb,ck)=>at(c,x+ww/2,y+h/2,back(p),0,()=>{c.save();rr(c,-ww/2,-h/2,ww,h,44,col,'#fff',12);c.beginPath();c.roundRect(-ww/2+6,-h/2+6,ww-12,h-12,38);c.clip();f();c.restore();label(c,lb,0,h/2-8,44,INK,'#ffd60a');if(ck>0)at(c,ww/2-30,-h/2+30,back(ck),0,()=>check(c,ck))});
  for(const b of[[60,160,960,400],[60,625,460,370],[560,625,460,370]])rr(c,...b,44,'#ffffff14','#ffffff44',8);
  pn(60,160,960,400,P(q,B,B+.3),lg(c,-200,200,'#ffcf70','#ff8c1a'),()=>{c.fillStyle='#00000018';c.fillRect(-500,140,1000,100);at(c,-320,150,.43,0,()=>man(c,runP(T*13),{brow:.6,mouth:'smile',look:[1,0]},T));at(c,0,150,.43,0,()=>{const r=man(c,curlP(.5+.5*sin(T*6)),{brow:.8,mouth:'grit'},T);DB(c,r.hl,'#2f80ff',.9);DB(c,r.hr,'#2f80ff',.9)});at(c,320,150,.41,0,()=>man(c,strP(T*2.6),{eyes:'closed',mouth:'smile'},T))},'Konsisten bersenam',P(q,w(9),w(9)+.25));
  pn(60,625,460,370,P(q,w(10)-.1,w(10)+.2),lg(c,-200,200,'#7be89f','#2ecc71'),()=>{ell(c,0,-20,185,112,'#fff',INK,10);at(c,-80,-15,.72,0,()=>chicken(c));at(c,15,-58,.72,0,()=>eggcut(c));at(c,12,18,.62,0,()=>broccoli(c));at(c,100,-15,.75,0,()=>rice(c))},'Jaga pemakanan',P(q,w(11)+.2,w(11)+.45));
  pn(560,625,460,370,P(q,w(13)-.1,w(13)+.2),lg(c,-200,200,'#5b3fd6','#2a1a80'),()=>{circ(c,140,-110,42,'#ffe37a');circ(c,122,-120,36,'#4d36c0');for(let i=0;i<6;i++)spark(c,-180+i*52,-150+rnd(i)*60,12+6*sin(T*4+i),'#fff');rr(c,-215,30,430,40,10,'#7a4a24',INK,8);rr(c,-205,-45,24,140,8,'#7a4a24',INK,8);rr(c,-170,-18,110,46,18,'#fff',INK,7);at(c,-105,-28,.56,-1.35,()=>head(c,{eyes:'closed',mouth:'o'},T,98));c.beginPath();c.moveTo(-55,32);c.bezierCurveTo(-50,-40-6*sin(T*3),60,-46,200,-4);c.lineTo(205,32);c.closePath();fs(c,'#2f80ff',INK,8);for(let i=0;i<3;i++){const k=(T*.7+i/3)%1;c.save();c.globalAlpha=sin(k*Math.PI);txt(c,'Z',-50+k*80,-60-k*80,30+k*34,'#fff');c.restore()}},'Cukup rehat',P(q,w(14),w(14)+.25));
  at(c,540,1760,.66,0,()=>{const dn=T>w(14);man(c,dn?{hl:[-165,-655],hr:[165,-655],el:-1,er:1,hip:[0,-322-20*Math.abs(sin(T*10))]}:{hl:[-95,-335],hr:[95,-335]},dn?{eyes:'happy',mouth:'grin',cheek:1}:{brow:.6,mouth:'smile',look:[0,-1]},T)});
 }
},
L10(c,T,d,w){ // sales
 sale(c,T);const pt=P(T,w(8),w(8)+.2);
 ring(c,540,640,P(T,w(4),w(4)+.7),'#fff',800);
 at(c,565,1022,1,0,()=>{podium(c,330);bottle(c,770*(1+.03*Math.max(0,sin(P(T,w(4),w(4)+.5)*Math.PI))),P(T,w(4),w(4)+1),'#ffffff')});
 shadow(c,160,1522,120);at(c,160,1520,.98,0,()=>{const r=man(c,{hl:[-62,-470],hr:T<w(8)?[175,-560+8*sin(T*10)]:[175,-250+10*sin(T*12)],el:1,er:T<w(8)?-1:-1,hip:[0,-322-10*Math.abs(sin(T*7))]},{mouth:T<w(8)?'talk':'grin',eyes:T<w(8)?'normal':'happy',look:[.8,0],cheek:1,brow:-.3},T);at(c,r.hl[0]-12,r.hl[1]-28,.42,0,()=>glass(c,'choc',T))});
 const k=P(T,w(8),w(8)+.45);at(c,L(1400,660,eo(k)),1480,1.35+.05*sin(T*8),0,()=>cart(c,k<1?-T*3:0));if(T>w(12))for(let i=0;i<8;i++)spark(c,660+cos(i*.785+T)*310,1470+sin(i*.785+T)*210,30*(.6+.4*sin(T*9+i)),'#fff',T);
 at(c,930,1380+18*sin(T*9),back(P(T,w(11),w(11)+.3))*.9,.5,()=>arrow(c,'#ff8c1a'));
},
L11(c,T,d,w){ // check flavours + details
 flavours(c,T,w(1),w(3)-.05);const q=w(5);
 at(c,540,1700,.58,0,()=>{const r=man(c,{hl:[-95,-335],hr:T>q?[120,-560]:[150,-600],er:-1},{eyes:T>q?'big':'happy',look:[.2,-.9],mouth:T>q?'o':'grin',cheek:1,brow:-.5},T);if(T>q)at(c,r.hr[0]+50,r.hr[1]-60,1,.6,()=>{rr(c,-10,50,20,90,8,'#ff8c1a',INK,7);circ(c,0,0,58,'#cfe9ffaa',INK,12)})});
 label(c,'Detail produk',265,1390,50,'#fff',INK,back(P(T,w(6),w(6)+.25)),-.05);label(c,'Harga',835,1390,50,'#ffd60a',INK,back(P(T,w(9),w(9)+.25)),.05);
 at(c,860,1620,.8,0,()=>cart(c,0));
},
L12(c,T,d,w){ // workout buddy
 gym(c,T,'#3aa0ff','#7a3cff','#4a1fb8');const b=Math.abs(sin(T*5.2));
 at(c,180,430+14*sin(T*3),.9*back(P(T,w(4)-.1,w(4)+.25)),-.1,()=>glass(c,'choc',T));at(c,900,430-14*sin(T*3),.9*back(P(T,w(5)-.1,w(5)+.25)),.1,()=>glass(c,'coffee',T));
 const z=1+.07*ss(P(T,w(7),w(9)));cam(c,z,540,1000,0,()=>{shadow(c,540,1652,220);at(c,540,1650,1.34,0,()=>{const r=man(c,{hl:[-185,-500],hr:[178,L(-470,-640,b)],el:1,er:1,hip:[0,-318-6*b],fl:[-75,0],fr:[75,0],tilt:.06*sin(T*5)},{eyes:T>w(4)?'star':'happy',mouth:'grin',cheek:1},T);at(c,r.hl[0]-5,r.hl[1]-28,.44,0,()=>glass(c,T>w(5)?'coffee':'choc',T));DB(c,r.hr,'#ffd60a',.9)})});
 for(let i=0;i<7;i++){const k=(T*.5+i/7)%1;c.save();c.globalAlpha=sin(k*Math.PI);at(c,120+i*140,1040-k*820,.7,sin(i+T)*.3,()=>heart(c,['#ff3d71','#ffd60a','#2ecc71'][i%3]));c.restore()}
},
L13(c,T,d,w){ // finale
 sale(c,T);confetti(c,T,60);const pp=i=>back(P(T,i*.1,.3+i*.1));
 at(c,540,1010,1,0,()=>podium(c,500));
 at(c,188,760,pp(1)*1.02,-.05+.02*sin(T*3),()=>glass(c,'choc',T));at(c,892,760,pp(2)*1.02,.05-.02*sin(T*3),()=>glass(c,'coffee',T));
 at(c,540,1016,1+.015*sin(T*6),0,()=>bottle(c,690,P(T,.5,1.4),'#ffffff'));
 label(c,'CHOCOLATE',205,425,42,'#5b2f17','#ffd9a8',pp(3),-.05);label(c,'COFFEE',885,425,42,'#c07a3c','#fff',pp(3),.05);
 label(c,'FEX NUTRITION WHEY PROTEIN',540,225,54,'#ff8c1a','#fff',pp(2));
 at(c,620,1490,1.15+.04*sin(T*9),0,()=>cart(c,0));shadow(c,290,1652,90);at(c,290,1650,.54,0,()=>man(c,{hl:[150,-395],hr:[205,-400],el:1,er:1,lean:.12,hip:[0,-320-14*Math.abs(sin(T*9))]},{eyes:'star',mouth:'grin',cheek:1,look:[.5,0]},T));
 at(c,905,1420+20*sin(T*9),pp(4),.45,()=>arrow(c,'#ff8c1a'));
 label(c,'Troli kuning',640,1715,58,'#ffd60a',INK,pp(4));
}};
function sale(c,T){burst(c,'#1d6bff','#1459e0',540,640,18,T*.25);c.fillStyle=rg(c,540,620,820,'#9fd0ffcc','#5aa4ff55','#5aa4ff00');c.fillRect(0,0,W,H);poly(c,[[-10,1390],[W+10,1290],[W+10,H],[-10,H]],'#ffc400');poly(c,[[-10,1390],[W+10,1290],[W+10,1318],[-10,1418]],'#fff');c.save();c.beginPath();c.moveTo(0,1420);c.lineTo(W,1320);c.lineTo(W,H);c.lineTo(0,H);c.clip();dots(c,T,'#ff8c1a',80,13,.45);c.restore();for(let i=0;i<9;i++)at(c,rnd(i)*W,(rnd(i+9)*1300-T*50+1400)%1400,.5+rnd(i+2)*.4,T+i,()=>rr(c,-22,-22,44,44,10,null,i%2?'#ffd60a88':'#ffffff66',9))}
function flavours(c,T,a,b){bg(c,'#2f80ff','#1d5fe0');dots(c,T,'#fff',100,13,.16);poly(c,[[-10,1290],[W+10,1290],[W+10,H],[-10,H]],'#1446b0');
 [[285,a,'#8a4a24','#4a2410','CHOCOLATE'],[795,b,'#f0c48a','#b9773d','COFFEE']].forEach((q,i)=>at(c,q[0],580,back(P(T,q[1]-.35,q[1])),0,()=>{rr(c,-240,-430,480,870,50,lg(c,-430,440,q[2],q[3]),'#fff',12);for(let k=0;k<5;k++)at(c,-170+(k%3)*170,-330+k*165+12*sin(T*2+k),.55,k+T*.5,i?()=>bean(c):()=>choco(c));if(!i)at(c,0,372,1,0,()=>bottle(c,650,P(T,a+.1,a+1),'#ffffff'));else at(c,0,30,1.5,.02*sin(T*3),()=>glass(c,'coffee',T));label(c,q[4],0,-368,54,i?'#6f3f1e':'#ffd60a',i?'#fff':INK)}))}
const HL={choc(c,q,T){chocBg(c,T);floaters(c,T,()=>choco(c),9,1,P(q,0,.5));zm(c,1+.05*ss(P(q,0,2)),540,640,()=>{at(c,820,700,back(P(q,.15,.5))*1.35,.04*sin(T*3),()=>glass(c,'choc',T));at(c,385,1012,back(P(q,0,.35)),0,()=>bottle(c,740,P(q,.35,1.2),'#ffcf9a'))});label(c,'CHOCOLATE',540,175,76,'#ffd60a','#5b2f17',back(P(q,.2,.5)),-.03)},
 coffee(c,q,T){cofBg(c,T);floaters(c,T,()=>bean(c),11,4,P(q,0,.4));zm(c,1+.05*ss(P(q,0,1.5)),540,640,()=>{c.fillStyle=rg(c,540,640,520,'#fff8e8ee','#fff8e855','#fff8e800');c.fillRect(0,0,W,H);at(c,540,690,back(P(q,0,.3))*1.75,.03*sin(T*3),()=>glass(c,'coffee',T))});label(c,'COFFEE',540,175,76,'#6f3f1e','#fff',back(P(q,.12,.4)),.03)}};
