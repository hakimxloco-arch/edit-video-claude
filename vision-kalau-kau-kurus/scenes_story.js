// Scenes written for the second script (absolute timeline seconds).
function flames(x,y,w,h,t,col,n=11,seed=0){c.fillStyle=col;c.beginPath();c.moveTo(x-w,y);for(let i=0;i<=n;i++){const u=i/n,e=sin(u*PI),X=x-w+2*w*u,H1=h*(.35+.65*Math.pow(e,.6))*(.82+.25*sin(t*13+i*2.3+seed));c.quadraticCurveTo(X-w/n*1.2,y-H1*.45,X-w/n*.4+18*sin(t*9+i),y-H1);if(i<n)c.quadraticCurveTo(X+w/n*.2,y-H1*.5,X+w/n,y-h*(.25+.5*e))}c.lineTo(x+w,y);c.closePath();c.fill()}
function aura(t){const on=t>7.35,pre=seg(t,6.3,7.35);BG('#fff',on?'#dcdcdc':'#ededed');const sh=shake(t,7.37,.5,24),j=on?0:pre*5;
 cam(540+sh[0]+sin(t*70)*j,940+sh[1],on?lerp(1.35,1.05,outC(seg(t,7.35,7.7))):1.02+.25*io(pre),()=>{clouds(t,230,4);skyline();if(on)rays(540,820,18,t*.5,'rgba(255,255,255,.3)');floorL();
  if(on){flames(540,GY,430,1080,t,FX('#ff4d1c','#5fa3e0'),11);flames(540,GY,350,930,t*1.1,FX('#ff9a2b','#9ccbf2'),10,3);flames(540,GY,280,800,t,FX('#ffe867','#fff'),9,6)}
  else if(pre>0){flames(540,GY,200+90*pre,300*pre+60*pre*sin(t*20),t,FX('#ff8a2b','#7db6e8'),9)}
  shadow(540,160);
  const one=t<6.35;const p=P0(1,0,t);
  if(!on)fig({s:1.6,fat:1,...p,...(one?{hands:[p.hands[0],[150,-376+8*sin(t*9)]],el:[.6,1]}:{hands:[[-150,-262],[150,-262]],el:[1,-1],fist:true}),face:one?'smile':t<6.9?'worry':'strain',ph:t*20,ly:one?0:1,jig:pre*14*sin(t*45),blink:one&&blink(t+.6),
    hold:(i,h)=>{if(i===1&&one)line([[h[0],h[1]-10],[h[0]+2,h[1]-44]],15),line([[h[0],h[1]-10],[h[0]+2,h[1]-43]],5,'#fff')}});
  else fig({s:1.62,mus:1,out:'gym',...HIPS(0,1),face:t>7.75?'smug':'proud',bw:sin(t*13)*4,sq:lerp(1.25,1,elas(seg(t,7.37,8.1))),hsw:14*sin(t*16)});
  poof(540,820,seg(t,7.35,7.9),440,4);
  if(!on)for(let i=0;i<9;i++){const k=(t*1.8+rnd(i))%1;if(pre>rnd(i+4))line([[230+rnd(i+2)*620,GY-k*900],[230+rnd(i+2)*620,GY-k*900-70]],6,'#aaa')}})}

function glow(t){BG('#fff','#e8e8e8');const k=seg(t,11.5,14.7);cam(540,900,1+.07*k,()=>{for(let x=-2;x<9;x++)for(let y=-1;y<10;y++)rr(x*150,y*150,150,150,0,FX((x+y)%2?'#8be0da':'#72d3cd',(x+y)%2?'#c9e2f6':'#bcd9f1'),FX('#c9f5f1','#e6f2fb'),6);rays(540,820,20,t*.25,'rgba(255,255,255,.35)');
  const g=c.createRadialGradient(540,800,200,540,800,560);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-100,100,1300,1400);
  const flip=t>13.3,ft=seg(t,13.3,13.75);const p={hip:[0,-182],hands:[[-138,-215],[62,-372]],el:[.7,-1.15]};
  c.save();c.beginPath();c.rect(-300,-300,1700,1710);c.clip();
  fig({y:2010,s:2.75,mus:1,...(flip?{hip:[0,-182],hands:[[-138,-215],[96+10*sin(t*8),-430]],el:[.7,1]}:{...p,hands:[p.hands[0],[40+9*sin(t*7),-338]]}),out:'shorts',armsTop:true,face:t<12.4?'closed':t<13.3?'smile':'smug',shine:((t-11.7)*.85)%1.3,tilt:flip?.16*sin(ft*PI)+.04*sin(t*4):.07*sin(t*3),hsw:flip?46*sin(ft*2*PI)*(1-ft)+6*sin(t*6):6*sin(t*4),bw:sin(t*10)*4,lx:0});
  c.restore();line([[-300,1410],[1400,1410]],7);c.fillStyle=FX('#f4a7b9','#a9cbe8');c.fillRect(-300,1414,1700,900);
  for(let i=0;i<9;i++){const q=(t*.95+i/9)%1;star([215,860,180,905,260,820,330,760,150][i],[560,520,800,760,1010,980,360,340,1130][i],62*sin(q*PI),t*1.4+i)}
  for(let i=0;i<14;i++){const k=(t*.22+rnd(i))%1,r=14+34*rnd(i+5),x=rnd(i+9)*1080+22*sin(t*2+i),y=1390-k*1300;if(abs(x-540)<330)continue;ell(x,y,r,r,'rgba(255,255,255,.45)','#fff',5);curve([x-r*.5,y-r*.1],[x-r*.4,y-r*.5],[x,y-r*.6],4,'#fff')}
  if(t>12.45)for(let i=0;i<3;i++){const q=(t*1.2+i/3)%1;ell(540,820,330+170*q,330+170*q,null,`rgba(0,0,0,${.22*(1-q)})`,7)}})}

function skincare(t){BG();const ask=t>16.05,z=io(seg(t,15.95,16.3));cam(lerp(540,500,z),lerp(960,900,z),lerp(1,1.13,z),()=>{clouds(t,210,4);skyline();for(const x of[40,1010]){line([[x,GY],[x,600]],14,FX('#444',EDGE));line([[x,604],[x+70,590]],12,FX('#444',EDGE));rr(x+44,586,70,26,8,FX('#ffe867','#fff'),FX('#444',EDGE),6)}floorL();
  const inn=back(seg(t,14.75,15.15)),lean=t>15.3?16:8;shadow(720,140);shadow(250,100);
  const talk=ask&&t<17.5?(sin(t*26)>0?'o':'flat'):null;
  // bottom layer: tall onlooker behind
  thin({sh:FX('#d8342c'),x:lerp(-250,150,inn),y:GY-30,s:1.42,hip:[0,-180],lean:lean-4,hands:[[-70,-200],[84,-196]],el:[.6,-.6],face:'shock',fx:22,lx:1,op:.8+.1*sin(t*9)});
  thin({sh:FX('#f08a1d'),x:lerp(-350,335,inn),y:GY,s:1.36,side:true,hip:[-8,-176],lean:lean+8+2*sin(t*5),feet:[[-34,0],[30,0]],hands:ask?[[60,-215],[134,-285+10*sin(t*12)]]:[[44,-210],[140,-318]],el:[.7,-.8],face:talk==='o'?'shock':'soft',op:.55,fx:24,lx:1,
    hold:(i,h)=>{if(i===1&&!ask){line([[h[0],h[1]],[h[0]+20,h[1]-38]],13);ell(h[0]+34,h[1]-76,42,42,'rgba(255,255,255,.75)',INK,9);curve([h[0]+14,h[1]-90],[h[0]+22,h[1]-104],[h[0]+38,h[1]-106],5,'#999')}}});
  const sm=t>16.9;fig({x:745,s:1.5,mus:1,out:'fit',dir:-1,...(sm?{hip:[0,-182],hands:[[-150,-296],[150,-296]],el:[-1,1]}:HIPS(0,1)),face:sm?'laugh':ask?'smile':'smug',op:.5,fx:ask&&!sm?22:8,lx:1,shine:((t-14.7)*.9)%1.5,tilt:sm?.06*sin(t*10):0,sq:sm?1+.03*sin(t*14):1,bw:sin(t*10)*3});
  for(let i=0;i<5;i++){const q=(t*1.1+i/5)%1;star([610,900,1010,930,880][i],[560,540,820,760,1000][i],40*sin(q*PI),t+i)}
  if(ask){const b=back(seg(t,16.05,16.3));grp(()=>{ell(0,0,190,140,'#fff',INK,8);poly([[-70,118],[-50,196],[0,136]],'#fff',INK,8);poly([[-74,108],[-50,176],[4,126]],'#fff');
     rr(-88,-62,66,112,14,FX('#ff9fb6','#fff'),INK,7);rr(-74,-92,38,30,6,DARK,INK,5);rr(-88,-24,66,38,0,'#c4c4c4',INK,5);star(-55,-5,14,0,INK);text('?',58,2,150,FX('#d8342c',INK),{r:.1*sin(t*9)})},330,430,b)}})}

function outfits(t){BG();const L=[['tight0',17.9],['fit',18.95],['gym',19.74],['suit',20.2],['melayu',20.62],['over',21.1]];let i=0;while(i<5&&t>=L[i+1][1])i++;const[o,t0]=L[i],k=seg(t,t0,t0+.4);
 cam(540,945,1.03+.03*sin(seg(t,t0,t0+.25)*PI),()=>{room(t,{lamp:540,plant:1010});line([[120,470],[960,470]],16);line([[120,470],[120,GY]],14);line([[960,470],[960,GY]],14);
   for(let q=0;q<7;q++){const x=175+q*122,sw=.05*sin(t*3+q)+(k<1?.09*sin(t*20+q)*(1-k):0);if(x>400&&x<690&&false)continue;grp(()=>{curve([0,-4],[14,-26],[0,-30],6);line([[0,0],[-42,34]],6);line([[0,0],[42,34]],6);poly([[-44,32],[-78,96],[-54,112],[-44,92],[-46,232],[46,232],[44,92],[54,112],[78,96],[44,32],[14,28],[0,42],[-14,28]],FX(['#ffd23f','#c4c4c4','#222','#1fa35c','#d8342c','#fff','#8b46d6'],['#fff','#c4c4c4','#444','#eee','#999','#fff','#777'])[q],INK,6);if(q%3===1)for(const y of[110,150,190])line([[-42,y],[42,y]],6,'#8b8b8b')},x,488,1,sw)}
   shadow(540,170);if(i)rays(540,840,16,t*.6,'rgba(255,255,255,.22)');
   const S={s:1.62,mus:1,sq:lerp(i?1.18:1,1,elas(k))};
   if(i===0){const d=io(seg(t,18.25,18.7));fig({...S,out:'shorts',hip:[0,-182],hands:[[-lerp(62,96,d),lerp(-482,-250,d)],[lerp(62,96,d),lerp(-482,-250,d)]],el:[-1+2*d,1-2*d],face:'grin'});
      if(d<1)grp(()=>{poly([[-120,-60],[-190,40],[-140,76],[-108,30],[-100,220],[100,220],[108,30],[140,76],[190,40],[120,-60],[30,-66],[0,-40],[-30,-66]],'#c4c4c4',INK,10);for(let q=0;q<4;q++)line([[-98,40+q*46],[98,40+q*46]],12,'#8b8b8b')},540,lerp(470,860,d),1)}
   else{const ps={fit:HIPS(0,1),gym:DBI(0,1,1),suit:{hip:[0,-182],hands:[[-138,-215],[22,-300]],el:[.7,-1]},melayu:{hip:[0,-182],hands:[[-20,-262],[20,-262]],el:[1,-1]},over:{hip:[0,-182],hands:[[-160,-230],[160,-230]],el:[.5,-.5],pull:.6+.3*sin(t*12),sway:9*sin(t*6)}}[o];
      fig({...S,out:o,...ps,face:{fit:'smile',gym:'laugh',suit:'smug',melayu:'closed',over:'laugh'}[o],op:.6+.3*sin(t*20),bw:sin(t*12)*4,tilt:.05*sin(t*7),hair:o!=='melayu'});
      if(k<1)for(let q=0;q<10;q++){const a=q*PI/5,r=300+190*outC(k);star(540+cos(a)*r,830+sin(a)*r*1.1,44*(1-k),a)}}
 })}

function wardrobe(t){if(t>=23.45){if(t<24.4)shirtStuck(t);else burst(t-25.55+18.75);return}
 BG('#f1f1f1','#d9d9d9');cam(540,955,1.03,()=>{room(t);rr(470,330,500,1000,12,FX('#a55f2a','#fff'),INK,10);rr(500,360,440,790,6,FX('#5f3416','#cfcfcf'),INK,7);poly([[470,340],[330,390],[330,GY+34],[470,GY-6]],FX('#c57a3a','#fff'),INK,9);poly([[970,340],[1090,390],[1090,GY+34],[970,GY-6]],FX('#c57a3a','#fff'),INK,9);line([[505,420],[935,420]],10);
   for(let i=0;i<5;i++)grp(()=>poly([[-30,4],[-52,60],[-34,68],[-34,210],[34,210],[34,68],[52,60],[30,4]],FX(['#ffd23f','#d8342c','#2478ee','#fff','#1fa35c'],['#fff','#999','#444','#e6e6e6','#777'])[i],INK,6),560+i*82,424,1,.06*sin(t*8+i));
   rr(500,1170,440,60,6,FX('#c57a3a','#fff'),INK,7);rr(500,1244,440,60,6,FX('#c57a3a','#fff'),INK,7);ell(720,1200,8,8,INK);ell(720,1274,8,8,INK);
   // clock spins half an hour
   const a=(t-21.75)*9;ell(190,480,105,105,'#fff',INK,11);for(let i=0;i<12;i++){const q=i*PI/6;line([[190+cos(q)*82,480+sin(q)*82],[190+cos(q)*92,480+sin(q)*92]],6)}line([[190,480],[190+sin(a)*74,480-cos(a)*74]],9);line([[190,480],[190+sin(a/12)*46,480-cos(a/12)*46]],11);
   for(let i=0;i<4;i++){const h=45+i*16;poly([[150+i*50-60,GY],[150+i*50-34,GY-h],[150+i*50+20,GY-h-14],[150+i*50+62,GY]],FX(['#2478ee','#ffd23f','#d8342c','#8b46d6'],['#c4c4c4','#fff','#888','#eee'])[i],INK,6)}
   shadow(400,160);const p=P0(1,0,t);const th=(t*2.3)%1;fig({x:410,s:1.5,fat:1,...p,hands:[[-120,-330+30*sin(t*7)],[90,-405+16*sin(t*14.4)]],el:[-1,1],back:false,face:'sad',fx:22,lx:1,ly:-.3,jig:5*sin(t*14),armsTop:true});sweat(410,610,t,3,.9);
   for(let i=0;i<3;i++){const k=(t*1.15+i/3)%1;if(t-21.75>k/1.15*1)grp(()=>poly([[-50,-60],[-88,0],[-60,18],[-52,0],[-52,80],[52,80],[52,0],[60,18],[88,0],[50,-60]],FX(['#d8342c','#ffd23f','#8b46d6'],['#c4c4c4','#fff','#888'])[i],INK,7),560-k*620,720-sin(k*2.6)*330+k*k*260,.95,-k*7+i)}})}
function shirtStuck(t){BG('#f1f1f1','#d9d9d9');cam(540,930,1.08,()=>{room(t,{win:[60,240,290,290],pic:[[800,270,200,170]],plant:60});shadow(540,180);const w=sin(t*20);fig({x:540,s:1.6,fat:1,hip:[w*10,-178],lean:w*4,hands:[[-60+w*12,-478],[60+w*12,-478]],el:[-1,1],jig:w*10,face:'strain',feet:[[-52,-max(0,w)*16],[52,-max(0,-w)*16]]});
  grp(()=>{const s=1+.03*sin(t*40);c.scale(s,1/s);poly([[-96,-60],[-150,-190],[-88,-215],[-60,-150],[60,-150],[88,-215],[150,-190],[96,-60],[104,62],[-104,62]],'#c4c4c4',INK,10);for(let i=0;i<4;i++)curve([-92,-105+i*44],[0,-85+i*44],[92,-105+i*44],13,'#8b8b8b');const g=sin(t*18)*14;for(const s of[-1,1])line([[s*34+g-s*10,-26],[s*34+g+s*8,-14],[s*34+g-s*10,-2]],7);ell(g,34,16,9,INK)},540+w*16,GY-415*1.6,1.5,w*.07)})}

function sea(t){clouds(t,240,3);ell(850,430,100,100,FX('#ffd93b','#fff'),FX('#ffd93b','#fff'),8);for(let i=0;i<12;i++){const a=i*PI/6+t*.4;line([[850+cos(a)*130,430+sin(a)*130],[850+cos(a)*160,430+sin(a)*160]],10,FX('#ffd93b','#fff'))}
  c.fillStyle=FX('#1b8fd6','#69a9de');c.fillRect(-600,880,2300,460);for(let r=0;r<4;r++){c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();for(let x=-300;x<1400;x+=14)c.lineTo(x,930+r*62+11*sin(x*.03+t*3+r*2));c.stroke()}line([[-600,880],[1700,880]],6,FX('#0f6fae','#4d8cc4'));
  c.fillStyle=FX('#ffdf95','#e9f3fb');c.beginPath();c.moveTo(-600,1230);for(let x=-600;x<1700;x+=30)c.lineTo(x,1185+14*sin(x*.008+t*1.4));c.lineTo(1700,2600);c.lineTo(-600,2600);c.fill();c.strokeStyle='#999';c.lineWidth=5;c.stroke();for(let i=0;i<30;i++)ell(rnd(i)*1080,1370+rnd(i+40)*420,4,4,FX('#d9a94f','#c4c4c4'))}
function palm(x,y,t){curve([x,y],[x+50,y-360],[x-30,y-720],40,INK);curve([x,y],[x+50,y-360],[x-30,y-720],24,FX('#a8703a','#eee'));for(let i=0;i<7;i++){const a=-PI*.98+i*PI*.33+.05*sin(t*2+i),L=250;const X=x-30,Y=y-720;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+cos(a)*L*.6,Y+sin(a)*L*.6-90,X+cos(a)*L,Y+sin(a)*L*.5+70);c.quadraticCurveTo(X+cos(a)*L*.5,Y+sin(a)*L*.4-20,X,Y);c.fillStyle=FX('#2fa04c','#777');c.fill();c.strokeStyle=INK;c.lineWidth=6;c.stroke()}}
const shirtFlap=(x,y,r,s=1)=>grp(()=>{poly([[-80,-60],[-140,20],[-100,48],[-82,20],[-80,130],[80,130],[82,20],[100,48],[140,20],[80,-60],[24,-64],[0,-44],[-24,-64]],'#c4c4c4',INK,9);for(let q=0;q<3;q++)line([[-78,30+q*36],[78,30+q*36]],10,'#8b8b8b')},x,y,s,r);
function beach(t){BG('#fff','#f3f3f3');const off=t>27.5,thr=t>28.35;cam(540,955,lerp(1.06,1.12,seg(t,26.55,30.25)),()=>{sea(t);palm(120,1330,t);
  if(t>28.8){const inn=back(seg(t,28.85,29.2));thin({sh:FX('#d8342c'),x:lerp(1300,905,inn),y:1290,s:.92,face:'shock',fx:-20,lx:-1,hands:[[-84,-330],[84,-330]],el:[-1,1],hip:[0,-180]});thin({sh:FX('#1fa35c'),x:lerp(-300,190,inn),y:1310,s:.95,face:'shock',fx:20,lx:1,hip:[0,-180],hands:[[-84,-330],[84,-330]],el:[-1,1]})}
  shadow(540,170);const a=t*17;
  if(!off){const k=io(seg(t,27.0,27.5));fig({s:1.6,mus:1,out:k>.15?'shorts':'fit',hip:[0,-182],hands:[[-lerp(60,64,k),lerp(-215,-480,k)],[lerp(60,64,k),lerp(-215,-480,k)]],el:[lerp(1,-1,k),lerp(-1,1,k)],face:'grin'});if(k>.15)shirtFlap(540,lerp(930,480,k),0,1.35)}
  else{const h=[96+34*cos(a),-440+16*sin(a)];const p=thr?DBI(0,1,.5+.5*sin(t*10)):{hip:[8*sin(t*9),-180],hands:[[-60,-196],h],el:[1,1],fist:true};
   fig({s:1.6,mus:1,...p,face:t>28.35?'smug':'laugh',shades:t>28.75,op:.7,tilt:.07*sin(t*9),bw:sin(t*12)*4});
   if(!thr)shirtFlap(540+1.6*96+150*cos(a),GY-1.6*440+90*sin(a),a,.85);else{const k=seg(t,28.35,29.0);if(k<1)shirtFlap(700+k*700,560-sin(k*2.4)*420,k*9,.9)}
   if(t>28.75)for(let i=0;i<4;i++){const q=(t*1.3+i/4)%1;star([330,760,300,800][i],[560,540,930,880][i],38*sin(q*PI),t)}}})}
function pool(t){BG('#fff','#efefef');const k=seg(t,30.2,30.8),hit=t>30.75,kk=seg(t,30.75,31.45);const sh=shake(t,30.75,.4,18);cam(540+sh[0],960+sh[1],1.03,()=>{
  for(let x=0;x<8;x++)for(let y=-2;y<7;y++)rr(x*150-60,260+y*150,150,150,0,FX((x+y)%2?'#ffffff':'#d5f3f8',(x+y)%2?'#d3e8f8':'#c3dff5'),FX('#a5dbe6','#fff'),5);
  rr(-80,640,330,30,10,FX('#e5322d','#fff'),INK,8);line([[60,670],[60,1200]],20);
  if(!hit){const x=lerp(210,600,k),y=640-sin(k*2.2)*360+k*k*560;fig({x,y:y+120,s:1.3,rot:k*6.3-.3,mus:1,hip:[0,-150],feet:[[-40,-88],[40,-88]],kn:[1,-1],hands:[[-74,-170],[74,-170]],el:[1,-1],face:'laugh',shades:true,op:.8})}
  c.fillStyle=FX('#1a9fdb','#5fa3dc');c.beginPath();c.moveTo(-300,2600);for(let x=-300;x<=1400;x+=16)c.lineTo(x,1150+10*sin(x*.02+t*6)+(hit?-50*Math.exp(-Math.pow((x-600)/160,2))*sin(kk*PI):0));c.lineTo(1400,2600);c.fill();c.strokeStyle=INK;c.lineWidth=8;c.stroke();
  for(let r=0;r<4;r++){c.strokeStyle='#fff';c.lineWidth=8;c.beginPath();for(let x=-300;x<1400;x+=14)c.lineTo(x,1230+r*110+12*sin(x*.025+t*4+r*2));c.stroke()}
  if(hit){for(let i=0;i<22;i++){const a=-PI/2+(i-10.5)*.115,v=700+650*rnd(i),X=600+cos(a)*v*kk*1.3,Y=1130+sin(a)*v*kk*1.5+900*kk*kk,r=(46*rnd(i+8)+16)*(1-kk*.5);ell(X,Y,r,r*1.15,'#fff',INK,7)}
    const u=back(seg(t,30.98,31.25));c.save();c.beginPath();c.rect(-300,-300,1700,1450);c.clip();if(u>0)fig({x:600,y:lerp(2100,1600,u),s:1.45,mus:1,...DBI(0,1,1),face:'laugh',shades:true});c.restore()}})}
function hideBelly(t){const old=t<32.65;BG('#fff','#f3f3f3');const sh=shake(t,32.65,.4,16);cam(540+sh[0],955+sh[1],old?1.06+.08*seg(t,31.75,32.65):lerp(1.28,1.1,outC(seg(t,32.65,32.8))),()=>{sea(t);if(!old)rays(540,830,18,t*.5,'rgba(255,255,255,.3)');shadow(540,180);
  if(old){const w=sin(t*13);fig({x:540+w*12,s:1.6,fat:1,hip:[0,-180],feet:[[-50,-max(0,w)*14],[50,-max(0,-w)*14]],hands:[[-74,-258],[74,-258]],el:[1,-1],face:'worry',ph:t*20,lx:sin(t*7),tilt:.05*w,jig:4*w,armsTop:true});
    grp(()=>{ell(0,0,138,62,FX('#ffd23f','#fff'),INK,9);ell(0,-8,70,24,FX('#e0a41a','#bbb'),INK,6);curve([-120,10],[0,64],[120,10],6,'#999');grp(()=>{curve([0,0],[-16,-44],[6,-66],30);curve([0,0],[-16,-44],[6,-66],17,FX('#ffd23f','#fff'));ell(6,-82,34,31,FX('#ffd23f','#fff'),INK,7);ell(14,-88,5,7,INK);poly([[34,-88],[70,-78],[36,-68]],FX('#f0701d','#777'),INK,5)},116,-6)},540+w*12,905+4*w,1.2,.05*w);sweat(540,610,t,5,1)}
  else{fig({s:1.62,mus:1,...(t<33.2?HIPS(0,1):DBI(0,1,.5+.5*sin(t*13))),face:'laugh',shades:true,op:.6+.4*sin(t*22),sq:lerp(1.2,1,elas(seg(t,32.65,33.35))),tilt:.05*sin(t*12)});poof(540,850,seg(t,32.65,33.2),430,7)}})}

function breathe(t){BG('#fff','#ececec');const inh=t<35.3?io(seg(t,34.1,35.2)):1-io(seg(t,35.45,36.4)),ex=t>35.45;cam(540,950,1.05+.05*inh,()=>{clouds(t,250,4);hills();
  floorL();shadow(540,170);
  fig({s:1.62,mus:1,out:'gym',hip:[0,-182-3*inh],hands:[[-(138+26*inh),-(200+64*inh)],[138+26*inh,-(200+64*inh)]],el:[.8,-.8],wide:1+.28*inh,sq:1+.035*inh,face:ex&&t<36.4?'shock':'closed',op:.0,tilt:0,head:[0,-5*inh],...(ex&&t<36.4?{face:'closed'}:{})});
  // airflow
  for(let i=0;i<8;i++){const s=i%2?1:-1,k=(t*1.25+i/8)%1,q=ex?k:1-k,on=ex?seg(t,35.45,35.6)*(1-seg(t,36.2,36.5)):seg(t,34.05,34.2)*(1-seg(t,35.1,35.3));if(on<=0)continue;const R=70+q*360,y=640+(i-4)*26*(.3+q);c.globalAlpha=on*sin(k*PI);c.strokeStyle='#fff';c.lineWidth=12;c.lineCap='round';c.beginPath();for(let j=0;j<=12;j++)c.lineTo(540+s*(R+j*11),y+14*sin(j*.5+t*8));c.stroke();c.globalAlpha=1}
  // lungs badge
  const b=back(seg(t,34.85,35.1));if(b>0)grp(()=>{ell(0,0,122,122,'#fff',INK,8);const z=.85+.3*inh;grp(()=>{line([[0,-66],[0,-14]],13);for(const s of[-1,1]){line([[0,-16],[s*20,4]],9);c.beginPath();c.moveTo(s*14,-34);c.bezierCurveTo(s*40,-72,s*78,-10,s*72,48);c.bezierCurveTo(s*66,66,s*24,54,s*16,36);c.closePath();c.fillStyle=FX('#ff7d8e','#c4c4c4');c.fill();c.strokeStyle=INK;c.lineWidth=7;c.stroke()}},0,6,z)},860,430,b)})}

function sideStairs(t){BG('#fff','#e8e8e8');const T0=38.4,st=.36,n=(t-T0)/st,i=floor(n),u=n-i,SW=170,SH=92,base=GY+60;const pos=v=>[330+v*SW,base-v*SH];
 const hop=io(clamp(u*1.15)),hx=lerp(...[i,i+1].map(v=>pos(v+2)[0]),hop),hy=lerp(...[i,i+1].map(v=>pos(v+2)[1]),hop)-sin(clamp(u*1.15)*PI)*34;
 const back2=io(seg(t,39.55,39.8));const cx=lerp(hx+80,pos(.5)[0]+120,back2),cy=lerp(hy-280,base-330,back2);
 cam(cx,cy+110,lerp(1,1.12,back2),()=>{clouds(t,-100,5);clouds(t+9,330,4);grp(()=>skyline(base),200,0);c.fillStyle=FX('#c08a58','#a9cbe8');c.beginPath();c.moveTo(-900,base);c.lineTo(pos(1)[0]-SW/2,base);for(let v=1;v<16;v++){const[x,y]=pos(v);c.lineTo(x-SW/2,y);c.lineTo(x+SW/2,y)}c.lineTo(4000,3000);c.lineTo(-900,3000);c.fill();c.strokeStyle=INK;c.lineWidth=9;c.lineJoin='round';c.stroke();
  for(let v=1;v<16;v+=2){const[x,y]=pos(v);line([[x,y],[x,y-250]],8,FX('#d8342c',EDGE))}line([[pos(1)[0],pos(1)[1]-250],[pos(15)[0],pos(15)[1]-250]],13,FX('#d8342c',EDGE));
  const p=n*PI;fig({x:hx,y:hy,s:1.35,mus:1,out:'gym',side:true,hip:[0,-178],lean:9,feet:i%2?[[lerp(-70,0,u),0],[40*sin(u*PI),-70*sin(u*PI)]]:[[40*sin(u*PI),-70*sin(u*PI)],[lerp(-70,0,u),0]],kn:[-1,-1],hands:[[28-66*cos(p),-262],[28+66*cos(p),-262]],el:[1,1],fist:true,face:'grin',hsw:-14});
  // old self, worn out
  const g=abs(sin(t*9));const[ox,oy]=pos(1);fig({x:ox-40,y:oy+SH*0,s:1.3,fat:1,hip:[-20,-120+6*g],lean:14+4*g,feet:[[-96,SH/1.3],[44,0]],kn:[.8,-.9],hands:[[-60,-150],[66,-120]],el:[.8,-.9],face:sin(t*18)>0?'shock':'worry',ph:t*20,op:.9,fx:14,jig:10*g,armsTop:true,skin:'#f3f3f3',head:[0,8*g]});sweat(ox-10,oy-430,t,6,1);
  for(let q=0;q<3;q++){const k=(t*1.6+q/3)%1;ell(ox+130+k*120,oy-380-k*50,12+22*k,10+17*k,'#fff',`rgba(90,90,90,${1-k})`,5)}})}
