const cv=document.getElementById('c');let g=cv.getContext('2d');const W=1080,H=1920;
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,p)=>a+(b-a)*p,P=(t,a,b)=>clamp((t-a)/(b-a));
const eo=p=>1-(1-p)**3,ei=p=>p**3,eio=p=>p<.5?4*p**3:1-(-2*p+2)**3/2,ex=p=>p>=1?1:1-2**(-10*p),back=p=>1+2.7*(p-1)**3+1.7*(p-1)**2;
const R=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const INK='#f4f1ea',BODY='#0e1015',RED='#ff2d2d',GOLD='#ffb63d';
function S(fn){g.save();fn();g.restore()}
function line(pts,w,c){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round';g.stroke()}
function rr(x,y,w,h,r,fill,stroke,lw=4){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function circ(x,y,r,fill,stroke,lw=4){g.beginPath();g.arc(x,y,Math.max(0,r),0,7);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function txt(s,x,y,sz,c=INK,f='Anton',al='center',sp=0){g.font=f=='Anton'?`${sz}px Anton`:`${f} ${sz}px Inter`;g.letterSpacing=sp+'px';g.textAlign=al;g.textBaseline='alphabetic';g.fillStyle=c;g.fillText(s,x,y);g.letterSpacing='0px'}
function light(x,y,r,c,a){S(()=>{g.globalAlpha*=a;g.globalCompositeOperation='lighter';const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)})}
function sky(a,b,c){const q=g.createLinearGradient(0,-300,0,H+300);q.addColorStop(0,a);q.addColorStop(.6,b);q.addColorStop(1,c);g.fillStyle=q;g.fillRect(-1500,-1500,W+3000,H+3000)}
// camera: centre on (x,y) at zoom z, roll r. depth d<1 = far layer (parallax)
function cam(x,y,z,r,fn,d=1){S(()=>{const zz=1+(z-1)*d;g.translate(W/2,H/2);g.rotate(r||0);g.scale(zz,zz);g.translate(-(W/2+(x-W/2)*d),-(H/2+(y-H/2)*d));fn()})}
// extruded, per-letter 3D text. rot = yaw in rad, depth in px
function text3d(s,x,y,sz,{rot=0,depth=26,face=INK,side='#3a3a3a',prog=1,sp=4,fit=0,out=null}={}){
 g.font=`${sz}px Anton`;let ws=[...s].map(ch=>g.measureText(ch).width+sp),tot=ws.reduce((a,b)=>a+b,0);
 if(fit&&tot>fit){const k=fit/tot;sz*=k;ws=ws.map(w=>w*k);tot=fit}
 let cx=-tot/2;const cs=Math.cos(rot),sn=Math.sin(rot);
 [...s].forEach((ch,i)=>{const p=clamp(prog*(1+s.length*.12)-i*.12),e=back(p),lx=cx+ws[i]/2;cx+=ws[i];if(p<=0)return;
  const r2=rot+(1-e)*1.5,c2=Math.max(.05,Math.cos(r2)),s2=Math.sin(r2),pz=1+lx*sn/1800;
  S(()=>{g.translate(x+lx*cs,y+(1-e)*sz*.5);g.scale(pz,pz);g.globalAlpha*=clamp(p*3);g.font=`${sz}px Anton`;g.textAlign='center';g.textBaseline='alphabetic';
   for(let k=depth;k>0;k-=2){S(()=>{g.translate(-s2*k*1.3-0.15*k,k*.55);g.scale(c2,1);g.fillStyle=side;g.globalAlpha*=1;g.fillText(ch,0,0)})}
   g.scale(c2,1);g.fillStyle=face;g.fillText(ch,0,0);if(out){g.lineWidth=3;g.strokeStyle=out;g.strokeText(ch,0,0)}})});return tot}
// ---------- character ----------
function ik(ax,ay,bx,by,l1,l2,dir){let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1e-3,m=(l1+l2)*.999;if(d>m){dx*=m/d;dy*=m/d;d=m}
 const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),th=Math.atan2(dy,dx)+dir*a;return[[ax,ay],[ax+Math.cos(th)*l1,ay+Math.sin(th)*l1],[ax+dx,ay+dy]]}
function limb(p,w,fill,rim){line(p,w+9,rim);line(p,w,fill)}
// q: hip x,y (world), lean, head, hl/hr hand targets rel. shoulder, fl/fr feet rel. ground-hip point, dir, prop(handR)
function man(q){S(()=>{g.translate(q.x,q.y);const s=q.s||1;g.scale(s*(q.dir||1),s);const rim=q.rim||INK,far=q.far||'#8d8b88',tee=q.tee||'#22252d';
 const L=q.lean||0,sx=Math.sin(L)*150,sy=-Math.cos(L)*150;                     // shoulder
 const foot=(p,c,a=0)=>S(()=>{g.translate(p[0],p[1]);g.rotate(a);g.beginPath();g.moveTo(-20,-20);g.lineTo(12,-20);g.quadraticCurveTo(44,-10,50,6);g.lineTo(50,14);g.lineTo(-22,14);g.closePath();g.fillStyle=c;g.fill();g.lineWidth=4;g.strokeStyle='#050608';g.beginPath();g.moveTo(-22,6);g.lineTo(50,6);g.stroke()});
 const leg=(f,r)=>{const p=ik(0,0,f[0],f[1]-14,98,98,-1);limb([p[0],p[1],p[2]],27,BODY,r);limb([p[0],[lerp(p[0][0],p[1][0],.8),lerp(p[0][1],p[1][1],.8)]],42,'#15171d',r);foot([p[2][0],p[2][1]],r,f[2]||0)};
 const arm=(h,r)=>{const p=ik(sx,sy+16,sx+h[0],sy+16+h[1],80,76,-(h[2]||1));limb(p,21,BODY,r);limb([p[0],[lerp(p[0][0],p[1][0],.62),lerp(p[0][1],p[1][1],.62)]],35,tee,r);circ(p[2][0],p[2][1],14,BODY,r,4);return p[2]};
 leg(q.fl,far);const hl=arm(q.hl,far);if(q.propL)S(()=>{g.translate(...hl);q.propL()});
 leg(q.fr,rim);
 // torso (tee)
 const nx=Math.cos(L),ny=Math.sin(L);g.beginPath();g.moveTo(-28,8);g.lineTo(28,8);g.lineTo(sx+36*nx,sy+22+36*ny);g.quadraticCurveTo(sx+30*nx,sy-8,sx+4,sy-10);g.quadraticCurveTo(sx-34*nx,sy-8,sx-36*nx,sy+22-36*ny);g.closePath();g.fillStyle=tee;g.fill();g.lineWidth=4.5;g.strokeStyle=rim;g.lineJoin='round';g.stroke();
 // neck + head + snapback
 const hA=L*.6+(q.head||0),hx=sx+Math.sin(L)*30+Math.sin(hA)*28,hy=sy-34-Math.cos(hA)*24;line([[sx,sy-6],[hx-3,hy+18]],22,rim);line([[sx,sy-6],[hx-3,hy+18]],14,BODY);
 S(()=>{g.translate(hx,hy);g.rotate(hA);g.beginPath();g.ellipse(0,0,37,43,0,0,7);g.fillStyle=BODY;g.fill();g.lineWidth=4.5;g.strokeStyle=rim;g.stroke();
  circ(20,6,3.6,rim);line([[15,24],[27,23+(q.smile?-4:2)]],3.5,rim);line([[-6,4],[-6,12]],4,rim);if(q.nocap){g.beginPath();g.moveTo(-40,2);g.quadraticCurveTo(-50,-62,4,-60);g.quadraticCurveTo(46,-58,36,-20);g.quadraticCurveTo(6,-32,-18,-14);g.quadraticCurveTo(-24,0,-40,2);g.closePath();g.fillStyle=rim;g.fill()}else cap(rim)});
 const hr=arm(q.hr,rim);if(q.prop)S(()=>{g.translate(...hr);q.prop()});
 q.out={h:[q.x+hr[0]*s*(q.dir||1),q.y+hr[1]*s],head:[q.x+hx*s*(q.dir||1),q.y+hy*s]};
 });return q.out}
function cap(rim){g.beginPath();g.moveTo(-41,-6);g.quadraticCurveTo(-46,-56,-4,-58);g.quadraticCurveTo(36,-58,39,-14);g.closePath();g.fillStyle='#050506';g.fill();g.lineWidth=4.5;g.strokeStyle=rim;g.stroke();
 rr(26,-20,54,11,5,'#050506',rim,4);circ(-3,-59,4,rim);g.beginPath();g.moveTo(-3,-57);g.quadraticCurveTo(12,-40,12,-14);g.lineWidth=2;g.stroke();txt('HL',22,-24,18,rim)}
function dumbbell(s=1,c=INK){S(()=>{g.scale(s,s);rr(-46,-6,92,12,4,BODY,c,4);for(const k of[-1,1]){rr(k*40-11,-28,22,56,6,'#1b1d23',c,4);rr(k*58-8,-20,16,40,5,'#1b1d23',c,4)}})}
// front portrait, features sit in the brim's shadow
function portrait(x,y,s,{rimL=INK,rimR=INK,open=0,blink=0,up=0,brow=0,smile=0,warm=0}={}){S(()=>{g.translate(x,y);g.scale(s,s);g.lineJoin=g.lineCap='round';
 const skin=warm?'#2a1d14':'#14161c';
 // shoulders + tee
 g.beginPath();g.moveTo(-370,1700);g.lineTo(-330,520);g.quadraticCurveTo(-310,300,-90,262);g.quadraticCurveTo(0,320,90,262);g.quadraticCurveTo(310,300,330,520);g.lineTo(370,1700);g.closePath();g.fillStyle='#1c1f27';g.fill();g.lineWidth=6;g.strokeStyle=INK;g.stroke();
 g.beginPath();g.moveTo(-72,150);g.lineTo(-82,268);g.quadraticCurveTo(0,322,82,268);g.lineTo(72,150);g.fillStyle=skin;g.fill();g.stroke();
 // ears, head
 for(const k of[-1,1]){g.beginPath();g.ellipse(k*158,22,20,38,k*.12,0,7);g.fillStyle=skin;g.fill();g.stroke()}
 g.beginPath();g.moveTo(-152,-60);g.bezierCurveTo(-160,90,-120,170,-52,206);g.quadraticCurveTo(0,228,52,206);g.bezierCurveTo(120,170,160,90,152,-60);g.closePath();const q=g.createLinearGradient(0,-60,0,210);q.addColorStop(0,'#020203');q.addColorStop(.4,skin);q.addColorStop(1,warm?'#4a3220':'#262a34');g.fillStyle=q;g.fill();g.lineWidth=6;g.stroke();
 // cheek hollows (kurus)
 for(const k of[-1,1]){g.beginPath();g.moveTo(k*122,62);g.quadraticCurveTo(k*92,104,k*84,146);g.lineWidth=3;g.globalAlpha=.5;g.stroke();g.globalAlpha=1}
 // eyes, brows
 for(const k of[-1,1]){const ex=k*62,ey=8-up*6,o=17*(1-blink);line([[ex-34,-26-brow*8+(k<0?-1:1)*brow*6],[ex+34,-26-brow*8+(k<0?1:-1)*brow*6]],9,INK);
  g.beginPath();g.moveTo(ex-32,ey);g.quadraticCurveTo(ex,ey-o*1.5,ex+32,ey);g.quadraticCurveTo(ex,ey+o*1.1,ex-32,ey);g.closePath();g.fillStyle=INK;g.fill();if(blink<.7){circ(ex,ey-2-up*4,12*(1-blink*.5),'#050506');circ(ex+4,ey-7-up*4,3.5,'#fff')}else line([[ex-30,ey],[ex+30,ey]],6,INK);
  g.beginPath();g.moveTo(ex-26,ey+28);g.quadraticCurveTo(ex,ey+38,ex+26,ey+28);g.lineWidth=3;g.globalAlpha=.45;g.strokeStyle=INK;g.stroke();g.globalAlpha=1}
 g.lineWidth=5;g.beginPath();g.moveTo(-6,30);g.quadraticCurveTo(-20,78,-16,88);g.quadraticCurveTo(0,100,18,88);g.stroke();
 // mouth
 g.beginPath();g.moveTo(-42,138-smile*8);g.quadraticCurveTo(0,136-open*16+smile*14,42,138-smile*8);g.quadraticCurveTo(0,142+open*46+smile*16,-42,138-smile*8);g.closePath();g.fillStyle='#020203';g.fill();g.lineWidth=6;g.stroke();
 // black snapback
 g.beginPath();g.moveTo(-170,-66);g.bezierCurveTo(-184,-250,-90,-296,0,-296);g.bezierCurveTo(90,-296,184,-250,170,-66);g.closePath();const c=g.createLinearGradient(-170,0,170,0);c.addColorStop(0,'#1b1c21');c.addColorStop(.5,'#060607');c.addColorStop(1,'#15161a');g.fillStyle=c;g.fill();g.lineWidth=6;g.stroke();
 g.lineWidth=2.5;g.globalAlpha=.45;for(const k of[-1,1]){g.beginPath();g.moveTo(0,-292);g.quadraticCurveTo(k*104,-240,k*100,-76);g.stroke()}g.globalAlpha=1;circ(0,-298,11,'#060607',INK,5);
 txt('HL',0,-126,104,INK,'Anton','center',4);
 g.beginPath();g.moveTo(-186,-58);g.quadraticCurveTo(0,-116,186,-58);g.quadraticCurveTo(196,-30,176,-26);g.quadraticCurveTo(0,-72,-176,-26);g.quadraticCurveTo(-196,-30,-186,-58);g.closePath();g.fillStyle='#08080a';g.fill();g.lineWidth=6;g.stroke();
 // coloured rim light
 g.globalCompositeOperation='lighter';g.lineWidth=16;g.globalAlpha=.55;g.strokeStyle=rimL;g.beginPath();g.moveTo(-166,-90);g.bezierCurveTo(-176,-240,-90,-288,-10,-290);g.moveTo(-148,-10);g.bezierCurveTo(-150,100,-110,166,-52,200);g.moveTo(-318,480);g.quadraticCurveTo(-298,306,-96,270);g.stroke();
 g.strokeStyle=rimR;g.beginPath();g.moveTo(166,-90);g.bezierCurveTo(176,-240,90,-288,10,-290);g.moveTo(148,-10);g.bezierCurveTo(150,100,110,166,52,200);g.moveTo(318,480);g.quadraticCurveTo(298,306,96,270);g.stroke();
})}
// ---------- atmosphere / post ----------
function dust(t,n,c,vy=-30,amp=1,seed=0){S(()=>{g.globalCompositeOperation='lighter';g.fillStyle=c;for(let i=0;i<n;i++){const z=.3+R(i+seed)*1.4,x=(R(i*3+seed)*W+Math.sin(t*.6+i)*40*z+W)%W,y=(((R(i*7+seed)*H+t*vy*z)%H)+H)%H;g.globalAlpha=(.12+.4*R(i*5))*amp*(.6+.4*Math.sin(t*2+i));g.beginPath();g.arc(x,y,z*3.2,0,7);g.fill()}})}
const small=mk(270,480),sg=small.getContext('2d'),grain=mk(256,256);{const q=grain.getContext('2d'),d=q.createImageData(256,256);for(let i=0;i<65536;i++){d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=R(i)*255;d.data[i*4+3]=255}q.putImageData(d,0,0)}
function bloom(a){sg.globalCompositeOperation='copy';sg.filter='blur(7px)';sg.drawImage(cv,0,0,270,480);sg.filter='none';S(()=>{g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(small,0,0,W,H)})}
function finish(t){S(()=>{const q=g.createRadialGradient(W/2,H*.47,H*.28,W/2,H*.5,H*.68);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=q;g.fillRect(0,0,W,H);g.globalAlpha=.075;g.globalCompositeOperation='overlay';const f=Math.floor(t*24);g.translate(-R(f)*250,-R(f+9)*250);g.scale(2,2);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,900,1300)})}
const tmp=mk(),tg=tmp.getContext('2d');
function glitch(t,a){if(a<=0)return;tg.globalCompositeOperation='copy';tg.drawImage(cv,0,0);const f=Math.floor(t*30);
 S(()=>{g.globalCompositeOperation='lighter';g.globalAlpha=.4*a;g.drawImage(tmp,14*a,0);g.drawImage(tmp,-14*a,0)});
 for(let i=0;i<9;i++){const y=R(f*13+i)*H,h=14+R(f+i*7)*110,dx=(R(f*3+i)-.5)*240*a;g.drawImage(tmp,0,y,W,h,dx,y,W,h);if(R(f+i)>.75){g.fillStyle=`rgba(255,45,45,${.35*a})`;g.fillRect(0,y,W,5)}}}
function captions(t){for(const[i0,[a,b,s,key]]of PHRASES.entries()){const nx=(PHRASES[i0+1]||[99])[0]-.06;if(t<a-.05||t>Math.min(b+.22,nx)||a>39.7)continue;const ws=s.split(' '),len=ws.reduce((n,w)=>n+w.length+1,0);const keys=key.toLowerCase().split(' ');
 g.font='800 58px Inter';const lines=[[]];let w=0;ws.forEach((x,i)=>{const m=g.measureText(x+' ').width+9;if(w+m>800){lines.push([]);w=0}lines.at(-1).push([x,i,w,m]);w+=m});
 let acc=0;const st=ws.map(x=>{const q=a+(b-a)*acc/len;acc+=x.length+1;return q});const out=1-P(t,Math.min(b+.08,nx-.1),Math.min(b+.22,nx));
 lines.forEach((l,li)=>{const lw=l.at(-1)[2]+l.at(-1)[3]-25;l.forEach(([x,i,ox,m])=>{const p=P(t,st[i]-.06,st[i]+.12);if(!p)return;const k=keys.includes(x.toLowerCase().replace(/[^a-z]/g,''));const cur=t>=st[i]&&(i==ws.length-1||t<st[i+1]);
  S(()=>{g.globalAlpha=out*clamp(p*2);const cx=490-lw/2+ox+m/2-12,cy=1462+li*76+(1-eo(p))*26;g.translate(cx,cy);const z=lerp(1.18,cur?1.05:1,eo(p));g.scale(z,z);g.font='800 58px Inter';g.textAlign='center';g.lineJoin='round';g.lineWidth=14;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(x,0,0);g.fillStyle=k?(a<18||x.startsWith('hutang')?RED:GOLD):INK;g.fillText(x,0,0)})})})}}
