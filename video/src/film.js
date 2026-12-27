const GY=1230; // ground line
function floor(c='rgba(244,241,234,.8)',y=GY){line([[-1200,y],[W+1200,y]],4,c)}
function shadow(x,y=GY,w=120){S(()=>{g.globalAlpha=.7;g.fillStyle='#000';g.beginPath();g.ellipse(x,y+10,w,12,0,0,7);g.fill()})}
function gait(ph,st=72,lf=44,h=196){const f=a=>[Math.cos(a)*st,h-Math.max(0,Math.sin(a))*lf,Math.max(0,Math.sin(a))*.5-(Math.cos(a)>.7?.15:0)];return{fl:f(ph+Math.PI),fr:f(ph),hl:[Math.cos(ph)*st*.8,118-Math.abs(Math.cos(ph))*14,-1],hr:[Math.cos(ph+Math.PI)*st*.8,118-Math.abs(Math.cos(ph))*14,-1]}}
const TAU=Math.PI*2;
function tag(s,x,y,c=RED,sz=34,a=1){S(()=>{g.globalAlpha*=a;g.font=`800 ${sz}px Inter`;g.letterSpacing='4px';const w=g.measureText(s).width+44;rr(x-w/2,y-sz*.95,w,sz*1.6,8,'rgba(5,6,8,.82)',c,3);g.letterSpacing='0px';txt(s,x+2,y+sz*.22,sz,INK,'800','center',4)})}
function brackets(x,y,r,c,a=1,rot=0){S(()=>{g.globalAlpha*=a;g.translate(x,y);g.rotate(rot);for(let i=0;i<4;i++){g.rotate(Math.PI/2);line([[r,r*.55],[r,r],[r*.55,r]],5,c)}})}
function skyline(x0,c,edge,base=GY){S(()=>{g.translate(x0,0);const b=[[-700,260],[-560,360],[-430,300],[-300,420],[-150,340],[330,300],[470,450],[640,330],[790,400],[930,280],[1080,380],[1230,310],[1390,430],[1540,300],[1700,360]];
 g.fillStyle=c;g.strokeStyle=edge;g.lineWidth=2.5;b.forEach(([x,h],i)=>{g.fillRect(x,base-h,110,h);g.strokeRect(x,base-h,110,h);for(let r=0;r<h/36-1;r++)for(let k=0;k<4;k++)if(R(i*91+r*7+k)>.62){g.globalAlpha=.55;g.strokeRect(x+14+k*23,base-h+16+r*36,9,13);g.globalAlpha=1}});
 for(const x of[60,190]){g.beginPath();g.moveTo(x-46,base);g.lineTo(x-46,base-420);g.lineTo(x-34,base-420);g.lineTo(x-34,base-510);g.lineTo(x-20,base-510);g.lineTo(x-20,base-570);g.lineTo(x,base-690);g.lineTo(x+20,base-570);g.lineTo(x+20,base-510);g.lineTo(x+34,base-510);g.lineTo(x+34,base-420);g.lineTo(x+46,base-420);g.lineTo(x+46,base);g.fill();g.stroke();for(let r=0;r<11;r++){g.globalAlpha=.4;line([[x-46,base-30-r*36],[x+46,base-30-r*36]],2,edge);g.globalAlpha=1}}
 g.strokeRect(106,base-250,38,14)})}
function bill(x,y,r,title,due,s=1,c=INK){S(()=>{g.translate(x,y);g.rotate(r);g.scale(s,s);g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=30;rr(-150,-190,300,380,6,'#e9e4d8');g.shadowBlur=0;txt(title,-124,-128,40,'#101114','Anton','left',1);line([[-124,-104],[124,-104]],4,'#101114');
 for(let i=0;i<5;i++){line([[-124,-62+i*34],[-124+90+R(i+title.length)*70,-62+i*34]],7,'#a9a59b');line([[74,-62+i*34],[124,-62+i*34]],7,'#77746c')}
 rr(-124,118,248,50,4,null,'#c81e1e',5);txt(due,0,154,28,'#c81e1e','800');})}
const BILLS=[['SEWA RUMAH','TERTUNGGAK'],['ANSURAN KERETA','PERLU BAYAR'],['KAD KREDIT','TERTUNGGAK'],['BIL ELEKTRIK','NOTIS AKHIR'],['PINJAMAN','PERLU BAYAR']];
const digits=(t,seed,n)=>{let s='';for(let i=0;i<n;i++)s+=Math.floor(R(Math.floor(t*22)+seed*17+i*5)*10);return s};

const OLD=[
// 1 HOOK ------------------------------------------------
[0,1.5,t=>{sky('#0a0c12','#14090b','#050506');light(200,700,900,'#5a0f12',.8);light(980,500,700,'#1c3350',.7);const z=lerp(2.1,2.75,ex(P(t,0,1.5)));
 cam(540,760,z,Math.sin(t*3)*.008,()=>portrait(540,800,1.25,{rimL:RED,rimR:'#6aa8ff',open:MOUTH}));dust(t,40,'#ffb0a0')}],
[1.5,3,t=>{sky('#0b0d13','#131722','#050506');const p=P(t,1.5,3);cam(560,980,1.45+p*.12,0,()=>{light(700,900,520,'#8fb7e8',.4);floor();
  rr(610,650,290,582,14,'#10141d',INK,5);S(()=>{g.beginPath();g.rect(614,654,282,574);g.clip();line([[640,820],[740,690]],3,'rgba(255,255,255,.35)');line([[640,870],[790,680]],3,'rgba(255,255,255,.2)');bro(760,GY-196,-1,t,.6)});shadow(430);bro(430,GY-196,1,t,1)});
  for(let i=0;i<5;i++){const a=P(t,1.9+i*.12,2.2+i*.12),q=a*(1-P(t,2.6,2.9));S(()=>{g.translate(640+R(i)*330,470+R(i+4)*330);g.rotate(t+i);g.scale(q,q);line([[0,-34],[0,34]],6,GOLD);line([[-34,0],[34,0]],6,GOLD)})}
  text3d('DIET',540,560,300,{rot:lerp(-.5,.12,eo(P(t,1.9,3))),prog:P(t,1.6,2.0),side:'#6b5a35',depth:26,fit:820});}],
[3,6,t=>{const hit=t-4.5,b=P(t,4.5,4.7);sky(hit>0?'#240406':'#0a0c12',hit>0?'#3a0709':'#120c10','#050304');light(540,700,1000,'#8a1014',hit>0?.8:.25);
  if(hit>0){S(()=>{g.translate(540,820);g.globalAlpha=.35*(1-P(t,5.5,6));for(let i=0;i<30;i++){const a=i/30*TAU+R(i)*.2,r=300+ex(P(t,4.5,5.6))*(700+R(i)*500);line([[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*(r+90),Math.sin(a)*(r+90)]],3+R(i)*5,RED)}});}
  const z=hit>0?lerp(1.55,1.35,eo(P(t,4.5,6))):lerp(1.5,2.5,eio(P(t,3,4.5)));
  cam(540,hit>0?800:810,z,hit>0?0:-.02,()=>portrait(540,hit>0?720:800,hit>0?.92:1.05,{rimL:RED,rimR:hit>0?RED:'#6aa8ff',brow:-1.1,open:MOUTH,blink:t>5.45&&t<5.6?1:0}));
  if(hit>0){const s=lerp(2.6,1,ex(P(t,4.5,4.95)));S(()=>{g.translate(540,1300);g.scale(s,s);text3d('HUTANG',0,0,360,{rot:lerp(-.35,.16,eo(P(t,4.5,6))),depth:54,face:'#ff3030',side:'#4d0609',prog:1,fit:920,out:'#ff9a90'})});
   for(let i=0;i<26;i++){const q=hit*(.8+R(i)),x=540+(R(i*3)-.5)*1300*eo(clamp(hit*1.4)),y=1150-520*q*R(i*5)+620*q*q;S(()=>{g.translate(x,y);g.rotate(q*6*R(i));g.fillStyle=R(i)>.5?'#ff4a3a':'#5c0a0c';g.fillRect(-9,-9,10+22*R(i*2),16)})}}
  dust(t,40,'#ff8070',-60)}],
// 2 PRESSURE --------------------------------------------
[6,9,t=>{const p=P(t,6,9);sky('#07090e','#0c1119','#040507');cam(540,900,1.02+.16*p,0,()=>{light(540,420,900,'#3d5a7a',.55);
  S(()=>{g.globalAlpha=.10;g.fillStyle='#cfe3ff';g.beginPath();g.moveTo(440,-60);g.lineTo(640,-60);g.lineTo(1080,1300);g.lineTo(0,1300);g.fill()});});
  cam(540,900,1.02+.2*p,0,()=>{ // desk
   g.fillStyle='#0b0d12';g.fillRect(-400,1010,1900,900);line([[-400,1010],[1500,1010]],4,INK);
   BILLS.forEach((b,i)=>{const a=eo(P(t,6.05+i*.38,6.5+i*.38));if(a>0){const x=300+(i%2)*130+i*18,y=lerp(-300,820-i*16,a);bill(x,y,(R(i*7)-.5)*.42+(1-a)*.9,b[0],b[1],1.05)}});});
  cam(540,900,1.02+.34*p,0,()=>{ // calculator + phone foreground
   S(()=>{g.translate(800,960);g.rotate(.08);rr(-150,-230,300,470,24,'#14171e',INK,5);rr(-122,-200,244,92,8,'#0c1a14','#6fd3a0',3);txt((t<8.4?digits(t,1,6):'0.00'),108,-132,58,t<8.4?'#7dffba':RED,'800','right',2);
    for(let r=0;r<4;r++)for(let c=0;c<4;c++){const on=Math.floor(t*9)%16==(r*5+c*3)%16&&t<8.4;rr(-122+c*63,-84+r*76,54,62,10,on?INK:'#1f232c',on?null:'#7d7f86',2);txt('789÷456×123−0.=+'[r*4+c],-95+c*63,-40+r*76,32,on?'#111':INK,'800')}});
  },1);
  tag('BAKI AKAUN',800,690,RED,26,P(t,8.35,8.5));dust(t,45,'#a9c8ff',-14)}],
[9,11,t=>{const p=P(t,9,11);sky('#07090e','#0b1018','#040507');light(540,820,760,'#2d5f94',.75);
  cam(540,860,1+.12*p,0.02*Math.sin(t),()=>{S(()=>{g.translate(540,850);const bz=(t%1<.28)?Math.sin(t*90)*5:0;g.translate(bz,0);g.rotate(-.05);rr(-235,-470,470,940,56,'#090b10',INK,6);rr(-212,-446,424,892,38,'#101725');txt('01',0,-290,130,INK);txt('HARI BAYAR KOMITMEN',0,-238,24,'#9fb2c8','800','center',2);
   BILLS.forEach((b,i)=>{const a=back(P(t,9.1+i*.28,9.4+i*.28));if(a<=0)return;S(()=>{g.translate(0,-160+i*118);g.scale(a,a);rr(-190,-48,380,102,18,'#1d2636',i==4?RED:null,3);rr(-172,-28,60,60,14,RED);txt('!',-142,18,44,'#fff');txt(b[0],-96,-2,25,INK,'800','left');txt(b[1],-96,32,20,'#ff8b80','600','left')})})});});
  // HUD ring
  S(()=>{g.translate(540,850);g.globalAlpha=.75;for(let i=0;i<72;i++){const a=i/72*TAU+t*.12,r=600;line([[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a)*(r+(i%6?14:32)),Math.sin(a)*(r+(i%6?14:32))]],3,i/72<p?RED:'#4a5a70')}});dust(t,35,'#9fc4ff',-14)}],
[11,15,t=>{const p=P(t,11,15);sky('#08080c','#140a0c','#040405');light(540,300,900,'#6b1215',.6+.15*Math.sin(t*TAU));
  cam(540,1010,1.2+.12*p,0,()=>{floor('rgba(244,241,234,.5)');const k=eo(P(t,11,11.5)),sag=eio(P(t,11.4,12.6))*46+Math.sin(t*3)*3,rise=eio(P(t,13.6,14.7));shadow(540,GY,170);const hip=GY-190+sag*(1-rise*.8);
   man({x:540,y:hip,lean:.42-.3*rise+Math.sin(t*3)*.01,head:.3-.4*rise,hl:[52,-66,-1],hr:[-34,-66,1],fl:[-52,GY-hip],fr:[48,GY-hip],rim:'#f4e6e2'});
   const by=hip-216+22*rise;S(()=>{g.translate(560,by+(1-k)*-700);g.rotate(-.05+Math.sin(t*2.4)*.018);['HUTANG','KOMITMEN','ANSURAN'].forEach((s,i)=>{const w=390-i*50,q=eo(P(t,11+i*.3,11.4+i*.3));S(()=>{g.translate((i%2?16:-10),-i*92-(1-q)*600);rr(-w/2,-84,w,84,6,'#1d1013',RED,5);txt(s,0,-18,58,INK,'Anton','center',3)})})});
  });dust(t,45,'#ff9a88',20);
  const c=P(t,13.1,13.5);if(c>0){const f=1-P(t,14.5,14.9);S(()=>{g.globalAlpha=f;txt('CARA LAMA',540,400,150,INK,'Anton','center',6);line([[210,340],[210+660*eo(P(t,13.4,13.8)),340]],16,RED)})}}],
// 3 TURNING POINT ---------------------------------------
[15,17.5,t=>{const p=P(t,15,17.5);sky('#0c0e13','#171411','#060505');light(540,820,820,'#a8672a',.6);
  cam(540,880,1.05+.12*p,0,()=>{g.fillStyle='#0d0d10';g.fillRect(-400,1010,1900,900);floor(INK,1010);const sw=eio(P(t,15.6,16.2));
   S(()=>{g.translate(540-sw*1100,0);g.rotate(-sw*.05);rr(330,700,150,300,14,'#1b1d23',INK,5);line([[420,700],[450,560],[500,545]],9,INK);rr(318,684,174,26,8,'#1b1d23',INK,5);txt('GULA',405,870,46,RED);
     g.beginPath();g.moveTo(-190,1005);g.quadraticCurveTo(-190,850,-30,850);g.quadraticCurveTo(130,850,130,1005);g.closePath();g.fillStyle='#1b1d23';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();line([[-200,940],[140,940]],14,GOLD);line([[-195,968],[135,968]],10,RED);for(let i=0;i<5;i++)line([[-100+i*42,885+R(i)*16],[-88+i*42,889+R(i)*16]],5,INK)});
   S(()=>{g.translate(540+(1-sw)*1200,0);g.beginPath();g.ellipse(0,985,310,42,0,0,7);g.fillStyle='#1b1d23';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();
     const pop=i=>back(P(t,16.1+i*.13,16.45+i*.13));
     S(()=>{g.translate(-150,960);g.scale(pop(0),pop(0));g.beginPath();g.arc(0,0,95,Math.PI,0);g.closePath();g.fillStyle='#d9d4c8';g.fill();g.stroke();for(let i=0;i<14;i++)line([[-70+R(i)*130,-12-R(i*3)*46],[-62+R(i)*130,-14-R(i*3)*46]],4,'#8f8a7d')});
     S(()=>{g.translate(40,945);g.scale(pop(1),pop(1));g.beginPath();g.ellipse(0,-20,84,58,0,0,7);g.fillStyle='#f4f1ea';g.fill();g.stroke();circ(10,-28,28,GOLD)});
     S(()=>{g.translate(205,950);g.scale(pop(2),pop(2));for(const[a,b,r]of[[-34,-30,34],[20,-56,40],[54,-18,30]])circ(a,b,r,'#2f6b3c','#a9e0a8',4);line([[14,4],[16,-40]],10,'#a9e0a8')});
     for(let i=0;i<3;i++){const y=(t*70+i*60)%180;S(()=>{g.globalAlpha=.4*(1-y/180)*sw;line([0,1,2,3,4].map(k=>[-150+i*110+Math.sin(k+t*3+i)*12,840-y-k*22]),5,INK)})}});});
  tag('UBAH PEMAKANAN',540,520,GOLD,40,P(t,16.3,16.6));dust(t,40,'#ffcf90')}],
[17.5,19.5,t=>{const p=P(t,17.5,19.5);sky('#0b0c10','#17130f','#060505');light(700,760,800,'#b06d2a',.6);
  cam(540,900,1.12+.25*eo(p),lerp(-.05,.02,p),()=>{floor(INK,1140);S(()=>{g.globalAlpha=.4;dumbShadow()});const pull=eo((P(t,17.9,18.2)+P(t,18.5,18.8))/2);
   // big shoe
   S(()=>{g.translate(500,1140);g.lineJoin='round';g.beginPath();g.moveTo(-270,-60);g.lineTo(-262,-330);g.quadraticCurveTo(-190,-300,-110,-340);g.quadraticCurveTo(20,-220,190,-170);g.quadraticCurveTo(360,-150,368,-60);g.closePath();g.fillStyle='#1b1d23';g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke();
    rr(-286,-66,668,60,28,INK);line([[-262,-26],[356,-26]],4,'#999');for(let i=0;i<8;i++)line([[-240+i*78,-10],[-215+i*78,-10]],8,'#777');
    g.beginPath();g.moveTo(-200,-70);g.quadraticCurveTo(-60,-90,60,-190);g.lineWidth=20;g.strokeStyle=GOLD;g.stroke();
    // sock/leg
    g.beginPath();g.moveTo(-250,-330);g.lineTo(-236,-620);g.lineTo(-106,-620);g.lineTo(-116,-338);g.fillStyle=BODY;g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke();line([[-246,-430],[-112,-430]],5,INK);
    for(let i=0;i<5;i++){const x=-80+i*52,y=-308+i*34;line([[x-20,y+34],[x+30,y-4+(1-pull)*-12]],9,INK);circ(x-20,y+34,7,'#000',INK,3)}
    // laces pulled by two hands
    for(const k of[-1,1]){const hx=-90+k*(60+150*pull),hy=-400-90*pull;g.beginPath();g.moveTo(-84,-316);g.quadraticCurveTo(-90+k*30,-380,hx,hy);g.lineWidth=8;g.strokeStyle=INK;g.stroke();line([[hx,hy],[hx+k*330,hy-240]],66,INK);line([[hx,hy],[hx+k*330,hy-240]],56,BODY);circ(hx,hy,42,BODY,INK,6);line([[hx-16,hy+14],[hx+8,hy+30]],5,INK)}});});
  dust(t,45,'#ffcf90')}],
[19.5,21.5,t=>{ // walk -> run, speed ramp
  const u=t-19.5,sp=u<.8?u*1.0:.8+(u-.8)*1.0+Math.max(0,u-.8)**2*2.1,run=eio(P(t,20.1,20.7));sky('#0a0d16','#231a1c','#070608');light(760,900,900,'#b8652c',.6);
  cam(540,980,1.25+.18*run,-.03*run,()=>{S(()=>{g.translate(-sp*70,0);skyline(100,'#0d1018','#5b6275')});S(()=>{for(let i=0;i<8;i++){const x=((i*420-sp*520)%3360+3360)%3360-900;line([[x,GY],[x,GY-430],[x+70,GY-450]],7,'#8b8d95');light(x+74,GY-440,150,'#ffcf80',.5)}});floor();
   for(let i=0;i<14;i++){const x=((i*170-sp*760)%2380+2380)%2380-700;line([[x,GY+34],[x+70,GY+34]],5,'rgba(244,241,234,.5)')}
   const ph=-sp*7.2,q=gait(-ph*-1,lerp(66,104,run),lerp(40,96,run));shadow(540);if(run>.4){q.hl=[Math.cos(ph)*70+24,54,-1];q.hr=[-Math.cos(ph)*70+24,54,-1]}
   man({x:540,y:GY-194-Math.abs(Math.sin(ph))*18*run,lean:.08+.2*run,...q});});
  if(run>.3)S(()=>{g.globalAlpha=run*.5;for(let i=0;i<16;i++){const y=400+R(i)*900,x=((R(i*3)*1500-t*3600*(.6+R(i)))%1700+1700)%1700-300;line([[x,y],[x+240,y]],3,INK)}});dust(t,30,'#ffcf90')}],
[21.5,24,t=>{const p=P(t,21.5,24);sky('#0d0c0e','#221609','#070504');light(540,760,1000,'#c4781f',.7);
  cam(540,900,1+.1*p,0,()=>{S(()=>{g.globalAlpha=.13;for(let i=0;i<3;i++)txt('DISCIPLINE',540-((t-21.5)*120)*(i%2?1:-1),420+i*400,330,GOLD)});
   text3d('DISCIPLINE',540,790,300,{rot:lerp(-.6,.2,eo(p)),prog:P(t,21.55,22.3),depth:44,face:'#ffc04d',side:'#5c3606',fit:960,out:'#ffe6b0'})});
  cam(540,1000,1.45+.12*p,0,()=>{floor();shadow(540,GY,150);const c=.5-.5*Math.cos((t-21.5)*TAU);const y=GY-194;man({x:540,y,lean:-.03,fl:[-42,194],fr:[38,194],hl:[26,130-c*150,-1],hr:[36,132-c*150,-1],prop:()=>dumbbell(.8),propL:()=>dumbbell(.7,'#8d8b88'),rim:'#ffe9c4'})});dust(t,60,'#ffd890',-50)}],
// 4 STRUGGLE --------------------------------------------
[24,27,t=>{const p=P(t,24,27);sky('#06080d','#0c121c','#040507');light(850,520,700,'#38618f',.7);cam(520,980,1.3+.16*p,0,()=>{floor('rgba(200,215,235,.6)');
   rr(730,560,260,330,4,'#152236','#8fb0d6',4);line([[860,560],[860,890]],4,'#8fb0d6');line([[730,725],[990,725]],4,'#8fb0d6');circ(925,630,26,'#dfeaf8');
   rr(140,1110,560,70,16,'#141922','#c9d6e6',4);rr(120,960,26,270,6,'#141922','#c9d6e6',4);rr(150,1070,130,44,18,'#1d2430','#c9d6e6',4);line([[680,1180],[680,GY]],8,'#c9d6e6');
   const br=Math.sin(t*2)*.015;man({x:560,y:1095,lean:.5+br+.12*p,head:.45,hl:[70,96,-1],hr:[82,100,-1],fl:[106,135],fr:[130,135],rim:'#dfeaf8'});});
  // motivation meter
  const m=1-eio(P(t,24.5,26.3));S(()=>{g.translate(540,470);txt('MOTIVASI',-330,-26,44,INK,'Anton','left',4);txt(Math.round(m*72)+'%',330,-26,60,m<.25?RED:INK,'Anton','right');rr(-330,0,660,34,8,'rgba(5,6,8,.7)','#9fb2c8',3);if(m>.01)rr(-324,6,648*m*.72,22,4,m<.25?RED:INK)});dust(t,40,'#a9c8ff',-10)}],
[27,28,t=>{sky('#08090d','#13131a','#050506');light(300,900,800,'#52607a',.55);cam(540,980,1.5+.1*P(t,27,28),.02,()=>{floor();shadow(500);const b=Math.sin(t*9)*5;man({x:470,y:GY-176+b*.4,lean:.95,head:.25,hl:[14,78+b*.3,-1],hr:[22,80+b*.3,-1],fl:[-30,176-b*.4],fr:[44,176-b*.4]});
   for(let i=0;i<5;i++){const q=((t*1.5+i*.23)%1);S(()=>{g.globalAlpha=1-q*.5;circ(640+i*7,1010+q*q*210,5,'#bfe0ff')})}});dust(t,30,'#cfe0ff')}],
[28,29,t=>{const p=P(t,28,29);sky('#08090d','#14141a','#050506');light(540,1000,700,'#6b7892',.5);cam(540,1050,1.05+.3*eo(p),-.05,()=>{floor(INK,1200);S(()=>{g.translate(540,1096);dumbbell(3.7)});
   for(let i=0;i<4;i++){const q=(t*1.7+i*.27)%1;circ(300+i*150,500+q*q*690,9*(1-q*.4),'#bfe0ff')}});dust(t,40,'#cfe0ff')}],
[29,31.5,t=>{const fz=Math.min(t,30.3),d=eio(P(fz,29,30.2)),hold=P(t,30.3,30.36);sky('#070709','#101014','#040405');light(540,820,800,'#5a5f6b',.5);
  cam(540,1010,1.45+.1*P(fz,29,30.3)+.12*eo(P(t,30.3,30.55)),-.03*hold,()=>{floor();shadow(520);const hip=lerp(GY-190,GY-104,d);man({x:510,y:hip,lean:lerp(.3,.62,d),head:.4*d,hl:[lerp(20,60,d),lerp(140,128,d),-1],hr:[lerp(24,70,d),lerp(140,120,d),-1],fl:[lerp(-40,-120,d),GY-hip,lerp(0,.6,d)],fr:[lerp(40,72,d),GY-hip]});S(()=>{g.translate(740,GY-28);dumbbell(.9)})});
  if(hold){S(()=>{g.globalCompositeOperation='saturation';g.fillStyle='#777';g.fillRect(0,0,W,H)});S(()=>{g.globalAlpha=.18*(1-P(t,30.3,30.55));g.fillStyle='#fff';g.fillRect(0,0,W,H)});const j=R(Math.floor(t*12))*6;rr(494+j,270,30,96,4,INK);rr(552+j,270,30,96,4,INK);text3d('TAK JAGA?',540,620,230,{rot:.1,prog:P(t,30.35,30.7),depth:24,fit:760,side:'#3b3b40'});brackets(540,1010,300,INK,.8)}}],
[31.5,33,t=>{const p=P(t,31.5,33);sky('#0d0b0c','#2a1408','#070504');light(540,900,900,'#d4661c',.35+.4*p);cam(540,1000,1.75-.3*eo(p),0,()=>{floor();shadow(520);const d=1-eio(P(t,31.6,32.7)),hip=lerp(GY-192,GY-104,d);man({x:510,y:hip,lean:lerp(.02,.62,d),head:lerp(-.08,.3,d),hl:[lerp(14,60,d),lerp(146,128,d),-1],hr:[lerp(30,96,d),lerp(132,130,d),-1],fl:[lerp(-40,-120,d),GY-hip,.6*d],fr:[lerp(40,72,d),GY-hip],prop:()=>dumbbell(.85),rim:'#ffe9c4'})});dust(t,60,'#ffb070',-90)}],
...[['curl',33,33.5],['push',33.5,34],['squat',34,34.5],['run',34.5,35],['press',35,36]].map(([k,a,b],i)=>[a,b,t=>{const u=t-a,f=.5-.5*Math.cos(u*TAU*2);sky('#100c0b',i%2?'#2d1508':'#1c1a20','#070504');light(i%2?250:830,820,900,i%2?'#e0701c':'#b9853e',.65);let o;
  cam(k=='push'?520:540,k=='push'?1090:980,[1.75,1.6,1.45,1.4,1.35][i]+u*.25,[.04,-.03,.02,-.05,0][i],()=>{floor();shadow(540,GY,150);const B={x:540,rim:'#ffe9c4',prop:()=>dumbbell(.85)};
   if(k=='curl')o=man({...B,y:GY-194,lean:-.04,fl:[-42,194],fr:[38,194],hl:[10,146,-1],hr:[40,132-f*150,-1]});
   if(k=='push'){const h=GY-62-(1-f)*44;S(()=>{o=man({...B,prop:null,x:440,y:h,lean:1.32+.06*f,head:-1.0,hl:[10,GY-h+16,-1],hr:[26,GY-h+18,-1],fl:[-186,GY-h,.9],fr:[-176,GY-h,.9]})})}
   if(k=='squat'){const h=GY-194+f*86;o=man({...B,x:520-f*30,y:h,lean:.1+f*.45,head:-.2*f,hl:[52,60,-1],hr:[60,62,-1],fl:[-24+f*30,GY-h],fr:[44+f*30,GY-h]})}
   if(k=='run'){const ph=u*15,q=gait(ph,106,96);q.hl=[-Math.cos(ph)*-70+20,54,-1];q.hr=[-Math.cos(ph)*70+20,54,-1];o=man({...B,prop:null,y:GY-196-Math.abs(Math.sin(ph))*18,lean:.28,...q})}
   if(k=='press')o=man({...B,y:GY-194,lean:0,head:-.12,fl:[-50,194],fr:[46,194],hl:[-34,-30-f*118,1],hr:[44,-30-f*118,-1],propL:()=>dumbbell(.75,'#a8a297')});
   // motion-tracked reticle: position comes from the rig's own hand/head
   const q=[...((k=='run'||k=='push')?o.head:o.h)];brackets(q[0],q[1],78,GOLD,.95,0);if(k!='press'){const lx=Math.min(q[0]+120,690);line([[q[0]+78,q[1]-78],[lx,q[1]-112],[lx+115,q[1]-112]],3,GOLD);txt(['REP 08','REP 12','REP 15','KM 03','REP 20'][i],lx+8,q[1]-122,34,INK,'Anton','left',2)}});
  dust(t,50,'#ffc080',-120,1,i*9);if(k=='press')text3d('TERUSKAN',540,480,230,{rot:lerp(-.35,.12,eo(P(t,35,36))),prog:P(t,35,35.45),depth:34,face:'#ffc04d',side:'#5c3606',fit:860})}]),
// 5 NEW IDENTITY ----------------------------------------
[36,39.5,t=>{const p=P(t,36,39.5);dawn(t,p);cam(540,940,1.12+.14*p,0,()=>{S(()=>{g.translate(-p*50,0);skyline(120,'#6b3a24','#ffcf94')});});
  cam(540,980,1.35+.12*p,0,()=>{g.fillStyle='#1a0f0b';g.fillRect(-900,GY,2900,1200);floor('#ffe3b5');const ph=(t-36)*3.1,q=gait(ph,64,36);shadow(540);man({x:470+p*120,y:GY-194-Math.abs(Math.sin(ph))*5,lean:.02,head:-.1,smile:1,...q,rim:'#ffe3b5',far:'#c99a6a',tee:'#2a2320'})});dust(t,70,'#fff0c8',-22,1.2)}],
[39.5,42,t=>{const p=P(t,39.5,42);dawn(t,.7+p*.3);cam(540,900,1+.05*p,0,()=>skyline(80-p*30,'#7a4128','#ffcf94',1500),.6);
  cam(540,800,1.04+.2*eo(p),.012*Math.sin(t),()=>portrait(540,850,1.18,{rimL:'#ffc46a',rimR:'#ff8f3a',warm:1,up:eo(P(t,39.8,40.8)),smile:eio(P(t,41,41.7)),open:t<41.7?.18+.22*Math.sin(t*15):0,blink:(t>40.2&&t<40.34)?1:0,brow:.3}));dust(t,80,'#fff0c8',-26,1.4)}],
[42,45,t=>{const e=P(t,43.7,44.05);dawn(t,1);S(()=>{g.fillStyle=`rgba(10,6,4,${.62+.3*e})`;g.fillRect(0,0,W,H)});light(540,860,900,'#d98324',.4);
  S(()=>{g.globalAlpha=1-e;const y=(1-0)*0;text3d('HUTANG',540,600+y,300,{rot:lerp(-.3,.04,eo(P(t,42,43.4))),prog:P(t,42,42.35),depth:36,face:'#ff4a3a',side:'#4d0f09',fit:820});text3d('JADI PERMULAAN.',540,760,130,{prog:P(t,42.2,42.6),depth:16,side:'#4a4034',fit:820});
   text3d('DISIPLIN',540,1080,300,{rot:lerp(.3,-.04,eo(P(t,42.6,43.7))),prog:P(t,42.6,42.95),depth:36,face:'#ffc04d',side:'#5c3606',fit:820});text3d('JADI JAWAPAN.',540,1240,130,{prog:P(t,42.8,43.2),depth:16,side:'#4a4034',fit:820})});
  if(e>0)S(()=>{g.globalAlpha=e;const z=lerp(1.12,1,eo(P(t,43.7,45)));g.translate(540,860);g.scale(z,z);S(()=>{g.translate(0,-120);g.scale(4.2,4.2);cap(INK)});text3d('HAKIM LOCO',0,190,210,{prog:P(t,43.75,44.15),depth:26,side:'#5c3606',fit:860});line([[-300*e,250],[300*e,250]],6,GOLD);txt('AKU KURUS SEBAB HUTANG',0,320,34,'#ffe3b5','800','center',6)});dust(t,70,'#ffd890',-40)}]];
function dumbShadow(){S(()=>{g.translate(900,1040);dumbbell(1.8,'#8b8d95')})}
function dawn(t,p){sky('#2b3a5c','#c9713a','#ffcf8a');light(700,1000-p*170,1100,'#ffb35a',.75);circ(700,1010-p*170,120,'#fff1cf');light(700,1010-p*170,420,'#fff1cf',.8)}
function bro(x,y,dir,t,a){S(()=>{g.globalAlpha=a;const f=.5+.5*Math.sin(t*6);const o=man({x,y,dir,lean:-.05,head:-.1+f*.08,smile:1,nocap:1,fl:[-36,196],fr:[36,196],hl:[-6,112,1],hr:[58,-40-f*8,1],rim:'#cfd8e6',tee:'#39404d'})})}

// ---------- new scenes for the final script ----------
const at=(s,a,b,fn)=>[a,b,fn];
const N={
duit:t=>{const p=P(t,5,7);sky('#0a0d14','#10151c','#050506');light(560,800,850,'#3f6b56',.6);
  cam(540,960,1.2+.12*p,0,()=>{floor();shadow(360);man({x:340,y:GY-194,lean:-.06,head:-.3,fl:[-36,194],fr:[36,194],hl:[20,140,-1],hr:[34,-6-6*Math.sin(t*5),1]});
   S(()=>{const a=back(P(t,5.1,5.5));g.translate(620,770);g.scale(a,a);circ(-190,150,14,BODY,INK,4);circ(-150,112,24,BODY,INK,4);rr(-140,-190,420,280,70,'#10151c',INK,5);
    for(let i=0;i<3;i++){const y=30-i*38,q=back(P(t,5.6+i*.25,5.95+i*.25));S(()=>{g.translate(70+(i%2)*14,y-40);g.scale(q,q);rr(-120,-34,240,68,8,'#16382a','#7ddca8',4);circ(0,0,20,null,'#7ddca8',3);txt('RM',0,9,24,'#c9f5dd','800')})}})});dust(t,35,'#a8f0c8')},
supp:t=>{const p=P(t,7,8.75);sky('#0c0c12','#171420','#050506');light(540,760,900,'#6a4fa0',.55);cam(540,900,1.08+.14*p,-.02+.03*p,()=>{floor(INK,1120);
   [['WHEY','MASS',300,1],['FAT','BURNER',760,.86],['PRE','WORKOUT',540,1.12]].forEach(([a,b,x,k],i)=>{const q=eo(P(t,7.0+i*.22,7.25+i*.22));S(()=>{g.translate(x,1120-(1-q)*1000);g.scale(k,k);rr(-120,-340,240,340,26,'#14161c',INK,5);rr(-104,-396,208,62,12,'#24262e',INK,5);g.fillStyle=i==2?'#3b1518':'#262b3a';g.fillRect(-117,-262,234,170);txt(a,0,-186,64);txt(b,0,-128,44,'#c9c5bc');
     const w=back(P(t,7.75+i*.14,8.0+i*.14));S(()=>{g.translate(96,-330);g.rotate(.2+Math.sin(t*6+i)*.06);g.scale(w,w);rr(-20,-8,150,72,8,RED);circ(-2,28,7,'#200');txt('RM$$$',66,43,36,'#fff')})})})});dust(t,35,'#d0b8ff')},
gym:t=>{sky('#0a0d14','#131820','#050506');light(540,800,850,'#46709c',.55);const p=P(t,8.75,10.5);cam(540,880,1.04+.1*p,0,()=>{rr(190,470,700,800,28,'#0f131a',INK,6);g.fillStyle=RED;g.beginPath();g.roundRect(193,473,694,130,[25,25,0,0]);g.fill();txt('GYM SETIAP HARI',540,574,66,'#fff');for(const x of[330,750])rr(x-12,436,24,60,10,BODY,INK,5);
   for(let i=0;i<28;i++){const x=246+(i%7)*98,y=680+(i/7|0)*142;rr(x-38,y-46,76,112,10,'#171c25','rgba(244,241,234,.35)',2);txt(i+1,x,y-8,26,'#8d95a3','800');const q=back(P(t,8.9+i*.034,9.06+i*.034));S(()=>{g.translate(x,y+32);g.scale(q*.42,q*.42);dumbbell(1)})}});dust(t,30,'#a9c8ff')},
appetite:t=>{const p=P(t,12.25,14.25),push=eio(P(t,12.9,13.6));sky('#08090d','#12131a','#040405');light(540,560,800,'#536074',.5);cam(540,960,1.28+.14*p,0,()=>{
   const y=GY-150;man({x:300,y:GY-150,lean:.12+.16*push,head:.1+.42*push,fl:[88,150],fr:[104,150],hl:[lerp(120,88,push),lerp(60,96,push),-1],hr:[lerp(110,150,Math.sin(push*Math.PI))-20*push,lerp(74,70,push),-1]});rr(250,GY-140,90,16,6,'#14161c',INK,4);line([[262,GY-124],[256,GY]],6,INK);line([[330,GY-124],[336,GY]],6,INK);
   rr(400,GY-206,460,18,6,'#14161c',INK,4);line([[440,GY-188],[440,GY]],7,INK);line([[830,GY-188],[830,GY]],7,INK);floor();
   S(()=>{g.translate(500+push*220,GY-214);g.beginPath();g.ellipse(0,0,84,13,0,0,7);g.fillStyle='#1b1d23';g.fill();g.lineWidth=4;g.strokeStyle=INK;g.stroke();g.beginPath();g.arc(0,-6,46,Math.PI,0);g.closePath();g.fillStyle='#d9d4c8';g.fill();g.stroke();circ(30,-16,14,GOLD)})});
   S(()=>{g.globalAlpha=P(t,13.2,13.5);txt('SELERA',240,470,44,INK,'Anton','left',4);const m=1-eo(P(t,13.3,13.9));txt(Math.round(m*100)+'%',840,470,60,m<.3?RED:INK,'Anton','right');rr(240,496,600,30,8,'rgba(5,6,8,.7)','#9fb2c8',3);if(m>.01)rr(246,502,588*m,18,4,RED)});dust(t,30,'#cfe0ff',-10)},
fasting:t=>{const p=P(t,14.25,16);sky('#090b10','#141a24','#050506');light(540,820,800,'#4b6f9c',.6);cam(540,860,1.02+.12*p,0,()=>{circ(540,840,300,'#0f131a',INK,8);g.beginPath();g.moveTo(540,840);g.arc(540,840,270,-Math.PI/2,-Math.PI/2+TAU*.667*eo(P(t,14.3,15)));g.closePath();g.fillStyle='rgba(120,170,230,.28)';g.fill();for(let i=0;i<24;i++){const a=i/24*TAU;line([[540+Math.cos(a)*262,840+Math.sin(a)*262],[540+Math.cos(a)*(i%6?278:240),840+Math.sin(a)*(i%6?278:240)]],i%6?4:8,INK)}
    const a=-Math.PI/2+TAU*.667*eo(P(t,14.3,15));line([[540,840],[540+Math.cos(a)*220,840+Math.sin(a)*220]],10,INK);circ(540,840,16,INK);txt('16:8',540,980,90);
    const k=ex(P(t,15.1,15.3)),k2=ex(P(t,15.22,15.42));if(k>0)line([[300,600],[300+480*k,600+480*k]],30,RED);if(k2>0)line([[780,600],[780-480*k2,600+480*k2]],30,RED)});dust(t,30,'#a9c8ff')},
sedar:t=>{const p=P(t,18,19.5),on=P(t,18.55,18.7);sky(on?'#14100c':'#050507',on?'#22170e':'#07070a','#040405');light(540,640,900,'#e0a04a',.65*on);cam(540,790,1.9+.4*eo(p),0,()=>portrait(540,800,1.1,{rimL:on?'#ffc46a':'#26303f',rimR:on?'#ffc46a':'#26303f',blink:1-P(t,18.45,18.6),up:.6*on,brow:.6*on,open:MOUTH}));dust(t,40,'#ffd890',-20,on)},
carry:t=>{const p=P(t,19.5,22.5);sky('#0a0a10','#1a1212','#050405');light(850,700,900,'#a85a28',.3+.35*p);cam(540,1010,1.18+.12*p,0,()=>{const u=(t-19.5);S(()=>{g.translate(-u*30,0);g.globalAlpha=.6;skyline(120,'#0e0f15','#4b4a55')});floor();for(let i=0;i<10;i++){const x=((i*240-u*130)%2400+2400)%2400-700;line([[x,GY+34],[x+90,GY+34]],5,'rgba(244,241,234,.4)')}
   const q=gait(u*4.4,52,30);const bob=Math.abs(Math.sin(u*4.4))*8,hip=GY-184-bob;shadow(520,GY,150);q.fl[1]=GY-hip-(196-q.fl[1]);q.fr[1]=GY-hip-(196-q.fr[1]);man({x:500,y:hip,lean:.34,head:-.12,...q,hl:[52,-66,-1],hr:[-34,-66,1]});
   S(()=>{g.translate(520,hip-222);g.rotate(-.04+Math.sin(u*4.4)*.03);['HUTANG','KOMITMEN'].forEach((s,i)=>S(()=>{g.translate(i?14:-8,-i*92);const w=390-i*50;rr(-w/2,-84,w,84,6,'#1d1013',RED,5);txt(s,0,-18,58,INK,'Anton','center',3)}))});
   const h=back(P(t,21.3,21.7));S(()=>{g.translate(810,900);const b=1+.09*Math.max(0,Math.sin(t*TAU*2));g.scale(h*b,h*b);heart(0,0,1,GOLD,'#3a240a')})});dust(t,40,'#ffcf90')},
aset:t=>{const p=P(t,22.5,23.9),y=lerp(560,1230,eio(P(t,22.6,23.5)));sky('#0b0d12','#16130f','#050506');light(540,900,800,'#c4841f',.55);cam(540,980,1.5,0,()=>{floor();shadow(540);man({x:540,y:GY-194,lean:-.02,fl:[-38,194],fr:[38,194],hl:[-20,146,-1],hr:[24,146,-1],rim:'#ffe9c4'})});S(()=>{g.globalAlpha=.9;line([[250,y],[830,y]],5,GOLD);g.globalAlpha=.14;g.fillStyle=GOLD;g.fillRect(250,y-150,580,150)});brackets(540,900,400,GOLD,P(t,22.5,22.7));
   [['JANTUNG',780,.35],['OTAK',560,.1],['TENAGA',1010,.6]].forEach(([s,yy,d],i)=>{const a=P(t,22.7+d*.8,22.9+d*.8);S(()=>{g.globalAlpha=a;const l=i==1;line(l?[[470,yy+60],[360,yy],[250,yy]]:[[610,yy+20],[720,yy],[850,yy]],3,GOLD);txt(s,l?250:850,yy-12,34,INK,'Anton',l?'left':'right',2)})});
   text3d('ASET',540,430,250,{rot:lerp(-.4,.1,eo(P(t,23,23.9))),prog:P(t,23,23.35),depth:32,face:'#ffc04d',side:'#5c3606',fit:760})},
depan:t=>{const p=P(t,25.4,27.75);sky('#0c1019','#2a1b1a','#0a0605');cam(540,900,1.05+.14*p,0,()=>{light(540,820,700,'#ff9d4a',.35+.45*p);S(()=>{g.beginPath();g.moveTo(500,830);g.lineTo(580,830);g.lineTo(1240,2100);g.lineTo(-160,2100);g.closePath();g.fillStyle='#0d0d12';g.fill();line([[500,830],[-160,2100]],5,INK);line([[580,830],[1240,2100]],5,INK);for(let i=0;i<9;i++){const q=((i/9+t*.09)%1)**2.4,q2=q+.03+q*.12;const y=830+q*1270,y2=830+Math.min(1,q2)*1270;line([[540,y],[540,y2]],3+q*22,'rgba(244,241,234,.7)')}line([[-300,830],[1400,830]],3,'rgba(255,220,180,.6)')});
    // seen from behind, small against the road
    S(()=>{g.translate(540,1230);const s=1;for(const k of[-1,1]){limb([[k*22,-196],[k*30,-20]],30,BODY,INK);rr(k*30-24,-22,48,30,10,INK);limb([[k*56,-330],[k*74,-256],[k*66,-190]],24,'#22252d',INK)}g.beginPath();g.moveTo(-46,-186);g.lineTo(46,-186);g.lineTo(62,-338);g.quadraticCurveTo(0,-372,-62,-338);g.closePath();g.fillStyle='#22252d';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();line([[0,-352],[0,-378]],24,INK);circ(0,-408,40,BODY,INK,5);g.beginPath();g.arc(0,-416,43,Math.PI*.95,Math.PI*2.05);g.closePath();g.fillStyle='#050506';g.fill();g.stroke();g.beginPath();g.arc(0,-408,17,Math.PI,0);g.stroke()})});
    text3d('MASA DEPAN?',540,560,190,{rot:lerp(-.25,.08,p),prog:P(t,26.4,27),depth:20,side:'#4a3a2a',fit:800});dust(t,45,'#ffcf90')},
selesai:t=>{const p=P(t,33.95,35.5);sky('#0f0d0c','#231a10','#060505');light(540,820,900,'#c98a2b',.6);cam(540,900,1.06+.1*p,0,()=>{[[340,760,-.12],[740,800,.1],[540,960,-.03]].forEach(([x,y,r],i)=>{const q=eo(P(t,33.95+i*.08,34.2+i*.08));S(()=>{bill(x,y+(1-q)*900,r,BILLS[[0,2,4][i]][0],BILLS[[0,2,4][i]][1],1.1);const k=P(t,34.45+i*.3,34.6+i*.3);if(k>0){const z=lerp(2.4,1,eo(k));g.translate(x,y);g.rotate(r-.25);g.scale(z,z);g.globalAlpha=k;rr(-168,-54,336,104,10,'rgba(233,228,216,.9)','#1c7a45',9);txt('SELESAI',0,32,84,'#1c7a45','Anton','center',4)}})})});dust(t,40,'#ffcf90')},
ecg:t=>{const p=P(t,35.5,38.4),flat=P(t,36.7,37.1);sky('#08080c',flat>.5?'#1a0a0c':'#17100c','#040405');light(540,800,820,flat>.5?'#7a1218':'#b5611f',.6);cam(540,860,1.02+.12*p,0,()=>{const b=1+.1*(1-flat)*Math.max(0,Math.sin(t*TAU*2));S(()=>{g.translate(540,800);g.scale(b*2.7,b*2.7);heart(0,0,1,flat>.5?'#8d4a4a':RED,flat>.5?'#120a0c':'#3a0a0d')});
    // the trace: heartbeat, then fading
    S(()=>{g.beginPath();for(let x=0;x<=900;x+=5){const u=t-(900-x)/420,ph=((u*2)%1+1)%1,amp=lerp(1,.05,P(u,36.6,37.0));let y=0;if(ph<.08)y=-ph/.08*30;else if(ph<.16)y=-30+(ph-.08)/.08*180;else if(ph<.24)y=150-(ph-.16)/.08*330;else if(ph<.32)y=-180+(ph-.24)/.08*180;g.lineTo(90+x,1190+y*.55*amp)}g.lineWidth=7;g.lineJoin='round';g.strokeStyle=flat>.5?RED:INK;g.stroke()});
    const m=1-eio(P(t,36.6,37.8));txt('KESIHATAN',150,470,48,INK,'Anton','left',4);txt(Math.round(m*88+12)+'%',930,470,64,m<.4?RED:INK,'Anton','right');rr(150,496,780,32,8,'rgba(5,6,8,.7)','#a89a8a',3);rr(156,502,768*(m*.88+.12),20,4,m<.4?RED:GOLD)});dust(t,35,'#ffb0a0',-12)},
tamat:t=>{const e=P(t,42.88,43.1),o=1-P(t,42.65,42.88);dawn(t,1);
  if(o>0){cam(540,900,1.02,0,()=>skyline(90,'#7a4128','#ffcf94',1250),.6);cam(540,960,1.02+.12*eo(P(t,39.7,42.8)),.01*Math.sin(t),()=>portrait(540,660,1.0,{rimL:'#ffc46a',rimR:'#ff8f3a',warm:1,up:eo(P(t,39.8,40.8)),smile:eio(P(t,41.2,41.9)),open:MOUTH*.8,brow:.3,blink:t>40.6&&t<40.74?1:0}));
   S(()=>{const q=g.createLinearGradient(0,820,0,1150);q.addColorStop(0,'rgba(10,6,4,0)');q.addColorStop(1,'rgba(10,6,4,.88)');g.fillStyle=q;g.fillRect(0,820,W,1100)})}
  S(()=>{g.fillStyle=`rgba(10,6,4,${.94*(1-o)})`;g.fillRect(0,0,W,H)});if(e>0)light(540,860,900,'#d98324',.35*e);
  if(o>0)S(()=>{g.globalAlpha=o;const L=(s,y,sz,a,o)=>text3d(s,540,y,sz,{prog:P(t,a,a+.35),fit:820,...o});
   L('KURUS SEBAB',1010,104,39.75,{depth:18,side:'#4a4034'});L('HUTANG',1212,214,40.0,{depth:36,face:'#ff4a3a',side:'#4d0f09',rot:lerp(-.3,.05,eo(P(t,40,41.5)))});
   L('KUAT SEBAB',1340,104,41.1,{depth:18,side:'#4a4034'});L('DISIPLIN',1542,214,41.4,{depth:36,face:'#ffc04d',side:'#5c3606',rot:lerp(.3,-.05,eo(P(t,41.4,42.8)))})});
  if(e>0)S(()=>{g.globalAlpha=e;const z=lerp(1.12,1,eo(P(t,42.85,45)));g.translate(540,860);g.scale(z,z);S(()=>{g.translate(-75,-150);g.scale(4.2,4.2);cap(INK)});txt('AKU',0,30,60,'#ffe3b5','Anton','center',16);text3d('HAKIM LOCO',0,230,210,{prog:P(t,42.95,43.4),depth:26,side:'#5c3606',fit:860});line([[-300*e,290],[300*e,290]],6,GOLD);txt('AKU KURUS SEBAB HUTANG',0,360,34,'#ffe3b5','800','center',6)});dust(t,70,'#ffd890',-40)}};
function heart(x,y,s,c,f){S(()=>{g.translate(x,y);g.scale(s,s);g.beginPath();g.moveTo(0,72);g.bezierCurveTo(-120,-10,-76,-92,-28,-76);g.quadraticCurveTo(-6,-70,0,-44);g.quadraticCurveTo(6,-70,28,-76);g.bezierCurveTo(76,-92,120,-10,0,72);g.closePath();g.fillStyle=f;g.fill();g.lineWidth=5;g.strokeStyle=c;g.lineJoin='round';g.stroke()})}
// reuse a scene, remapping its own clock [oa,ob] onto film time [a,b]
const use=(a,b,oa,ob)=>[a,b,t=>OLD.find(s=>oa>=s[0]&&oa<s[1])[2](lerp(oa,ob,(t-a)/(b-a)))];
const SHOTS=[use(0,1,0,1.4),use(1,2,1.55,2.75),use(2,5,3.5,6),
 [5,7,N.duit],[7,8.75,N.supp],[8.75,10.5,N.gym],use(10.5,12.25,7,8.9),[12.25,14.25,N.appetite],[14.25,16,N.fasting],use(16,18,9.0,11),
 [18,19.5,N.sedar],[19.5,22.5,N.carry],[22.5,23.9,N.aset],use(23.9,25.4,29.3,31.3),[25.4,27.75,N.depan],
 use(27.75,29.25,31.5,33),use(29.25,30.5,15.5,17.3),use(30.5,31,18,19.2),use(31,31.75,20.3,21.4),use(31.75,32.7,21.5,23.3),use(32.7,33.1,33,33.5),use(33.1,33.5,33.5,34),use(33.5,33.95,34,34.5),
 [33.95,35.5,N.selesai],[35.5,38.4,N.ecg],use(38.4,39.7,36,38),[39.7,45,N.tamat]];
// ---------- transitions & master render ----------
// HUTANG lands at 3.2 (4.5 on the hook scene's own clock)
let MOUTH=0;
// scene clock <-> film time: scenes stretch to fit the voice, transitions always run at real speed
const seg=(v,i,j)=>{let k=1;while(k<ANCHORS.length-1&&v>ANCHORS[k][i])k++;const a=ANCHORS[k-1],b=ANCHORS[k];return a[j]+(v-a[i])*(b[j]-a[j])/(b[i]-a[i])},toFilm=t=>seg(t,0,1),toScene=T=>seg(T,1,0);
const WHIP=[1,7,8.75,12.25,16,22.5,29.25,30.5,31],PUNCH=[2,5,10.5,14.25,18,19.5,23.9,25.4,27.75,31.75,32.7,33.1,33.5,33.95,35.5,38.4],GLT=[[2,.2],[3.2,.3],[5,.2],[10.5,.2],[16,.2],[24.65,.2],[36.7,.25]],FLASH=[[1.98,.1,'#fff',.5],[3.2,.16,'#fff',.95],[3.42,.08,'#ff2020',.5],[18,.2,'#000',1],[18.55,.25,'#ffd9a0',.5],[31.75,.12,'#ffd9a0',.6],[38.4,.7,'#fff0d0',.95],[39.7,.3,'#fff0d0',.7]];
for(const L of[WHIP,PUNCH])L.forEach((c,i)=>L[i]=toFilm(c));for(const L of[GLT,FLASH])L.forEach(e=>e[0]=toFilm(e[0]));
const SHAKE=[[3.2,46],[5,14],[7.2,10],[7.42,10],[7.64,14],[15.15,14],[31.75,20],[32.7,14],[33.1,14],[33.5,14],[34.5,14],[34.8,14],[35.1,14],[40.05,16],[41.45,16],[43,12]].map(([c,a])=>[toFilm(c),a]);
function shot(T){const t=toScene(T),s=SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS.at(-1);s[2](t)}
const acc=mk();
function render(t){t=clamp(t,0,DUR-.001);const vi=t*30;MOUTH=lerp(VOX[Math.floor(vi)]||0,VOX[Math.floor(vi)+1]||0,vi%1);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.fillStyle='#000';g.fillRect(0,0,W,H);
 let wx=0,z=1,sx=0,sy=0;
 for(const c of WHIP){const d=t-c;if(d>-.13&&d<.2)wx=d<0?-W*1.0*ei(1+d/.13):W*.9*(1-eo(d/.2))}
 for(const c of PUNCH){const d=t-c;if(d>=0&&d<.3)z=1+.22*(1-eo(d/.3));if(d<0&&d>-.1)z=1+.16*ei(1+d/.1)}
 for(const[c,a]of SHAKE){const d=t-c;if(d>=0&&d<.6){const k=a*Math.exp(-d*8);sx+=k*Math.sin(d*95);sy+=k*Math.cos(d*83)}}
 const n=Math.abs(wx)>2?7:1; // sub-frame accumulation = real motion blur on whips
 const base=mkFrame(t);
 for(let i=0;i<n;i++){S(()=>{g.globalAlpha=1/(i+1);const o=wx*(1-.16*i/ n);g.translate(W/2+o+sx,H/2+sy);g.scale(z,z);for(const k of n>1?[-1,0,1]:[0]){S(()=>{if(k){g.translate(k*W,0);g.scale(-1,1)}g.drawImage(base,-W/2-(k?0:0),-H/2)})}})}
 for(const[c,d]of GLT)if(t>=c&&t<c+d)glitch(t,1-(t-c)/d);
 finish(t);
 for(const[c,d,col,a]of FLASH)if(t>=c&&t<c+d)S(()=>{g.globalAlpha=a*(1-(t-c)/d);g.fillStyle=col;g.fillRect(0,0,W,H)});
 captions(t);
 if(t>DUR-.4)S(()=>{g.globalAlpha=P(t,DUR-.4,DUR);g.fillStyle='#000';g.fillRect(0,0,W,H)})}
// scene is drawn to the main canvas with bloom, then copied out so transitions can move it as one plate
function mkFrame(t){S(()=>shot(t));bloom(t>=48?.28:.34);const a=acc.getContext('2d');a.globalCompositeOperation='copy';a.drawImage(cv,0,0);g.fillStyle='#000';g.fillRect(0,0,W,H);return acc}
