// timeline + transitions + subtitles
let TL;const TR=.34,KINDS=['slab','circle','whip','zoom','slab','circle','slab','whip','zoom','slab','circle','whip'];
const offA=new OffscreenCanvas(W,H),offB=new OffscreenCanvas(W,H);
function sceneAt(c,i,t){const s=TL.scenes[i],T=t-s.ws;c.save();c.beginPath();c.rect(0,0,W,H);c.clip();SC[s.id](c,Math.max(T,-.3),s.end-s.ws,k=>s.w[Math.min(k,s.w.length-1)]);c.restore()}
function subs(c,t){for(const u of TL.subs){if(t<u.s||t>=u.e)continue;const p=P(t,u.s,u.s+.2),out=P(t,u.e-.07,u.e);
 const size=()=>Math.max(...u.lines.map(l=>c.measureText(l.map(x=>x.t).join(' ')).width));let sz=86;c.font=`700 ${sz}px AptosD`;const mw=size();if(mw>900){sz=sz*900/mw;c.font=`700 ${sz}px AptosD`}
 c.save();c.translate(540,1152+(1-eo(p))*46);const s=.8+.2*back(p);c.scale(s,s);c.globalAlpha=Math.min(1,p*2)*(1-out);c.textAlign='left';c.textBaseline='middle';c.lineJoin='round';
 const lh=sz*1.12,y0=-(u.lines.length-1)*lh/2,sp=c.measureText(' ').width+sz*.1;
 for(let pass=0;pass<2;pass++)u.lines.forEach((l,i)=>{let x=-(l.reduce((a,q)=>a+c.measureText(q.t).width,0)+sp*(l.length-1))/2;for(const q of l){const ww=c.measureText(q.t).width;const on=t>=q.s&&t<q.e+.05,k=on?1+.07*Math.sin(P(t,q.s,q.s+.22)*Math.PI):1;c.save();c.translate(x+ww/2,y0+i*lh);c.scale(k,k);
  if(!pass){c.shadowColor='rgba(6,20,70,.55)';c.shadowBlur=16;c.shadowOffsetY=8;c.strokeStyle='#0b3fb8';c.lineWidth=sz*.3;c.strokeText(q.t,-ww/2,0);}
  else{c.fillStyle=q.h?'#ffe100':'#fff';c.strokeStyle=c.fillStyle;c.lineWidth=sz*.028;c.strokeText(q.t,-ww/2,0);c.fillText(q.t,-ww/2,0)}c.restore();x+=ww+sp}});
 c.restore()}}
function draw(c,t){const S=TL.scenes;let i=S.findIndex(s=>t<s.end);if(i<0)i=S.length-1;
 let b=-1;if(i<S.length-1&&t>S[i].end-TR/2)b=i;else if(i>0&&t<S[i].start+TR/2)b=i-1;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 if(b<0)sceneAt(c,i,t);else{const k=P(t,S[b].end-TR/2,S[b].end+TR/2),K=KINDS[b%KINDS.length],e=ss(k);
  const A=offA.getContext('2d'),B=offB.getContext('2d');
  if(K==='slab'){sceneAt(c,k<.5?b:b+1,t);['#ffd60a','#2f80ff','#ff8c1a','#9b5cff'].forEach((col,j)=>{const q=P(k,j*.07,.79+j*.07);const a=L(-1.35,1.35,ss(q))*W*1.5;poly(c,[[a-100,-10],[a+W*1.5-100-j*90,-10],[a+W*1.5-400-j*90,H+10],[a-400,H+10]],col)})}
  else{sceneAt(A,b,t);sceneAt(B,b+1,t);
   if(K==='circle'){c.drawImage(offA,0,0);const R=eo(k)*1250;circ(c,540,800,R+46,'#ffd60a');circ(c,540,800,R+18,'#fff');c.save();c.beginPath();c.arc(540,800,R,0,TAU);c.clip();c.drawImage(offB,0,0);c.restore()}
   else if(K==='whip'){const x=-e*W;for(let j=0;j<5;j++){c.globalAlpha=1/(j+1);const o=(j-2)*34*sin(k*Math.PI);c.drawImage(offA,x+o,0);c.drawImage(offB,x+W+o,0)}c.globalAlpha=1}
   else{const z=1+ei(k)*2.2;cam(c,z,540,800,k*.15,()=>c.drawImage(offA,0,0));c.globalAlpha=ss(P(k,.3,.8));const y=L(.7,1,eo(k));cam(c,Math.max(1,y+.3*(1-k)),540,960,0,()=>c.drawImage(offB,0,0));c.globalAlpha=1;c.fillStyle=`rgba(255,255,255,${.55*sin(k*Math.PI)})`;c.fillRect(0,0,W,H)}}}
 // soft vignette
 const g=c.createRadialGradient(540,900,700,540,900,1350);g.addColorStop(0,'#0000');g.addColorStop(1,'rgba(5,10,40,.28)');c.fillStyle=g;c.fillRect(0,0,W,H);
 subs(c,t)}
