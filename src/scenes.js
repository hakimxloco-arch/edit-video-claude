const S=[];const sc=(a,b,tr,f)=>S.push({a,b,tr,f});
// 1 ─ HOOK
sc(0,1.7,'',u=>{shake(.48,40);shake(.96,46,.45);
 rays(540,800,18,P.blue,'#5C9DFF',u*.5);
 g.save();g.beginPath();g.moveTo(640,-100);g.lineTo(1300,-100);g.lineTo(1300,2100);g.lineTo(440,2100);g.closePath();g.clip();rays(540,800,18,P.red,'#FF7A6E',-u*.5);g.restore();
 line([[640,-100],[440,2100]],22,'#fff');
 const b=abs(sin(u*11))*26,k=pr(u,-.25,.18,back),r=pr(at(.9),0,.22,back);
 const box=(s,f)=>({hy:-176,tor:8,hl:[72+14*sin(u*14),-8],hr:[96+22*sin(u*14+2),4],el:1,er:1,fl:[-58,-8],fr:[56,-8],kl:-1,kr:-1,f});
 man(lerp(-300,265,k),1230-b,1.72,BLUE,box(1,{b:1,m:'teeth',l:[.8,0]}));
 man(lerp(1400,815,r),1230-abs(cos(u*11))*26,1.72,RED,box(1,{b:1,m:'teeth',l:[.8,0]}),{flip:1});
 big('HOME',285,400,190,'#fff',pop(.02,.22),-.07,480);big('GYM!',795,400,190,P.yellow,pop(.96,.22),.07,480);
 const v=pop(.48,.25);if(v){burst(540,690,200*v,P.yellow,u*2);big('VS',540,695,190,P.red,v,-.08)}
});
sc(1.7,3.74,'zoom',u=>{cam(1+u*.08,540,900,.03*sin(u*3));
 grad('#6B2FD9','#2A0F66');for(let i=0;i<5;i++)spot(120+i*210+sin(u*2+i)*80,1300,170,[P.yellow,P.pink,P.sky,P.green,P.orange][i]);
 floor_('#3DA0FF',G,'#2C80DB');
 man(540,1160,1.15,other('#F2F4FF',"#23263F",{short:'#23263F'}),shrug(.5+.5*sin(u*10),{e:'wide',m:'wob',l:[sin(u*7),0],sweat:1}));
 for(const y of[960,1060]){line([[-200,y],[1280,y]],20,INK);line([[-200,y],[1280,y]],10,y==960?'#fff':P.red)}
 const q=sin(u*26)*5+sin(u*5)*18;
 const pu=f=>({hy:-170,tor:24,hl:[95,30],hr:[100,-10],el:-1,er:1,fl:[-90,-8],fr:[-16,-8],kl:-1,kr:-1,hd:-4,toe:1,f});
 man(318+q,1240,1.75,BLUE,pu({b:1.1,m:'teeth',l:[1,0],sweat:1}));man(762+q,1240,1.75,RED,pu({b:1.1,m:'teeth',l:[1,0],sweat:1}),{flip:1});
 for(let i=0;i<3;i++)star(540+q+(rnd(i+floor(u*12))-.5)*120,690+(rnd(i+9+floor(u*12))-.5)*120,34,P.yellow,u*9);
 const cs=[P.yellow,P.green,P.orange,P.sky,P.pink];for(let i=0;i<5;i++){const a=u*2.4+i*TAU/5;big('?',540+cos(a)*380,430+sin(a)*130,lerp(120,220,(sin(a)+1)/2),cs[i],pop(1.76+i*.1),sin(u*6+i)*.3)}
});
// 2 ─ HOME: push-ups
function livingroom(day=1,tone){grad(tone||'#FF9A1F',tone?tone:'#FF8410',0,G);if(!tone){g.globalAlpha=.25;for(let i=0;i<14;i++)rect(i*160-400,-900,70,H+900,'#fff');g.globalAlpha=1}win(90,330,300,330,day);rr(700,390,230,180,10,'#fff',10);poly([[720,550],[790,450],[850,520],[880,480],[912,550]],P.purple,0);circ(880,430,16,P.yellow,0);floor_(day>.5?'#C2500A':'#5A3A66',G,day>.5?'#A04007':'#4A2E56')}
sc(3.74,6.93,'wipe',u=>{const z=1.0+pr(u,1.9,2.9,eio)*.3;cam(z,lerp(540,420,pr(u,1.9,2.9,eio)),lerp(900,1000,pr(u,1.9,2.9,eio)),-.03*pr(u,1.9,2.9));
 livingroom();plant(960,1230,1.2);ell(520,1330,520,70,P.blueD,8);ell(520,1330,430,50,P.sky,0);
 const tm=[4.35,4.8,5.25,5.85,6.5];let n=0;tm.forEach(t=>{if(T>=t)n++});
 let h=70;const all=[3.9,...tm];for(let i=0;i<5;i++)if(T>=all[i]&&T<all[i+1]){const q=(T-all[i])/(all[i+1]-all[i]);h=lerp(64,156,(1+cos(q*TAU))/2)}if(T>6.5)h=lerp(156,42,pr(at(6.5),0,.35,ei));if(T<3.9)h=156;
 const tr=n>=3?sin(u*70)*(n-2)*2.4:0;
 man(560+tr,1300,1.9,BLUE,pushup(h,n<2?{b:1,m:'teeth',l:[0,.2]}:n<4?{b:-1,m:'teeth',sweat:1}:{e:T>6.5?'x':'wide',b:-1.3,m:'wob',sweat:1}));
 cat(925,1420,1.15,[-.9,(156-h)/90-.4]);
 if(n){const k=pop(tm[n-1],.25);burst(560,560,170*k,n<5?P.yellow:P.red,n);big(n+'',560,565,210,n<5?P.blue:'#fff',k,.1*(n%2?1:-1))}
});
sc(6.93,8.5,'flash',u=>{const z=pr(u,0,1.3,eio);cam(1+.28*z,600,930);rays(620,930,24,'#FFB400','#FFE36B',u*.4);
 for(let i=0;i<4;i++){g.globalAlpha=.16;circ(620,930,260+i*120+sin(u*6+i)*20,'#fff',0)}g.globalAlpha=1;floor_(P.blue,1240);
 const fy=-34-abs(sin(u*5))*24;for(const d of[-1,1])at2(620+d*250,1020+fy,1.3,d*(.25+.18*sin(u*12)),()=>{g.scale(d,1);for(let i=0;i<4;i++)ell(70-i*6,-70+i*36,90-i*16,24,'#fff',7,-.5+i*.18)});
 sofa(620,1240+fy,1.45,{c:P.orange,f:{e:u>.75?'happy':'n',m:'grin',l:[-.6,0],blush:1},sq:sin(u*10)*6});
 ell(620,790+fy+sin(u*6)*10,130,30,null,0);g.beginPath();g.ellipse(620,790+fy,130,30,0,0,TAU);ol(28);g.beginPath();g.ellipse(620,790+fy,130,30,0,0,TAU);ol(14,P.yellow);
 for(let i=0;i<14;i++)spark(140+rnd(i)*860,520+rnd(i+40)*700,abs(sin(u*5+i))*42);
 for(let i=0;i<5;i++){const q=(u*.9+i*.2)%1;heart(420-q*260+sin(q*9+i)*30,900-q*330,1.2+q,P.pink)}
 man(205,1420,1.5,BLUE,{tor:12,hl:[60,70],hr:[95,10+sin(u*14)*10],el:-1,er:-1,hd:sin(u*9)*5,f:{e:'heart',m:'grin',l:[.9,-.3],blush:1}});
 big('SOFA~',610,400,170,'#fff',pop(7.88,.3),-.06+sin(u*5)*.03);
});
sc(8.5,12.24,'iris',u=>{rays(700,620,16,'#FFC400','#FFDD4A',-u*.3);dots('rgba(255,255,255,.35)',60,(x,y)=>max(0,(y-1000)/80));
 // giant sleepy head, extreme close-up
 const nod=T>10?sin(u*3)*.07+.08:sin(u*5)*.04;
 at2(290,1330+sin(u*3)*12,3.5,nod,()=>{circ(0,0,74,'#fff',0);line([[0,56],[0,230]],50,'#fff');line([[0,56],[0,230]],36,INK);line([[0,110],[0,240]],26,P.blue);for(const d of[-1,0,1]){line([[d*14,-58],[d*25,-90+abs(d)*9]],24,'#fff');line([[d*14,-58],[d*25+sin(T*9+d)*2,-90+abs(d)*9]],9,INK)}headart(BLUE,{e:T>10?'sleepy':'n',m:T>11.1?'grin':'flat',l:[.6,-.9]})});
 for(let i=0;i<3;i++)circ(520+i*66,960-i*76,22+i*13,'#fff',8);
 const k=pr(u,.05,.45,back);at2(690,600,k,0,()=>{g.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12;g.moveTo(cos(a)*300+110,sin(a)*225);g.arc(cos(a)*300,sin(a)*225,110,0,TAU)}ol(18);g.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12;g.moveTo(cos(a)*300+110,sin(a)*225);g.arc(cos(a)*300,sin(a)*225,110,0,TAU)}fill('#fff');ell(0,0,310,240,'#fff',0);
  const lazy=pr(at(9.95),0,.3,back);
  // brain on a lounge pillow
  at2(0,160,1,0,()=>{rr(-250,-30,500,80,40,P.purple,9);for(const d of[-1,1])circ(d*250,8,16,P.yellow,7)});
  limb([[-90,60],[-170,40-60*lazy],[-120,-40-90*lazy]],20,'#FF9CC8');limb([[90,60],[180,60],[210,-10+sin(u*13)*40]],20,'#FF9CC8');
  brain(0,20-abs(sin(u*6))*12*(1-lazy),1.45,T<9.95?{e:'n',b:1,m:'talk',l:[-.6,.4]}:{glass:1,m:'talk',l:[-.3,0]});
  if(lazy>0){for(let i=0;i<3;i++){const q=(u*.6+i/3)%1;txt('Z',200+q*90,-90-q*130,50+q*60,P.blue,{st:INK,w:12,s:lazy,r:sin(q*7)*.3})}}
 });
 tag('OTAK KAU',700,255,56,P.yellow,INK,pop(8.6),-.04);
});
sc(12.24,16.58,'iris',u=>{const two=at(14.9);const day=1-pr(u,.3,2.9,eio);cam(1.02+.05*sin(u*.9),540,900,.015*sin(u));shake(14.95,30);
 livingroom(day,mix('#2C2266','#FF9A1F',day));
 g.globalAlpha=.32+.16*sin(u*19)*sin(u*7);poly([[60,1000],[1100,760],[1100,1300],[60,1180]],P.sky,0);g.globalAlpha=1;
 // tv
 rr(-60,1180,240,70,10,'#6B3B22',9);rr(-90,900,230,270,18,INK,8);rr(-80,915,206,236,12,mix(P.red,P.purple,(sin(u*8)+1)/2),0);poly([[0,985],[0,1080],[76,1032]],'#fff',6);
 sofa(650,1290,1.75,{c:P.orange,sq:sin(u*3)*4});
 // blue lounging
 const ch=sin(u*12);
 man(820,1180,1.55,BLUE,{abs:1,hx:-120,hy:-26,tor:52,hd:-34,fl:[-300,10],fr:[-310,-40+sin(u*4)*8],kl:1,kr:1,hl:[-70,-46],hr:[lerp(-60,24,(ch+1)/2),lerp(-60,-118,(ch+1)/2)],el:-1,er:-1,f:{e:T>14.1?'happy':'wide',m:ch>0?'grin':'smile',l:[-1,.1],blush:1}},{noshadow:1});
 at2(700,1120,1.2,.1,()=>{poly([[-50,-60],[50,-60],[38,40],[-38,40]],'#fff',8);for(let i=-1;i<2;i++)rect(i*30-8,-56,15,92,P.red);for(let i=0;i<6;i++)circ(-44+i*18,-68-rnd(i)*14,16,'#FFF1B8',6)});
 for(let i=0;i<7;i++){const q=(u*1.3+i/7)%1;circ(720+sin(i*9)*90*q,1040-q*190+q*q*300,13,'#FFF1B8',5)}
 cat(430,1290,1.0,[-.9,0],'s');
 // clock + label
 const a=u*u*3.2;clock(540,610,150+8*sin(u*20)*(two>0?1:0),a*.25,a*3);
 if(T<14.85){tag('5 MINIT',540,350,92,'#fff',P.blue,pop(13.0),.03);if(T>13.5)line([[330,370],[330+420*pr(at(13.5),0,.25),330]],20,P.red)}
 else{big('2 JAM!!',540,345,210,P.yellow,pop(14.95,.3),sin(u*12)*.04)}
 const ep=1+floor(pr(u,.3,3.6,x=>x)*7);tag('EP '+ep,905,745,54,P.red,'#fff',pop(12.6),.06);
});
// 3 ─ GYM
function gymbg(a,b,fl,f2){grad(a,b,0,G);g.globalAlpha=.16;for(let i=-3;i<9;i++)poly([[i*200,-900],[i*200+90,-900],[i*200-260,G],[i*200-350,G]],'#fff',0);g.globalAlpha=1;for(const x of[70,420,770]){rr(x,560,240,330,24,'rgba(255,255,255,.07)',5,'rgba(255,255,255,.22)')}floor_(fl||'#37108A',G,f2||'#5526B5')}
sc(16.58,18.5,'wipe',u=>{cam(1+.16*pr(u,0,1.7,eio),540,960);gymbg('#8A3FF0','#6423CF','#37108A','#5526B5');
 const o=pr(u,.1,.6,eio);rr(170,560,740,670,10,'#FFF6C9',12);g.save();g.beginPath();g.rect(176,566,728,660);g.clip();rays(540,1000,20,'#FFF1A8','#FFE063',u);rack(540,1230,1.5);rect(176-364*o,566,364,660,P.blueD);rect(540+364*o,566,364,660,P.blueD);line([[540-364*o-30,850],[540-364*o-30,960]],16,'#fff');line([[540+364*o+30,850],[540+364*o+30,960]],16,'#fff');line([[540-364*o,566],[540-364*o,1230]],8,INK);line([[540+364*o,566],[540+364*o,1230]],8,INK);g.restore();rr(170,560,740,670,10,null,14);
 const n=(u*14%7)<.6?.4:1;rr(250,360,580,170,30,'#23123F',10);g.globalAlpha=n;txt('GYM',540,450,150,P.pink,{st:'#fff',w:10});g.globalAlpha=1;
 const x=lerp(-220,540,pr(u,0,1.25));const wk=u<1.25;
 man(x,1330,1.75,RED,wk?walk(u,{glass:1,m:'smile',l:[.7,0]},11):{hl:[-60,60],hr:[58,-44],el:1,er:-1,hd:-6,f:{glass:1,m:'grin',l:[0,0]}},{after:({aL})=>{at2(aL[2][0],aL[2][1],1,0,()=>{line([[-40,40],[0,0],[40,40]],9,INK);rr(-66,36,132,66,26,P.purple,8);line([[-30,38],[-30,100]],7,P.yellow);line([[30,38],[30,100]],7,P.yellow)})}});
 if(!wk){for(let i=0;i<5;i++)spark(660+rnd(i)*160,830+rnd(i+5)*120,abs(sin(u*8+i))*36)}
});
sc(18.5,21.16,'whip',u=>{const z=pr(at(20.3),0,.25,back);cam(1+.06*pr(u,0,2)+.05*z,540,960,-.04+.05*pr(u,0,2));shake(20.36,34,.5);gymbg('#8A3FF0','#5A1CC0','#37108A','#5526B5');
 for(let i=0;i<3;i++)spot(200+i*340,1260,190,[P.yellow,P.sky,P.pink][i]);
 const L=(sin(u*5)+1)/2,fx=T>20.3?(sin(u*22)+1)/2:0;
 const lift=(x,s,c,sh,ph)=>{const k=(sin(u*5+ph)+1)/2,hy=lerp(-10,-150,k);man(x,1235,s,other(c,sh,{buff:1}),{hy:-180,hl:[-46,hy],hr:[46,hy],el:1,er:-1,fl:[-70,-8],fr:[70,-8],f:{b:1,m:'teeth',l:[0,.7]}},{flex:max(k*.5,fx),after:({aL,aR})=>bar((aL[2][0]+aR[2][0])/2,aL[2][1],260,0,[c==P.green?P.red:P.green,P.yellow],70)})};
 lift(175,1.5,P.green,'#fff',0);lift(905,1.5,P.orange,'#fff',2);
 man(540,1235,1.8,other(P.purple,P.yellow,{buff:1,band:P.red}),Object.assign(flexP(T>20.3?fx:L*.4,{b:1,m:'grin',l:[0,.9]}),{hl:[-60,-90],hr:[60,-90]}),{flex:fx});
 const jaw=T>19.5?lerp(20,92,pr(at(19.5),0,.4,back)):20;const tr=sin(u*60)*4;
 man(540+tr,1440,.95,RED,{hl:[-30,60],hr:[30,60],el:1,er:-1,hd:0,f:{e:'wide',b:-1,m:jaw>22?'jaw':'o',jaw,l:[0,-1],sweat:1}});
 if(z>0){big('SADO!!',540,335,185,P.yellow,z,-.05+sin(u*30)*.015)}
});
sc(21.16,24.05,'zoom',u=>{const z=pr(at(21.9),0,.8,eio);rays(540,900,20,'#1C5BEA','#4A88FF',u*.35);dots('rgba(255,217,31,.9)',54,(x,y)=>max(0,(abs(y-800)-330)/26));
 g.save();cam(1+.2*z,lerp(540,650,z),lerp(900,930,z));
 at2(0,0,1,0,()=>poly([[-500,1180],[120,1130],[330,1190],[620,1120],[850,1180],[1600,1110],[1600,2400],[-500,2400]],P.yellow,10));
 const fl=abs(sin(u*4))*18;
 man(250,1195-fl,1.35,other(P.green,P.yellow,{buff:1,cape:P.purple,mask:INK}),{hl:[-20,92],hr:[30,-168],el:1,er:-1,fl:[-60,-8],fr:[60,-8],f:{b:1,m:'grin'}},{flex:.5});
 man(560,1130-fl*.6,1.55,other(P.purple,P.orange,{buff:1,cape:P.red,mask:P.yellow}),{hl:[46,96],hr:[-46,96],el:1,er:-1,fl:[-66,-8],fr:[66,-8],f:{b:1,m:'smile'}},{flex:(sin(u*9)+1)/2});
 // red as a shrub with a tray, the sidekick extra
 const X=870,Y=1290;for(const q of[[-90,-130,70],[90,-130,70],[-60,-210,70],[60,-210,70],[0,-130,100]])circ(X+q[0],Y+q[1],q[2],P.green,10);
 man(X,Y,1.02,RED,{hl:[-95,-60+sin(u*12)*16],hr:[95,-60-sin(u*12)*16],el:-1,er:1,hd:sin(u*3)*6,f:{e:'n',b:-1.2,m:'sad',l:[-.7,-.7],sweat:1}});
 for(const q of[[-70,-90,66],[70,-90,66],[0,-70,74]])circ(X+q[0],Y+q[1],q[2],P.greenD,10);for(const q of[[-70,-90,58],[70,-90,58],[0,-70,68]])circ(X+q[0],Y+q[1],q[2],P.greenD,0);circ(X-60,Y-110,11,P.red,5);circ(X+66,Y-70,11,P.red,5);
 const k=pop(21.95,.3);if(k){tag('WATAK SAMPINGAN',765,735,46,P.red,'#fff',k,.05);at2(X,808+sin(u*10)*12,k,0,()=>poly([[-18,-34],[18,-34],[18,0],[40,0],[0,42],[-40,0],[-18,0]],P.yellow,8))}
 g.restore();if(T>23.05)big('SUPERHERO!',540,215,150,P.yellow,pop(23.1,.3),-.04);
});
// 4 ─ home pros
sc(24.05,27.27,'wipe',u=>{cam(1.04-.04*pr(u,0,2),540,900);grad('#4CC3FF','#C7F2FF',0,G);at2(850,420,1,u*.5,()=>star(0,0,150,P.yellow,0,12,.78,9));at2(850,420,1,0,()=>face(P.yellow,{e:'happy',m:'grin',blush:1}));
 for(let i=0;i<4;i++)cloud(((i*370+u*60)%1500)-200,520+(i%3)*110,1+.3*(i%2));
 for(let i=0;i<5;i++)circ(i*270,1290,210,mix('#2FD36B','#14A85A',i%2),9);
 const b=abs(sin(u*7));house(540,1235,1.35,1+.07*sin(u*14));floor_('#49DE7E',G,'#3CC96E');
 const k=abs(sin(u*6.5));man(540,1400-k*60,1.45,BLUE,jack(k,{e:T>26.3?'star':'happy',m:'grin',l:[0,0]}));
 for(const q of[[165,1410,3],[925,1410,1.3]])plant(q[0],q[1],1.05);cat(300,1480,.9,[.9,-k],'s');
 if(T>26.35){confetti(at(26.35),80,540,700);big('+ KELEBIHAN',540,300,130,P.yellow,pop(26.4,.3),-.04)}
});
sc(27.27,28.63,'whip',u=>{rays(540,1000,16,'#14B863','#2FD07A',u*.6);floor_('#0B7A42',G);
 const h=at(27.95);const fly=h>0?h:0;
 at2(700+fly*1100,900-fly*900+fly*fly*500,1-.25*min(1,fly),-.12+fly*9,()=>{rr(-230,-145,460,290,30,P.purple,11);rect(-225,-95,450,52,INK);txt('MEMBERSHIP',0,10,58,'#fff');txt('RM$$$ / bulan'.replace('$$$','???'),0,85,46,P.yellow)});
 const kk=pr(u,.3,.62,eo)*(1-pr(u,1,1.25));
 man(330,1260-kk*50,1.75,BLUE,{hy:-190,tor:-20*kk,fl:[-20,-8],fr:[lerp(34,182,kk),lerp(-8,-205,kk)],kr:-1,hl:[-80,20+20*kk],hr:[70,-30],el:1,er:-1,toe:1,f:{b:1,m:h>0?'grin':'teeth',l:[.8,0]}});
 if(h>0&&h<.25)burst(600,920,190*(1-h*2),P.yellow,1);
 for(let i=0;i<13;i++){const q=(u*.95+rnd(i))%1;coin(60+rnd(i+6)*960,-80+q*1400,38,u*8+i)}
 big('RM0',700,520,250,P.yellow,pop(28.0,.25),.07+sin(u*14)*.02);
});
sc(28.63,29.7,'whip',u=>{rays(300,900,22,'#FF8A1F','#FFA544',u);speed(26,'rgba(255,255,255,.75)',u);floor_(P.blue,G);
 const w=abs(sin(u*14));at2(700,730,1+.05*w,sin(u*10)*.1,()=>{rr(-28,-250,56,60,10,P.yellow,9);clock(0,0,200,u*2,u*16)});
 man(470,1260,1.95,BLUE,run(u,{e:'star',m:'grin',l:[.9,0]},17,22));
 for(let i=0;i<5;i++){const q=(u*3+i/5)%1;g.globalAlpha=1-q;circ(280-q*260,1230-q*50,24+q*46,'#fff',0);g.globalAlpha=1}
 big('JIMAT MASA',540,350,150,'#fff',pop(28.68,.25),-.05);
});
sc(29.7,31.79,'iris',u=>{const k=u/1.93,i=min(2,floor(k*3)),D=[['6 PAGI','#FF8410','#FFD76B',P.orange],['3 PETANG','#3EB8FF','#B6ECFF',P.blue],['11 MALAM','#1E1658','#5B3BB8',P.purple]][i],l=k*3-i;
 grad(D[1],D[2],0,G);const a=lerp(-1.1,1.1,l),sx=540+sin(a)*520,sy=930-cos(a)*330;if(i<2)star(sx,sy,110,P.yellow,u,12,.78,9);else{circ(sx,sy,90,'#FFF6C9',9);for(let j=0;j<22;j++)spark(rnd(j)*W,rnd(j+8)*1000,8+7*sin(u*8+j))}
 floor_(i==2?'#3B2A80':'#F7B267',G,i==2?'#33246F':'#E89A4C');
 rr(120,1090,330,140,26,'#fff',10);rr(90,980,50,250,16,'#8A4B2A',9);rr(140,1050,110,70,24,P.sky,8);rr(230,1080,225,120,24,P.red,9);
 const q=(1-cos(u*9))/2;man(660,1290,1.75,Object.assign({},BLUE,i!=1?{band:0,sleep:P.purple,shirt:P.sky,short:P.sky,shoe:P.pink}:{}),squat(q,i==0?{e:'sleepy',m:'o',l:[.4,0]}:i==1?{m:'grin',l:[.4,0]}:{e:'happy',m:'smile',l:[.4,0]},[74,30]),{after:({aR})=>dumb(aR[2][0],aR[2][1],.9,0,P.green)});
 tag(D[0],540,360,110,'#fff',D[3],back(cl(l*4)),[-.05,.04,-.03][i]);
});
// 5 ─ gym pros
sc(31.79,34.27,'wipe',u=>{const i=T<32.56?0:T<33.3?1:2;const c=[['#FF9A1F','#F27400'],['#8A3FF0','#5A1CC0'],['#22BD6A','#149552']][i];const l=[at(31.79),at(32.56),at(33.3)][i];cam(1.14-.14*pr(l,0,.25),540,960,[.03,-.04,.03][i]);gymbg(...c);
 if(i==0){rack(820,1230,1.2);at2(470,1330,1,0,()=>{for(let j=0;j<9;j++)line([[-300+((j*80-u*900)%720+720)%720,0],[-280+((j*80-u*900)%720+720)%720,0]],10,'#fff');rr(-330,-20,700,46,22,null,9);line([[330,0],[390,-430]],30,INK);line([[330,0],[390,-430]],16,'#C9D1EA');rr(320,-500,130,90,16,P.blue,9);txt((floor(u*40)+'').padStart(2,'0'),385,-455,54,'#fff')});man(430,1305,1.75,RED,run(u,{m:'grin',l:[.8,0],sweat:1},16,14))}
 if(i==1){for(const x of[140,940])line([[x,1230],[x,620]],30,INK);const k=(1-cos(l*11))/2;line([[330,1280],[760,1280]],0.1,INK);man(540,1290,1.75,RED,{hy:lerp(-196,-120,k),fl:[-70,-8],fr:[70,-8],kl:1,kr:-1,hl:[-88,-18],hr:[88,-18],el:1,er:-1,f:{b:1,m:'teeth',sweat:1}},{after:({sh,aL})=>{}});
  const by=1290+1.75*(lerp(-196,-120,k)-130);bar(540,by,400,sin(l*20)*.02,[P.yellow,P.green],120)}
 if(i==2){line([[120,1230],[120,520],[960,520],[960,1230]],34,INK);line([[120,1230],[120,520],[960,520],[960,1230]],18,P.yellow);const k=(1-cos(l*10))/2,dy=lerp(0,-170,k);man(540,1130+dy*1,1.75,RED,{abs:1,hy:-120,hl:[-96,(520-1130-dy)/1.75],hr:[96,(520-1130-dy)/1.75],el:1,er:-1,fl:[-30,50],fr:[40,40],kl:1,kr:1,f:{b:1,m:k>.5?'grin':'teeth',l:[0,-.6],sweat:1}},{noshadow:1})}
 tag(['LARI','ANGKAT','TARIK'][i],[330,540,540][i],380,100,P.yellow,INK,back(cl(l*5)),[-.06,.05,-.04][i]);
});
sc(34.27,36.1,'flash',u=>{cam(1+.05*abs(sin(u*7)),540,960,.02*sin(u*7));grad('#1A0B45','#6A1BA6',0,G);const cs=[P.red,P.green,P.sky,P.yellow,P.pink,P.orange];
 for(let i=0;i<9;i++){const h=120+abs(sin(u*9+i*1.3))*420;rr(i*124-10,G-h,98,h+20,14,cs[i%6],0);}
 rect(-100,0,W+200,G,'rgba(26,11,69,.45)');for(let i=0;i<6;i++){g.globalAlpha=.4;const a=sin(u*3+i*1.1)*.7;poly([[540,250],[540+sin(a)*1700-130,250+cos(a)*1700],[540+sin(a)*1700+130,250+cos(a)*1700]],cs[i],0)}g.globalAlpha=1;
 line([[540,-100],[540,200]],10,INK);circ(540,290,100,'#DDE4FF',9);g.save();g.beginPath();g.arc(540,290,95,0,TAU);g.clip();for(let i=-5;i<6;i++)for(let j=-5;j<6;j++)if((i+j+floor(u*10))%3==0)rect(540+i*26,290+j*26,24,24,cs[(i*i+j*j)%6]);g.restore();
 floor_('#2D1470',G,'#4A26A8');const b=i=>abs(sin(u*7+i*.0));const cw=(x,y,s,c,sh,i)=>{const k=b(i);man(x,y-k*70,s,other(c,sh),{hy:-190,hl:[-60,-130+20*sin(u*14)],hr:[60,-130+20*cos(u*14)],el:-1,er:1,fl:[-40-20*k,-8],fr:[40+20*k,-8],hd:sin(u*7+i)*12,f:{e:'happy',m:'grin'}})};
 cw(150,1190,1.15,P.green,'#fff',0);cw(930,1190,1.15,P.orange,P.blueD,1);cw(330,1230,1.3,P.purple,P.yellow,2);cw(760,1230,1.3,P.yellow,P.purple,3);
 const k=b(0);man(540,1380-k*80,1.7,RED,{hy:-190,hl:[-54,-140],hr:[54,-140],el:-1,er:1,fl:[-40-30*k,-8-20*k],fr:[40+30*k,-8-20*k],f:{e:'star',m:'grin'}},{after:({aL,aR})=>{dumb(aL[2][0],aL[2][1],.8,0,P.green);dumb(aR[2][0],aR[2][1],.8,0,P.green)}});
 if(T>35.55)big('SEMANGAT!',540,455,150,P.yellow,pop(35.6,.25),sin(u*14)*.05);
});
sc(36.1,38.37,'wipe',u=>{cam(1.02,540,920);grad('#FFFFFF','#EEF2FA',0,G);BGK='r';for(let i=0;i<14;i++){line([[i*90,0],[i*90,G]],3,'#DFE5F2');line([[0,i*90],[W,i*90]],3,'#DFE5F2')}floor_(P.blue,G);line([[-200,1296],[1300,1122]],14,P.yellow);
 const ok=T>37.25,k=(1-cos(u*(ok?6:8)))/2;
 man(250,1300,1.75,other(P.green,'#fff',{visor:P.orange,num:'PT'}),{hl:[-50,70],hr:[lerp(70,128,.5+.5*sin(u*10)),-46],el:1,er:-1,f:{b:ok?undefined:1,e:ok?'happy':'n',m:'talk',l:[.9,0]}});
 const p=ok?squat(k,{m:'grin',l:[-.6,0],e:'happy'}):Object.assign(squat(k,{e:'wide',b:-1,m:'wob',sweat:1,l:[-.6,0]}),{tor:62*k+6*sin(u*22),hl:[70+20*sin(u*20),60],hr:[60,-40+40*sin(u*17)]});
 man(740,1300,1.75,RED,p,{flip:1});
 if(ok){const a=pop(37.28);g.globalAlpha=.9;line([[720+45*k,830+90*k],[790,1100]],12,P.yellow);g.globalAlpha=1;check(900,640,2.3,P.green,a);for(let i=0;i<6;i++)spark(560+rnd(i)*460,620+rnd(i+3)*400,abs(sin(u*7+i))*34)}else cross(900,640,2.3,pop(36.4)*(1+.08*sin(u*20)));
 tag('TEKNIK',540,370,110,'#fff',P.blue,pop(36.95),-.04);
});
// 6 ─ the question
sc(38.37,40.2,'zoom',u=>{rect(-200,-200,760,2400,P.blue);rect(540,-200,900,2400,P.red);rays_split(u);floor_(P.yellow,G);
 const a=sin(u*5.2)*.22;poly([[540,1040],[640,1250],[440,1250]],P.yellow,10);
 at2(540,1030,1,a,()=>{rr(-460,-18,920,36,16,'#fff',10);});
 const L=(d)=>[540+d*340*cos(a),1030+d*340*sin(a)];const q=L(-1),r=L(1);
 man(q[0],q[1]-14-max(0,cos(u*5.2))*26,1.3,BLUE,{hl:[-90,-20+sin(u*13)*30],hr:[90,-20-sin(u*13)*30],el:-1,er:1,f:{e:'wide',m:'o',l:[.9,0],b:-1}},{noshadow:1});
 man(r[0],r[1]-14-max(0,-cos(u*5.2))*26,1.3,RED,{hl:[-90,-20+sin(u*13)*30],hr:[90,-20-sin(u*13)*30],el:-1,er:1,f:{e:'wide',m:'o',l:[-.9,0],b:-1}},{noshadow:1});
 big('?',540,450,330,P.yellow,pop(39.04,.35)*(1+.06*sin(u*12)),sin(u*6)*.18);
});
function rays_split(u){g.globalAlpha=.16;for(let i=0;i<16;i++){const q=u*.4+i*TAU/16;poly([[540,800],[540+cos(q)*2400,800+sin(q)*2400],[540+cos(q+.2)*2400,800+sin(q+.2)*2400]],'#fff',0)}g.globalAlpha=1;line([[540,-200],[540,2100]],14,'#fff')}
sc(40.2,41.32,'iris',u=>{const z=pr(u,0,1,ei);cam(1+.35*z,540,900);rect(-900,-900,3000,4000,'#12082E');for(let i=0;i<9;i++){const x=i<5?i*62-60:W+300-i*62;rr(x-30,-200,90,1500,30,i%2?'#B3152E':'#D42A45',7)}floor_('#3B1F6B',G);
 g.globalAlpha=.35;poly([[480,-200],[600,-200],[900,1300],[180,1300]],'#FFF1A8',0);ell(540,1300,360,60,'#FFF1A8',0);g.globalAlpha=1;
 const t=sin(u*55)*(3+10*z);at2(540+t,850,1+.1*sin(u*16),t*.006,()=>{rr(-190,-125,380,250,20,P.yellow,11);poly([[-185,-118],[0,40],[185,-118]],'#FFE97A',9);star(0,0,50,P.red,u*3)});
 const c=s=>({tor:20,hl:[70,10+sin(u*50)*5],hr:[80,-20+sin(u*50)*5],el:-1,er:-1,f:{e:'wide',b:-1,m:'teeth',l:[.9,-.3],sweat:1}});man(205,1290,1.55,BLUE,c());man(875,1290,1.55,RED,c(),{flip:1});
 for(let i=0;i<9;i++)spark(200+rnd(i)*700,500+rnd(i+4)*600,abs(sin(u*9+i))*26,P.yellow);
});
sc(41.32,43.3,'flash',u=>{shake(41.36,34);shake(42.24,60,.55);const k=T>42.24;rays(540,760,22,k?'#FFC400':P.blue,k?'#FFE04D':'#5C9DFF',u*.9);
 if(k){const b=at(42.24);for(let i=0;i<3;i++){g.globalAlpha=max(0,.8-b*1.3);g.beginPath();g.arc(540,760,b*1700+i*120,0,TAU);ol(50-i*12,'#fff');g.globalAlpha=1}}
 const j=abs(sin(u*6.5));const p=f=>({hy:-200,hl:[-66,-138],hr:[66,-138],el:-1,er:1,fl:[-60*j-20,-8-50*j],fr:[60*j+20,-8-50*j],kl:1,kr:-1,f});
 floor_(k?P.blue:P.yellow,1420);man(270,1580-j*150,1.35,BLUE,p({e:'star',m:'grin'}));man(810,1580-abs(cos(u*6.5))*150,1.35,RED,p({e:'star',m:'grin'}));
 big('TEMPAT YANG',540,330,140,'#fff',pop(41.36,.2),-.03);big('BUAT KAU',540,490,140,'#fff',pop(41.84,.2),.02);
 if(k)at2(540,700,1+.03*sin(u*16),-.04,()=>big('KONSISTEN!',0,0,220,P.blue,ela(cl(at(42.24)/.7)),0,1010));
 if(k)confetti(at(42.24),110,540,760);
});
// 7 ─ doesn't matter where
sc(43.3,45.08,'whip',u=>{const k=(1-cos(u*9))/2,a=pr(u,0,.3),b=pr(u,.45,.75);
 const curl=f=>({hl:[lerp(-52,-64,k),lerp(140,-20,k)],hr:[lerp(52,64,k),lerp(140,-20,k)],el:1,er:-1,f});const dd={after:({aL,aR})=>{dumb(aL[2][0],aL[2][1],.85,0,P.yellow);dumb(aR[2][0],aR[2][1],.85,0,P.yellow)}};
 g.save();g.beginPath();g.rect(0,0,W,760);g.clip();g.translate(-W*(1-a),0);grad('#FF9A1F','#FF8410',0,760);win(80,240,230,250);plant(960,690,1.1);rect(-100,690,1300,200,'#C2500A');line([[-100,690],[1200,690]],9,INK);man(540,725,1.18,BLUE,curl({m:'grin',b:1}),dd);tag('RUMAH',860,290,64,P.blue,'#fff',pop(43.8));g.restore();
 g.save();g.beginPath();g.rect(0,760,W,1200);g.clip();g.translate(W*(1-b),0);grad('#8A3FF0','#5A1CC0',760,1330);rack(190,1280,.9);rack(930,1280,.9);rect(-100,1280,1300,700,'#37108A');line([[-100,1280],[1200,1280]],9,INK);man(540,1330,1.08,RED,curl({m:'grin',b:1}),dd);tag('GYM',870,870,64,P.red,'#fff',pop(44.45));g.restore();
 line([[0,760],[W,760]],20,'#fff');check(200,620,1.7,P.green,pop(44.1));check(200,930,1.7,P.green,pop(44.75));
});
sc(45.08,47.72,'zoom',u=>{const i=floor(u/.49)%5,l=(u%.49)/.49;cam(1.06-.06*eo(l),540,960);
 if(i==0){livingroom()}
 if(i==1){gymbg('#8A3FF0','#5A1CC0');rack(540,1230,1.9)}
 if(i==2){grad('#35B8FF','#FFE9A8',0,G);circ(820,480,110,P.yellow,0);rect(-100,960,1300,300,'#1E8BE0');for(let j=0;j<8;j++)line([[j*160-60+sin(u*5)*20,1010+j%3*60],[j*160+20+sin(u*5)*20,1010+j%3*60]],9,'#fff');floor_('#FFD98A',G);at2(150,1260,1,-.12,()=>{line([[0,0],[40,-560]],46,INK);line([[0,0],[40,-560]],30,'#A9683A');for(let j=0;j<6;j++)ell(40+cos(j*1.05)*120,-570+sin(j*1.05)*50,130,34,P.green,8,j*1.05)})}
 if(i==3){grad('#6BE0A0','#E4FFD9',0,G);for(let j=0;j<4;j++){rr(j*320+30,900,50,340,10,'#8A4B2A',8);circ(j*320+55,820,150,[P.green,'#8BE04A'][j%2],9)}floor_('#49DE7E',G)}
 if(i==4){grad('#1A1046','#4A2FA0',0,G);circ(540,700,340,'#EDEBFF',9);circ(430,620,60,'#CFCBF2',0);circ(640,790,84,'#CFCBF2',0);for(let j=0;j<24;j++)spark(rnd(j)*W,rnd(j+5)*900,14);floor_('#9C97D6',G)}
 man(540,1300-(i==4?40+30*sin(u*5):0),1.95,BLUE,run(u,{e:T>46?'happy':'n',m:'grin',l:[.6,0]},13,10));
 tag(['RUMAH','GYM','PANTAI','TAMAN','BULAN?!'][i],540,290,110,'#fff',[P.orange,P.purple,P.blue,P.greenD,INK][i],back(cl(l*3.5)),i%2?.04:-.04);
});
sc(47.72,50.42,'wipe',u=>{rays(540,700,18,P.blueD,'#1A62DB',u*.3);const n=min(30,floor(pr(u,.1,2.15,eio)*30));
 at2(540,250,1,-.015+.01*sin(u*4),()=>{rr(-410,20,820,790,36,'#fff',12);rr(-410,20,820,130,36,P.red,12);txt('30 HARI KONSISTEN',0,86,66,'#fff',{max:740});for(const x of[-280,280])rr(x-16,-20,32,80,14,'#DDE2F5',8);
  for(let i=0;i<30;i++){const x=-325+(i%6)*130,y=225+floor(i/6)*125;rr(x-54,y-52,108,104,18,i<n?'#E6FBEF':'#EEF1FA',5,'#B9C0DA');if(i<n){const k=i>=n-2?1.25:1;check(x,y,1.0,P.green,k)}else txt(i+1+'',x,y,44,'#9AA3C4')}});
 floor_('#0A2E7A',1290);const f=(x,s,c)=>{const q=sin(u*16+x)*14;g.beginPath();g.moveTo(x,1290);g.bezierCurveTo(x-120*s,1260,x-70*s,1170,x+q,1290-210*s);g.bezierCurveTo(x+70*s,1180,x+120*s,1250,x,1290);fill(c);ol(8)};
 const X=lerp(-100,560,pr(u,0,2.1,eio));f(X-150,1,P.orange);f(X-150,.6,P.yellow);f(X-60,.8,P.red);
 man(X,1420,1.3,BLUE,run(u,{b:1,m:'grin',l:[.8,0]},15,18));man(X+310,1420,1.3,RED,run(u+.2,{b:1,m:'grin',l:[.8,0]},15,18));
 if(n>=30)confetti(at(49.9),70,540,700);
});
// 8 ─ motivation
sc(50.42,53.14,'iris',u=>{const t=pr(at(52.1),0,.35,back);cam(1+.1*pr(u,0,2.5,eio),600,930);grad('#3A2A8C','#8A5BE8',0,G);floor_('#2A1D66',G,'#35267E');g.globalAlpha=.25;poly([[620,300],[1000,300],[1150,1320],[480,1320]],P.yellow,0);g.globalAlpha=1;
 rr(520,400,470,850,230,P.yellow,12);g.save();g.beginPath();g.roundRect(552,432,406,786,200);g.clip();rays(755,800,18,'#8FE3FF','#C4F3FF',u*.6);man(755,1190,1.28,other(P.blue,'#fff',{buff:1,band:P.yellow}),t>0?{hl:[-30,90],hr:[-112,-20],el:1,er:1,fl:[-60,-8],fr:[60,-8],f:{b:1,m:'talk',l:[-.8,.2]}}:Object.assign(flexP((sin(u*6)+1)/2,{glass:1,m:'grin'}),{hl:[-60,-96],hr:[60,-96]}),{flex:(sin(u*8)+1)/2});for(let i=0;i<6;i++)spark(590+rnd(i)*330,500+rnd(i+3)*500,abs(sin(u*6+i))*36);g.restore();rr(552,432,406,786,200,null,9);
 man(260,1340,1.6,BLUE,t>0?{hl:[-50,60],hr:[50,60],tor:-10,hy:-196-20*sin(cl(at(52.1)/.4)*PI),f:{e:'wide',m:'o',l:[.9,0],b:-1}}:{hl:[40,106],hr:[66,-52],el:1,er:1,tor:6,hy:-186,hd:8,f:{e:'sleepy',m:'sad',l:[.9,-.1]}});
 if(!t){at2(270,540,1,0,()=>{rr(-60,-90,120,18,6,P.orange,7);rr(-60,72,120,18,6,P.orange,7);poly([[-48,-72],[48,-72],[6,0],[48,72],[-48,72],[-6,0]],'#fff',7);poly([[-30,-40],[30,-40],[4,-6],[-4,-6]],P.yellow,0);poly([[-38,68],[38,68],[0,30+10*sin(u*4)]],P.yellow,0);line([[0,0],[0,60]],5,P.yellow)})}
 else big('MULA!',330,600,130,P.yellow,t,-.08+sin(u*20)*.02);
});
sc(53.14,57.55,'wipe',u=>{const d=u/4.08,top=pr(at(56.55),0,.45,eio);const c1=mix('#1B1F6B','#3EB8FF',d*1.1),c2=mix('#7A3FB8','#FFD76B',d*1.3);cam(1+.12*top,540,950);grad(c1,c2,0,1300);
 star(760,lerp(1300,560,eio(cl(d*1.15))),170,P.yellow,u*.3,16,.84,0);if(d<.4)for(let i=0;i<20;i++){g.globalAlpha=1-d*2.5;spark(rnd(i)*W,rnd(i+5)*800,14)}g.globalAlpha=1;
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){const x=((i*420-u*(j?170:80))%2100+2100)%2100-400;poly([[x-330,1400],[x,760+j*190+rnd(i+j*9)*120],[x+330,1400]],[mix('#3D2F8F','#6C8BE8',d),mix('#2A1F70','#3E62CC',d)][j],0);if(!j){const y=760+rnd(i)*120;poly([[x-62,y+120],[x,y],[x+62,y+120],[x+20,y+95],[x-16,y+125]],'#fff',0)}}
 // stairs scrolling
 const sp=520*(u-max(0,at(56.55))*1)*1,sx=180,sh=62;g.save();
 for(let i=-4;i<12;i++){const o=(sp%sx),X=i*sx-o,Y=1420-i*sh+o*sh/sx;if(top<.02||true){rr(X,Y,sx+4,1400,6,i%1?'#fff':mix('#5B2FC9','#FF8A3D',d),9);rect(X+6,Y+6,sx-8,26,mix('#8E62F0','#FF9A1F',d))}}g.restore();
 const yat=x=>1420-x/sx*sh;
 const fin=top>.5,win_={hy:-192,hl:[-66,-136],hr:[66,-136],el:-1,er:1,fl:[-44,-8],fr:[44,-8],hd:-6,f:{e:'happy',m:'grin'}};
 const hop=abs(sin(u*6))*20*(fin?2.2:0);
 man(330,yat(330)+10-hop,1.5,BLUE,fin?win_:run(u,{b:1,m:'teeth',l:[.8,-.4],sweat:1},13,16));man(720,yat(720)+10-hop*.8,1.5,RED,fin?win_:run(u+.14,{b:1,m:'teeth',l:[.8,-.4],sweat:1},13,16));
 const W3=[['KUAT',55.0,P.red],['SIHAT',55.8,P.green],['YAKIN!',56.75,P.yellow]];let cur=null;W3.forEach(w=>{if(T>=w[1])cur=w});if(cur){const i=W3.indexOf(cur);big(cur[0],540,265,i==2?220:200,cur[2],pop(cur[1],.28),[-.05,.05,-.03][i])}
 if(fin)confetti(at(56.75),90,540,650);
});
// 9 ─ CTA
sc(57.55,59.24,'flash',u=>{shake(58.42,50,.45);const k=T>58.4;rays(540,800,18,k?P.orange:P.purple,k?'#FFAB45':'#AE6BFF',u*.5);floor_(P.yellow,G);
 if(T<58.13)big('INGAT!',540,420,260,P.yellow,pop(57.64,.22)*(1+.04*sin(u*30)),-.05);
 const g1=pop(58.13,.25);if(g1){at2(540,350,g1,sin(u*8)*.03,()=>{rr(-340,-190,680,380,40,'#23123F',14);txt('GYM',0,0,300,'#fff')});const s=at(58.42);if(s>0)at2(540,545,lerp(2.6,1,pr(s,0,.16,ei)),-.1,()=>{rr(-400,-85,800,180,24,P.yellow,14);txt('TAK WAJIB',0,8,140,P.red,{max:740})})}
 man(290,1340,1.45,BLUE,T<58.13?{hl:[-50,70],hr:[60,-130],el:1,er:1,f:{b:1,m:'talk',l:[.3,-.4]}}:shrug(abs(sin(u*6)),{m:'grin',l:[.4,-.6]}));man(790,1340,1.45,RED,T<58.13?{hl:[-50,70],hr:[60,-130],el:1,er:1,f:{b:1,m:'talk',l:[.3,-.4]}}:shrug(abs(cos(u*6)),{e:k?'wide':'n',m:k?'o':'smile',l:[-.4,-.6]}));
});
sc(59.24,60.67,'zoom',u=>{shake(59.3,30);shake(59.92,50,.5);const c=T>59.92;rays(540,800,24,c?P.blue:P.orange,c?'#55B4FF':'#FFB14D',-u*.9);speed(16,'rgba(255,255,255,.5)',u);floor_(c?P.yellow:P.blue,1440);
 big('WORKOUT',540,350,230,'#fff',pop(59.3,.2),-.04);big('TU YANG',540,530,130,'#fff',pop(59.68,.2),.02);big('PENTING!',540,720,250,P.yellow,pop(59.92,.25)*(1+.03*sin(u*24)),-.03);
 const j=abs(sin(u*8));const k=(1-cos(u*12))/2;man(270,1590,1.35,BLUE,jack(j,{b:1,m:'grin'}));man(810,1590,1.35,RED,jack(abs(cos(u*8)),{b:1,m:'grin'}));
});
sc(60.67,99,'whip',u=>{const hit=at(61.95),fin=pr(at(62.95),0,.35,back);shake(61.95,70,.5);
 rays(540,820,20,hit>0?'#1E8BFF':'#FF8410',hit>0?'#5C9DFF':'#FFA23A',u*.5);if(hit>0&&hit<.9)speed(14,'rgba(255,255,255,.6)',u,1);floor_(hit>0?P.yellow:P.blue,G);
 // evil sofa
 const f=max(0,hit);const sx=800+f*520,sy=1250-f*2200+f*f*700,sk=max(.05,1.25-f*1.1);if(f<.95)sofa(sx,sy,sk,{c:'#8E3BFF',d:'#6420C9',r:f*12,sq:sin(u*18)*8,f:f?{e:'x',m:'o'}:{b:1.3,m:'teeth',l:[-.7,0]}});else if(f<1.5)spark(930,330,130*sin((f-.95)/.55*PI),'#fff');
 const fl=pr(u,.35,1.19,ei);
 if(fin<=0){const kick=fx=>({hy:-170,tor:-38,fl:[-30,-60],fr:[150,-178],kl:-1,kr:-1,hl:[-90,10],hr:[40,-70],el:1,er:-1,toe:1,f:fx});
  if(u<.35){const b=abs(sin(u*14))*30;man(370,1290-b,1.45,BLUE,{hl:[-60,-130],hr:[60,-130],el:-1,er:1,f:{b:1,m:'grin',l:[.9,0]}});man(150,1400-b,1.45,RED,{hl:[-60,-130],hr:[60,-130],el:-1,er:1,f:{b:1,m:'grin',l:[.9,0]}})}
  else if(hit<.25){man(lerp(370,460,fl),1290-sin(fl*PI*.8)*330,1.45,BLUE,kick({b:1.2,m:'grin',l:[.9,0]}),{noshadow:1});man(lerp(150,340,fl),1400-sin(fl*PI*.8)*260,1.45,RED,kick({b:1.2,m:'grin',l:[.9,0]}),{noshadow:1})}
  else{const b=abs(sin(u*9))*60;man(300,1300-b,1.5,BLUE,{hl:[-66,-136],hr:[66,-136],el:-1,er:1,f:{e:'happy',m:'grin'}});man(780,1300-abs(cos(u*9))*60,1.5,RED,{hl:[-66,-136],hr:[66,-136],el:-1,er:1,f:{e:'happy',m:'grin'}})}
  if(hit>=0&&hit<.22)burst(680,960,330*(1-hit*1.6),P.yellow,1,14);
  if(hit>.0&&hit<.7)big('BAMM!',540,370,220,P.yellow,back(cl(hit/.2)),-.1);
 }else{ // end card
  const b=(1-cos(u*7))/2;man(300,1300,1.6,BLUE,flexP(b,{e:'n',m:'grin',b:.8}));man(780,1300,1.6,RED,flexP(1-b,{e:'n',m:'grin',b:.8}));cat(540,1310,1.15,[0,0],'s');
  big('JOM GERAK!',540,315,200,P.yellow,fin*(1+.02*sin(u*12)),-.03,1000);tag('MULA HARI NI',540,480,76,'#fff',P.blue,pr(at(63.2),0,.3,back),.02);confetti(at(62.95),110,540,650)}
});
// ---------- subtitles ----------
// each chunk: text with *keywords*; word timings are consumed in order from WORDS
const SUB=`HOME VS GYM!|Mana satu sebenarnya|lagi *better?!*|Kalau workout|dekat *rumah...*|baru buat *5* *kali* *push-up,*|tiba-tiba nampak *sofa.*|Otak terus cakap...|"Rehat jap lah...|*penat* kot!"|Lepas tu bukan|*5* *minit* rehat...|sampai *2* *jam*|tengok *Netflix!*|Tapi kalau|pergi *gym* pula...|baru masuk gym,|tengok orang *badan* *sado...*|terus rasa macam|watak *sampingan*|dalam filem *superhero!*|Tapi sebenarnya...|workout dekat rumah|ada *kelebihan!*|Tak perlu bayar *membership,*|jimat *masa*|dan boleh bersenam|ikut *jadual* *sendiri.*|Gym pula ada|lebih banyak pilihan *equipment,*|suasana yang boleh|menaikkan *semangat*|dan peluang untuk|belajar *teknik* senaman.|Jadi... mana lagi *better?*|Jawapannya...|TEMPAT YANG BUAT KAU KONSISTEN!|Tak kisah *rumah* atau *gym.*|Sebab badan kau|tak kisah kau|workout dekat *mana.*|Badan kau perlukan|*usaha* yang *konsisten!*|Jangan tunggu ada|badan cantik|baru nak mula bersenam.|*Mula* bersenam untuk|bina badan yang|lebih *kuat,*|lebih *sihat*|dan lebih *yakin!*|Ingat!|GYM TAK WAJIB...|WORKOUT TU YANG PENTING!|Jom *gerak!*|Jangan bagi *sofa*|*menang* lagi hari ni!`.split('|');
const HIDE=/^(HOME VS|TEMPAT YANG|WORKOUT TU)/;
let CH=[];function buildSubs(){let i=0;CH=SUB.map(s=>{const ws=s.split(' ').map(w=>{const k=/^\*/.test(w);const t=w.replace(/\*/g,'');const q=WORDS[i++];if(q.text!==t)throw new Error('subtitle mismatch '+q.text+' / '+t);return{t,k,a:q.start,b:q.end}});return{ws,a:ws[0].a,b:ws[ws.length-1].b,hide:HIDE.test(s)}});if(i!==WORDS.length)throw new Error('unused words '+i+'/'+WORDS.length);CH.forEach((c,j)=>{c.out=j+1<CH.length?min(CH[j+1].a-.02,c.b+.5):c.b+.15})}
function subs(){const c=CH.find(c=>T>=c.a-.04&&T<c.out);if(!c||c.hide)return;
 let sz=86;const Y0=(T>3.7&&T<6.93)||(T>8.45&&T<12.24)?1490:1410;const m=()=>{g.font=`900 ${sz}px ${FF}`;try{g.letterSpacing='-1px'}catch(e){}return c.ws.map(w=>g.measureText(w.t).width)};
 let w=m();const gap=()=>sz*.36;let lines=[];
 const tot=w.reduce((a,b)=>a+b,0)+gap()*(w.length-1);
 if(tot<=900)lines=[c.ws.map((_,i)=>i)];else{let best=1,bd=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).reduce((x,y)=>x+y,0)+gap()*(i-1),b=w.slice(i).reduce((x,y)=>x+y,0)+gap()*(w.length-i-1);if(max(a,b)<bd){bd=max(a,b);best=i}}if(w.length>1)lines=[c.ws.map((_,i)=>i).filter(i=>i<best),c.ws.map((_,i)=>i).filter(i=>i>=best)];else lines=[[0]]}
 const lw=l=>l.reduce((a,i)=>a+w[i],0)+gap()*(l.length-1);
 lines.forEach((l,li)=>{let x=520-lw(l)/2;const y=Y0+(li-(lines.length-1)/2)*104;l.forEach(i=>{const q=c.ws[i],u=at(q.a-.04),k=u<0?0:lerp(.55,1,back(cl(u/.16)));const act=T>=q.a-.04&&T<q.b+.06;if(k>0){const col=q.k?'#FFE21A':'#fff',K=k*(act?1.07:1),yy=y-(act?6:0);g.save();g.shadowColor='rgba(16,60,200,.85)';g.shadowBlur=22;txt(q.t,x+w[i]/2,yy,sz,col,{st:'#1746C9',w:22,s:K,ls:-1});g.restore()}x+=w[i]+gap()})})}
// ---------- frame ----------
function frame(t){T=t*SPEED;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const i=S.findIndex(s=>T>=s.a&&T<s.b),s=S[i],u=at(s.a),n=S[i+1];
 g.save();const D=.13,uo=n?(n.a-T)/SPEED:9,tin=s.tr&&u<D?u/D:1,tout=n&&uo<D?uo/D:1;
 if(s.tr=='zoom'&&tin<1){const z=lerp(1.5,1,eo(tin));g.translate(540,960);g.scale(z,z);g.translate(-540,-960)}
 if(n&&n.tr=='zoom'&&tout<1){const z=lerp(1.35,1,1-ei(1-tout));g.translate(540,960);g.scale(z,z);g.translate(-540,-960)}
 if(s.tr=='whip'&&tin<1)g.translate(W*.9*(1-eo(tin)),0);
 if(n&&n.tr=='whip'&&tout<1)g.translate(-W*.9*ei(1-tout),0);
 s.f(u);g.restore();g.save();
 const wipe=q=>{const x=lerp(-2450,2450,q)+540;[P.yellow,'#fff',P.blue].forEach((c,j)=>{const a=x-1300+j*860;poly([[a+120,-20],[a+1000,-20],[a+880,H+20],[a,H+20]],c,0)})};
 if(s.tr=='wipe'&&u<.15)wipe(.5+.5*u/.15);if(n&&n.tr=='wipe'&&uo<.15)wipe(.5-.5*uo/.15);
 const iris=r=>{g.beginPath();g.rect(0,0,W,H);g.arc(540,930,max(0,r),0,TAU,true);fill(INK);g.beginPath();g.arc(540,930,max(0,r),0,TAU);ol(22,P.yellow)};
 if(s.tr=='iris'&&u<.17)iris(1250*Math.pow(u/.17,1.4));if(n&&n.tr=='iris'&&uo<.15)iris(1250*uo/.15);
 if(s.tr=='flash'&&u<.22){g.globalAlpha=1-u/.22;rect(0,0,W,H,'#fff')}
 g.restore();g.globalAlpha=1;const wb=(s.tr=='whip'&&tin<1)?1-tin:(n&&n.tr=='whip'&&tout<1)?1-tout:0;if(wb>.05)for(let j=1;j<7;j++){g.globalAlpha=.34;g.drawImage(cv,(j%2?1:-1)*j*16*wb,0)}g.globalAlpha=1;subs();}
