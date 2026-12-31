// Royal blue + white look: every colour is remapped by lightness onto one royal blue ramp; pure white stays white.
const RAMP=[[0,[6,10,34]],[.066,[9,14,44]],[.1,[16,28,96]],[.3,[22,44,150]],[.5,[25,56,186]],[.65,[30,66,204]],[.75,[40,82,220]],[.8,[48,92,228]],[.85,[62,107,236]],[.935,[104,143,248]],[.945,[222,231,255]],[1,[255,255,255]]];
const memo={};
function blue(s){if(typeof s!=='string')return s;if(memo[s])return memo[s];let r,g,b,a=1,m;
  if(s[0]==='#'){const h=s.length===4?[...s.slice(1)].map(x=>x+x).join(''):s.slice(1);[r,g,b]=[0,2,4].map(i=>parseInt(h.substr(i,2),16))}else if(m=s.match(/^rgba?\(([^)]+)\)/)){[r,g,b,a=1]=m[1].split(',').map(Number)}else return s;
  if(s.startsWith('rgba')&&r===255&&g===255&&a<.8)return `rgba(${a<.6?'150,178,255':'205,218,255'},${a})`;
  if(s.startsWith('rgba')&&r===0)return s.replace('0,0,0','8,20,96');
  const L=(r+g+b)/765;let o=RAMP.at(-1)[1];for(let i=1;i<RAMP.length;i++)if(L<=RAMP[i][0]){const[p,x]=RAMP[i-1],[q,y]=RAMP[i],k=(L-p)/(q-p);o=x.map((v,j)=>Math.round(v+(y[j]-v)*k));break}
  const out=`rgba(${o},${a})`;if(Object.keys(memo).length<4000)memo[s]=out;return out}
for(const k of['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,k);Object.defineProperty(CanvasRenderingContext2D.prototype,k,{get:d.get,set(v){d.set.call(this,blue(v))},configurable:true})}
{const f=CanvasGradient.prototype.addColorStop;CanvasGradient.prototype.addColorStop=function(p,s){f.call(this,p,blue(s))}}

const L1='#b4d4ee',L2='#9cc4e6',L3='#86b3dc',EDGE='#7aa9d4';
function cloud(x,y,s=1){grp(()=>{for(const[a,b,r]of[[0,0,60],[66,-26,76],[138,0,56],[68,14,60]])ell(a,b,r,r*.78,'#fff')},x,y,s)}
function clouds(t,y=300,n=4){for(let i=0;i<n;i++)cloud(((i*430+t*26+rnd(i)*90)%1900)-350,y+rnd(i+3)*190,.8+.5*rnd(i+7))}
function skyline(y=GY){for(let r=0;r<2;r++)for(let i=0;i<11;i++){const w=130+60*rnd(i+r*9),h=(r?190:380)+230*rnd(i*3+r*5),x=-420+i*175+r*70;c.fillStyle=r?L2:L1;c.fillRect(x,y-h,w,h);c.fillStyle=r?'#cfe6f8':'#cde4f6';for(let a=0;a<3;a++)for(let b=0;b<h/70-1;b++)if(rnd(a+b*7+i*13)>.3)c.fillRect(x+18+a*w*.29,y-h+24+b*66,w*.17,34)}}
function hills(y=GY){c.fillStyle=L1;c.beginPath();c.moveTo(-600,y);for(let x=-600;x<=1700;x+=25)c.lineTo(x,y-330-110*sin(x*.004+1)-40*sin(x*.011));c.lineTo(1700,y);c.fill();c.fillStyle=L2;c.beginPath();c.moveTo(-600,y);for(let x=-600;x<=1700;x+=25)c.lineTo(x,y-150-70*sin(x*.006+3));c.lineTo(1700,y);c.fill();
  for(const[x,s]of[[60,1],[1010,1.15],[215,.7]]){rr(x-10*s,y-170*s,20*s,170*s,4,EDGE);ell(x,y-250*s,85*s,110*s,L3);ell(x-20*s,y-280*s,30*s,38*s,'#a5cbe9')}}
function windowPane(x,y,w,h,t){c.save();c.beginPath();c.roundRect(x,y,w,h,10);c.clip();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#8fc3ee');g.addColorStop(1,'#d7ecfb');c.fillStyle=g;c.fillRect(x,y,w,h);cloud(x+((t*14)%(w+240))-180,y+h*.4,.55);cloud(x+((t*9+w*.7)%(w+240))-180,y+h*.72,.42);c.restore();rr(x,y,w,h,10,null,EDGE,13);line([[x+w/2,y],[x+w/2,y+h]],9,EDGE);line([[x,y+h/2],[x+w,y+h/2]],9,EDGE);rr(x-22,y+h,w+44,22,6,L2,EDGE,6)}
function plant(x,y=GY,s=1){grp(()=>{for(const a of[-.75,-.35,0,.35,.75])grp(()=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-34,-110,0,-210);c.quadraticCurveTo(34,-110,0,0);c.fillStyle=L3;c.fill();line([[0,-10],[0,-180]],4,EDGE)},0,-84,1,a);poly([[-54,-96],[54,-96],[40,0],[-40,0]],'#fff',EDGE,7);line([[-50,-66],[50,-66]],7,EDGE)},x,y,s)}
function room(t,o={}){c.fillStyle='rgba(255,255,255,.28)';for(let i=0;i<14;i++)c.fillRect(-500+i*150,-400,62,GY+400);if(o.win)windowPane(...o.win,t);if(o.pic)for(const[x,y,w,h]of o.pic){rr(x,y,w,h,6,'#fff',EDGE,10);poly([[x+18,y+h-18],[x+w*.42,y+h*.4],[x+w*.6,y+h*.65],[x+w*.74,y+h*.5],[x+w-18,y+h-18]],L2);ell(x+w*.72,y+h*.28,14,14,L2)}
  if(o.lamp){line([[o.lamp,-400],[o.lamp,215]],7,EDGE);poly([[o.lamp-40,215],[o.lamp+40,215],[o.lamp+92,300],[o.lamp-92,300]],'#fff',EDGE,8);poly([[o.lamp-86,304],[o.lamp+86,304],[o.lamp+300,GY],[o.lamp-300,GY]],'rgba(255,255,255,.2)')}
  floorL();c.fillStyle='#fff';c.fillRect(-900,GY-34,3000,30);line([[-900,GY-36],[2100,GY-36]],5,EDGE);floorL();if(o.rug)ell(o.rug,GY+80,330,54,L2,EDGE,6);if(o.plant)plant(o.plant,GY+6,o.ps||1)}
function gymWall(t,o={}){c.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<9;i++)c.fillRect(-600+i*260,-400,120,GY+400);c.fillStyle=L1;c.fillRect(-900,GY-330,3000,330);line([[-900,GY-330],[2100,GY-330]],8,EDGE);
  for(const x of[250,830]){line([[x,-400],[x,150]],6,EDGE);rr(x-130,150,260,34,10,'#fff',EDGE,7)}
  if(o.win!==false)windowPane(o.wx??70,330,300,270,t);if(o.bag){const a=.05*sin(t*2);grp(()=>{line([[0,0],[0,500]],7,EDGE);rr(-62,500,124,360,34,L3,EDGE,8);line([[-62,580],[62,580]],7,EDGE);line([[-62,770],[62,770]],7,EDGE)},o.bag,-60,1,a)}
  if(o.name)text('GYM',o.name,470,150,'#fff',{st:EDGE,lw:18});floorL();for(let i=0;i<9;i++)line([[-700+i*330,GY+4],[-900+i*370,GY+600]],4,'#9cc4e6')}
