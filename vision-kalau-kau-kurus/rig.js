// Stickman rig: one character, morphable by fat (0..1) and mus (0..1).
const W=1080,H=1920,GY=1330,INK='#111',DARK='#1d1d1d';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2, outC=k=>1-Math.pow(1-k,3), inC=k=>k*k*k;
const back=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);
const elas=k=>k<=0?0:k>=1?1:Math.pow(2,-10*k)*Math.sin((k*10-.75)*2*Math.PI/3)+1;
const {sin,cos,PI,abs,max,min,floor}=Math;
const rnd=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)};
function mix(a,b,k){ if(typeof a==='number')return lerp(a,b,k); if(Array.isArray(a))return a.map((v,i)=>mix(v,b[i],k));
  const o={};for(const q in a)o[q]=q in b?mix(a[q],b[q],k):a[q];return o}
const pw=(tab,u)=>{for(let i=1;i<tab.length;i++)if(u<=tab[i][0]){const[a,x]=tab[i-1],[b,y]=tab[i];const k=(u-a)/(b-a);return lerp(x,y,k*k*(3-2*k))}return tab.at(-1)[1]};
let c; // current 2d context

function ik(p,t,a,b,s){let dx=t[0]-p[0],dy=t[1]-p[1],d=Math.hypot(dx,dy)||1,m=(a+b)*.998;const ux=dx/d,uy=dy/d;if(d>m)d=m;
  const e=[p[0]+ux*d,p[1]+uy*d],x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(max(0,a*a-x*x))*s;
  return[p,[p[0]+ux*x-uy*h,p[1]+uy*x+ux*h],e]}
function stamps(q,r,u0,u1,add,col){c.fillStyle=col;c.beginPath();const n=70;for(let i=0;i<=n;i++){const u=lerp(u0,u1,i/n);
  const [a,b,k]=u<.5?[q[0],q[1],u*2]:[q[1],q[2],u*2-1];const x=lerp(a[0],b[0],k),y=lerp(a[1],b[1],k),R=r(u)+add;c.moveTo(x+R,y);c.arc(x,y,R,0,7)}c.fill()}
function spline(p){c.beginPath();const n=p.length;c.moveTo(...p[0]);for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],d=p[(i+1)%n],e=p[(i+2)%n];
  c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}c.closePath()}
function line(pts,w=6,col=INK){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}
function curve(a,m,b,w=6,col=INK){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...m,...b);c.stroke()}
function ell(x,y,rx,ry,f,st,w=6,rot=0){c.beginPath();c.ellipse(x,y,max(0,rx),max(0,ry),rot,0,7);if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=w;c.stroke()}}
function rr(x,y,w,h,r,f,st,lw=6){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function poly(p,f,st,lw=6){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();if(f){c.fillStyle=f;c.fill()}if(st){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function grp(f,x=0,y=0,s=1,r=0){c.save();c.translate(x,y);c.rotate(r);Array.isArray(s)?c.scale(...s):c.scale(s,s);f();c.restore()}

// ---- faces ----
const FACES={
 smile:{e:'dot',b:[0,0],m:'smile'},grin:{e:'dot',b:[-.1,-4],m:'grin'},laugh:{e:'happy',b:[-.2,-8],m:'laugh'},
 shock:{e:'big',b:[-.25,-13],m:'o'},smug:{e:'half',b:[.12,-4],b2:[-.35,-16],m:'smug'},strain:{e:'squeeze',b:[.45,4],m:'grit'},
 worry:{e:'big',b:[-.45,-10],m:'wob'},flat:{e:'dot',b:[0,2],m:'flat'},sad:{e:'half',b:[-.32,-2],m:'frown'},
 soft:{e:'dot',b:[-.25,-2],m:'soft'},det:{e:'dot',b:[.42,5],m:'flat'},push:{e:'dot',b:[.5,7],m:'grit'},proud:{e:'dot',b:[.3,2],m:'smug'},
 dizzy:{e:'spiral',b:[-.3,-10],m:'wob'},closed:{e:'closed',b:[-.1,2],m:'soft'}};
function face(o){const f=FACES[o.face||'smile'],fx=o.fx||0,fy=o.fy||0,lx=o.lx||0,ly=o.ly||0,k=o.op??1;const far=1-min(.45,abs(fx)/70);
  for(const s of[-1,1]){const sc=(s*fx<0)||fx===0?1:far;const x=fx+s*23*(1-abs(fx)/110),y=-6+fy;
    c.save();c.translate(x,y);c.scale(sc,1);
    if(o.blink&&f.e!=='happy'&&f.e!=='squeeze')line([[-8,2],[8,2]],6);
    else if(f.e==='dot'){ell(lx*4,ly*4,7.5,11,INK)}
    else if(f.e==='big'){ell(0,-3,19*k,24*k,'#fff',INK,5);ell(lx*7,ly*8-2,5.5,6.5,INK)}
    else if(f.e==='happy')curve([-12,5],[0,-17],[12,5],6.5);
    else if(f.e==='closed')curve([-11,0],[0,9],[11,0],6);
    else if(f.e==='half'){ell(lx*5,ly*4+3,7.5,8,INK);line([[-13,-4],[13,-4]],5.5)}
    else if(f.e==='squeeze'){line([[-s*10,-10],[s*8,0],[-s*10,10]].map(p=>[-p[0],p[1]]),6)}
    else if(f.e==='spiral'){c.strokeStyle=INK;c.lineWidth=4;c.beginPath();for(let i=0;i<40;i++){const a=i*.4+(o.ph||0),r=i*.42;c.lineTo(cos(a)*r,sin(a)*r)}c.stroke()}
    const b=(s>0&&f.b2)||f.b;const by=-28+b[1]+(o.bw||0)*(s>0?1:-1)-(f.e==='big'?8:0);
    line([[-13,by+s*b[0]*13],[13,by-s*b[0]*13]],7);c.restore()}
  if(o.shades){const g=o.gl||0;for(const s of[-1,1]){const sc=s*fx<0||fx===0?1:far;c.save();c.translate(fx+s*25*(1-abs(fx)/110),-6+fy);c.scale(sc,1);rr(-24,-15,48,31,[5,5,14,14],INK,INK,4);line([[-12,-6],[-2,6]],4,'#fff');c.restore()}line([[-58,-12],[58,-12]],6)}
  c.save();c.translate(fx*1.05,26+fy);c.scale(1-abs(fx)/130,1);
  switch(f.m){
   case'smile':curve([-17,-3],[0,15],[17,-3],6);break;
   case'soft':curve([-11,2],[0,8],[11,2],6);break;
   case'flat':line([[-13,3],[13,3]],6);break;
   case'frown':curve([-13,9],[0,-4],[13,9],6);break;
   case'smug':curve([-14,4],[6,13],[18,-6],6);break;
   case'grin':c.beginPath();c.moveTo(-23,-7);c.quadraticCurveTo(0,-1,23,-7);c.quadraticCurveTo(18,22,0,22);c.quadraticCurveTo(-18,22,-23,-7);c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=5.5;c.lineJoin='round';c.stroke();line([[-19,6],[19,6]],3);break;
   case'laugh':{const h=16+16*k;c.beginPath();c.moveTo(-24,-9);c.quadraticCurveTo(0,-4,24,-9);c.quadraticCurveTo(20,h,0,h);c.quadraticCurveTo(-20,h,-24,-9);c.fillStyle=INK;c.fill();c.save();c.clip();ell(0,h,14,11,FX('#e5484d','#999'));c.fillStyle='#fff';c.fillRect(-24,-10,48,8);c.restore();c.strokeStyle=INK;c.lineWidth=5;c.lineJoin='round';c.stroke();break}
   case'o':ell(0,8+6*k,11+3*k,8+13*k,INK);ell(0,14+12*k,7,5*k,FX('#e5484d','#888'));break;
   case'grit':rr(-20,-6,40,20,8,'#fff',INK,5.5);line([[-20,4],[20,4]],3);for(const x of[-9,1,11])line([[x,-5],[x,13]],3);break;
   case'wob':c.strokeStyle=INK;c.lineWidth=6;c.beginPath();for(let i=-18;i<=18;i+=2)c.lineTo(i,5+4*sin(i*.55+(o.ph||0)));c.stroke();break}
  c.restore()}

const OUTFITS={fit:{k:'fit',c:'#c4c4c4',sl:.22},suit:{k:'suit',c:'#2b2b2b',sl:.86,pants:'#2b2b2b'},melayu:{k:'melayu',get c(){return FX('#1fa35c','#e6e6e6')},sl:.86,get pants(){return FX('#1fa35c','#e6e6e6')}}};
function star2(x,y,r){poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],FX('#ffd23f','#ddd'))}
// ---- figure ----
// local space: feet at y=0, up is negative. hip/hands/feet are targets; limbs solved by IK.
const LEG=96,AU=78,AL=74,TL=150;
function widths(f,m,side,wide,waist,jig){
  if(!side){const S=(34+12*f+52*m)*wide,C=(32+36*f+46*m)*(1+(wide-1)*.8),Wa=(26+74*f+12*m)*waist+jig,Hp=30+42*f+12*m;return{b:[S,C,Wa,Hp],f:[S,C,Wa,Hp]}}
  return{b:[26+8*f+18*m,26+12*f+18*m,22+20*f+4*m,26+14*f+8*m],f:[24+8*f+20*m,26+34*f+34*m,22+84*f+6*m+jig,24+42*f+6*m]}}
function fig(o){
  o={x:540,y:GY,s:1.5,dir:1,rot:0,sq:1,fat:0,mus:0,wide:1,waist:1,jig:0,side:false,lean:0,face:'smile',out:'shorts',hair:true,skin:'#fff',alpha:1,back:false,...o};
  const {fat:f,mus:m,side}=o,hip=o.hip||[0,-182],OL=6.5;
  c.save();c.globalAlpha*=o.alpha;c.translate(o.x,o.y);c.rotate(o.rot);c.scale(o.s*o.dir*(1/Math.sqrt(o.sq)),o.s*o.sq);
  const a=o.lean*PI/180,ax=[sin(a),-cos(a)],rx=[cos(a),sin(a)],P=(u,w)=>[hip[0]+ax[0]*u*TL+rx[0]*w,hip[1]+ax[1]*u*TL+rx[1]*w];
  const wd=widths(f,m,side,o.wide,o.waist,o.jig);
  const skin=o.skin,gym=o.out==='gym',tight=o.out==='tight',over=o.out==='over';
  const armR=u=>{const fl=o.flex||0;const M=pw([[0,27],[.1,30],[.27,25+fl*13],[.46,15],[.62,22],[1,12]],u);return 11+4.5*f+m*(M*(1+(o.wide-1)*.25)-11)};
  const legR=u=>{const M=pw([[0,31],[.22,33],[.5,18],[.68,25],[1,14]],u);return 13+7*f*(1-u*.4)+m*(M-13)};
  const hx=side?6:(16+17*f+11*m);
  const feet=o.feet||[[-38-10*f-8*m,0],[38+10*f+8*m,0]],hands=o.hands||[[-(88+52*f+32*m),-188],[(88+52*f+32*m),-188]];
  const kn=o.kn||(side?[-1,-1]:[.25,-.25]),el=o.el||[1,-1];
  const CF=OUTFITS[o.out],PF=CF&&CF.pants;const stampsPants=q=>{stamps(q,legR,0,.95,OL+4,INK);stamps(q,legR,0,.945,4,PF)};
  const leg=i=>{const h=side?P(0,i?5:-5):P(0,i?hx:-hx);const ft=feet[i],q=ik(h,[ft[0],ft[1]-12],LEG,LEG,kn[i]);
    const fd=o.footDir??(side?1:(i?1:-1)*.55),fr=(o.footRot||[0,0])[i];
    stamps(q,legR,0,1,OL,INK);stamps(q,legR,0,.98,0,skin);
    if(o.out!=='bare'){stamps(q,legR,0,.34,OL+4,INK);stamps(q,legR,0,.33,4,o.sh||DARK);if(gym){const s=side?-1:(i?1:-1);const A=q[0],B=q[1];line([[lerp(A[0],B[0],.1)+s*legR(.1)*.75,lerp(A[1],B[1],.1)],[lerp(A[0],B[0],.62)+s*legR(.3)*.75,lerp(A[1],B[1],.62)]],5,'#fff')}}
    if(PF)stampsPants(q);
    grp(()=>{const L=24+7*abs(fd);c.beginPath();c.ellipse(fd*15,2,L,19,0,PI,0);c.lineTo(fd*15+L,9);c.lineTo(fd*15-L,9);c.closePath();c.lineJoin='round';c.fillStyle=PF?DARK:skin;c.strokeStyle=INK;c.lineWidth=OL;c.fill();c.stroke()},q[2][0],q[2][1]+3,1,fr);
  };
  const arm=i=>{const S=side?P(.9,i?2:-2):P(.9,(i?1:-1)*(wd.f[0]-4-12*m));const hd=hands[i],q=ik(S,hd,AU,AL,el[i]);
    stamps(q,armR,0,1,OL,INK);stamps(q,armR,0,1,0,skin);
    if(m>.6&&!side){const E=q[1];c.globalAlpha*=1;const k=.3;curve([lerp(S[0],E[0],k)-8,lerp(S[1],E[1],k)+10],[lerp(S[0],E[0],.55),lerp(S[1],E[1],.55)+14],[lerp(S[0],E[0],.75)+4,lerp(S[1],E[1],.75)+6],3,'#999')}
    if(tight||o.sleeve){stamps(q,armR,0,.2,OL+3,INK);stamps(q,armR,0,.19,3,'#c4c4c4')}
    if(gym){stamps(q,armR,.86,.93,OL,INK)}
    if(CF){stamps(q,armR,0,CF.sl,OL+3,INK);stamps(q,armR,0,CF.sl-.008,3,CF.c)}
    const hr=15+3*m+2*f;ell(q[2][0],q[2][1],hr,hr,skin,INK,OL);
    if(o.fist){const g=i?1:-1;curve([q[2][0]-5*g,q[2][1]-6],[q[2][0]+3*g,q[2][1]],[q[2][0]-5*g,q[2][1]+6],3)}
    if(o.hold)o.hold(i,q[2],q)};
  const [i0,i1]=[0,1];
  if(side){leg(0);arm(0)}
  // head goes behind torso only at the neck
  const nk=P(1.0,0),HD=P(1.0+.44+.05*m,0);const hp=[HD[0]+(o.head?.[0]||0),HD[1]+(o.head?.[1]||0)];
  {const nr=9+3*f+11*m;stamps([nk,[(nk[0]+hp[0])/2,(nk[1]+hp[1])/2],hp],()=>nr,0,1,OL,INK);stamps([nk,[(nk[0]+hp[0])/2,(nk[1]+hp[1])/2],hp],()=>nr,0,1,0,skin)}
  if(side)leg(1);else{leg(0);leg(1)}
  if(!side&&o.armsBack){arm(0);arm(1)}
  // torso
  const b=wd.b,F=wd.f,sag=.05*f;const pts=[P(1.04,-min(20+8*m,b[0]*.6)),P(1.04,min(20+8*m,F[0]*.6)),P(.93,F[0]),P(.68,F[1]),P(.33-sag,F[2]),P(.04,F[3]),P(-.13,F[3]*.45),P(-.13,-b[3]*.45),P(.04,-b[3]),P(.33-(side?0:sag),-b[2]),P(.68,-b[1]),P(.93,-b[0])];
  spline(pts);c.fillStyle=skin;c.strokeStyle=INK;c.lineWidth=OL*2;c.lineJoin='round';c.stroke();c.fill();
  c.save();spline(pts);c.clip();
  const q4=(u0,u1,col)=>poly([P(u0,-220),P(u0,220),P(u1,220),P(u1,-220)],col);
  if(o.out!=='bare'){if(!side&&f>.05){const bu=lerp(.06,.02,f);c.beginPath();c.moveTo(...P(-.3,-150));c.lineTo(...P(bu+.05,-150));c.quadraticCurveTo(...P(bu-.1*f,0),...P(bu+.05,150));c.lineTo(...P(-.3,150));c.fillStyle=o.sh||DARK;c.fill()}else q4(-.3,.07,o.sh||DARK)}
  if(!o.back){
   if(m>.35&&!gym&&!tight&&!over){c.globalAlpha*=seg(m,.35,.8);const w=wd.f;
    if(!side){curve(P(.66,-w[1]*.82),P(.5,-w[1]*.42),P(.6,-3),5);curve(P(.66,w[1]*.82),P(.5,w[1]*.42),P(.6,3),5);line([P(.82,0),P(.12,0)],4);
      for(const u of[.47,.34,.21]){curve(P(u,-w[2]*.62),P(u-.04,-w[2]*.3),P(u,-4),4);curve(P(u,w[2]*.62),P(u-.04,w[2]*.3),P(u,4),4)}}
    else{curve(P(.62,w[1]),P(.5,w[1]*.5),P(.6,0),5);for(const u of[.47,.34,.21])curve(P(u,w[2]),P(u-.03,w[2]*.5),P(u,2),4)}
    c.globalAlpha=o.alpha}
   if(f>.4&&!tight&&!over){if(!side){curve(P(.17,-4),P(.13,0),P(.17,4),5);curve(P(.62,-46*f),P(.52,-26*f),P(.58,-6*f),4,'#777');curve(P(.62,46*f),P(.52,26*f),P(.58,6*f),4,'#777')}}
  }else if(m>.4&&!gym){line([P(.8,0),P(.15,0)],4);curve(P(.8,-14),P(.62,-30),P(.52,-12),4);curve(P(.8,14),P(.62,30),P(.52,12),4)}
  if(gym){const w=F[0];if(side){poly([P(.05,-200),P(.05,200),P(.74,200),P(1.1,10),P(1.1,-16),P(.74,-200)],FX('#2478ee',DARK));poly([P(.30,-200),P(.36,200),P(.44,200),P(.38,-200)],'#fff')}
    else{poly([P(.05,-220),P(.05,220),P(.72,220),P(.8,w*.74),P(1.12,w*.6),P(1.12,w*.32),P(o.back?.95:.82,w*.2),P(o.back?.95:.82,-w*.2),P(1.12,-w*.32),P(1.12,-w*.6),P(.8,-w*.74),P(.72,-220)],FX('#2478ee',DARK));
      if(!o.back){curve(P(.62,-F[1]*.8),P(.5,-F[1]*.4),P(.58,-3),4,'#777');curve(P(.62,F[1]*.8),P(.5,F[1]*.4),P(.58,3),4,'#777');
       poly([P(.5,6),P(.28,-12),P(.29,1),P(.12,-7),P(.36,13),P(.35,0)],'#fff')}}}
  if(CF){q4(PF?-.3:.05,1.3,CF.c);const w=F[0];
    if(CF.k==='fit'){for(let i=0;i<6;i++){const u=.12+i*.17;curve(P(u,-220),P(u-.06,0),P(u,220),9,'#8b8b8b')}curve(P(1.08,-24),P(.92,0),P(1.08,24),6);line([P(.05,-200),P(.05,200)],6)}
    if(CF.k==='suit'){poly([P(1.1,-26),P(1.1,26),P(.42,0)],'#fff',INK,5);poly([P(.98,-7),P(.98,7),P(.55,9),P(.46,0),P(.55,-9)],FX('#d8342c',INK));line([P(.42,0),P(-.2,0)],4,'#777');line([P(1.1,-32),P(.7,-34),P(.42,0)],5,'#888');line([P(1.1,32),P(.7,34),P(.42,0)],5,'#888');poly([P(.72,w*.5),P(.72,w*.78),P(.77,w*.7),P(.75,w*.62),P(.79,w*.52)],'#fff')}
    if(CF.k==='melayu'){curve(P(1.08,-22),P(.95,0),P(1.08,22),6);line([P(1,0),P(.62,0)],5);for(const u of[.92,.8,.68])ell(...P(u,0),4,4,INK);q4(-.3,.28,FX('#9c1f35','#555'));for(let i=-5;i<6;i++)for(const u of[.18,.02])star2(...P(u,i*24+(u<.1?12:0)),9);line([P(.28,-200),P(.28,200)],7)}}
  if(tight){const u0=o.ride??.4;const Y=u=>u0+u;c.beginPath();c.moveTo(...P(1.2,-200));c.lineTo(...P(1.2,200));c.lineTo(...P(u0+.02,200));c.quadraticCurveTo(...P(u0+.10,0),...P(u0+.02,-200));c.closePath();c.fillStyle='#c4c4c4';c.fill();c.save();c.clip();
     for(let i=0;i<5;i++){const u=lerp(u0+.05,1.05,i/4.2);curve(P(u,-200),P(u+.12,0),P(u,200),9,'#8b8b8b')}c.restore();
     curve(P(u0+.02,-200),P(u0+.10,0),P(u0+.02,200),7);
     for(const s of[-1,1])for(let i=0;i<3;i++){line([P(.8-.1*i,s*wd.f[1]*.95),P(.78-.1*i,s*wd.f[1]*(.6-.05*i))],4)}
     ell(...P(.17,0),4,5,INK)}
  c.restore();
  if(over){const sw=o.sway||0,w=F[0]+26,pull=o.pull||0;const B=(u,x)=>P(u,x);const L=-.95;
     const body=[B(1.05,-24),B(1.05,24),B(.96,w),B(.5,w+22+pull*60),B(-.2,w+34+sw+pull*95),B(L,w+30+sw*2+pull*40),B(L-.03,0+sw),B(L,-w-30+sw*2-pull*40),B(-.2,-w-34+sw-pull*95),B(.5,-w-22-pull*60),B(.96,-w)];
     spline(body);c.strokeStyle=INK;c.lineWidth=OL*2;c.stroke();c.fillStyle='#c4c4c4';c.fill();c.save();spline(body);c.clip();for(let i=0;i<9;i++){const u=.85-i*.22;curve(P(u,-260),P(u-.08,sw),P(u,260),11,'#8b8b8b')}c.restore();
     for(const x of[-60,-20,35,70])curve(P(-.2,x+sw*.4),P(-.5,x+8+sw),P(-.86,x+sw*1.6),4,'#555');curve(P(1.05,-26),P(.86,0),P(1.05,26),7)}
  // head
  if(side||(!o.armsBack&&!o.armsTop)){side?arm(1):(arm(0),arm(1))}
  if(over){for(const i of[0,1]){const S=P(.93,(i?1:-1)*(F[0]-6)),hd=hands[i],q=ik(S,hd,AU,AL,el[i]);const r=u=>30+u*22;stamps(q,r,0,.66,OL,INK);stamps(q,r,0,.655,0,'#c4c4c4')}}
  c.save();c.translate(...hp);c.rotate((o.tilt||0));const R=64;
  const hs=1+.05*f;c.scale(hs*(o.hsx||1),1/(o.hsx||1));
  if(o.hair){c.strokeStyle=INK;c.lineCap='round';c.lineWidth=8;const sw=o.hsw||0;for(const[x,dx,h]of[[-14,-16,22],[0,3,32],[14,20,24]]){c.beginPath();c.moveTo(x,-R+3);c.quadraticCurveTo(x+dx*.2,-R-h*.6,x+dx+sw,-R-h);c.stroke()}}
  ell(0,0,R,R*.98,skin,INK,OL+.5);
  if(gym||o.band){c.save();c.beginPath();c.arc(0,0,R-3,0,7);c.clip();c.beginPath();c.moveTo(-70,-46);c.quadraticCurveTo(0,-62,70,-46);c.lineTo(70,-28);c.quadraticCurveTo(0,-43,-70,-28);c.fillStyle=FX('#e5322d',DARK);c.fill();c.restore()}
  if(o.out==='melayu'){poly([[-58,-34],[-52,-88],[52,-88],[58,-34]],DARK,INK,7);line([[-50,-74],[50,-74]],3,'#666')}
  if(o.shine!=null){c.save();c.beginPath();c.arc(0,0,R-4,0,7);c.clip();const X=lerp(-150,150,o.shine);poly([[X-26,80],[X+26,-80],[X+58,-80],[X+6,80]],'rgba(0,0,0,.13)');poly([[X+22,80],[X+74,-80],[X+84,-80],[X+32,80]],'rgba(0,0,0,.13)');c.restore()}
  if(!o.back){c.translate(0,gym||o.band?8:0);face({...o,fx:o.fx??(side?24:0)});if(f>.5&&!side){curve([-20,52],[0,60],[20,52],4,'#777')}}
  c.restore();
  if(o.armsTop){arm(0);arm(1)}
  c.restore()}

// ---- poses ----
const P0=(f,m,t=0)=>({hip:[0,-182+1.5*sin(t*3)],hands:[[-(84+56*f+36*m),-190+3*sin(t*3)],[(84+56*f+36*m),-190+3*sin(t*3)]],el:[.6+.4*m,-.6-.4*m]});
const DBI=(f,m,k=1,w=1)=>{const S=(34+12*f+52*m)*w;return{hip:[0,-180],hands:[[-(S+34),-392-14*k],[S+34,-392-14*k]],el:[-1,1],flex:k,fist:true}};
const MOST=(m,k)=>({hip:[0,-172],hands:[[-26,-215+4*k],[26,-215+4*k]],el:[1,-1],flex:k,fist:true});
const HIPS=(f,m)=>({hip:[0,-182],hands:[[-(44+44*f+12*m),-196],[44+44*f+12*m,-196]],el:[1,-1],fist:true});
const RUN=(p,k=1)=>({side:true,hip:[0,-172-10*abs(sin(p))],lean:10,feet:[[78*cos(p)*k,-max(0,72*sin(p))*k],[-78*cos(p)*k,-max(0,-72*sin(p))*k]],footRot:[max(0,-sin(p+.9))*0+.5*max(0,sin(p))*(cos(p)<0?1:-.4),.5*max(0,-sin(p))*(cos(p)>0?1:-.4)],
  hands:[[28-78*cos(p),-262-26*abs(cos(p))],[28+78*cos(p),-262-26*abs(cos(p))]],el:[1,1],kn:[-1,-1],fist:true});
const WALK=(p,f,m,amp=1)=>({side:true,hip:[0,-180-5*abs(sin(p))],lean:2,feet:[[52*cos(p)*amp,-max(0,30*sin(p))],[-52*cos(p)*amp,-max(0,-30*sin(p))]],hands:[[-48*cos(p)*amp-6,-200],[48*cos(p)*amp+10+20*f,-200]],el:[.6,.6],kn:[-1,-1]});
