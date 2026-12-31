// Every colour is remapped by lightness onto the active palette's ramp; pure white stays white.
// Choose with the page hash / PAL env: royal (default), oren, hijau, merah, ungu, teal, kuning, or mood (changes with the story).
const STOPS=[0,.066,.1,.3,.5,.65,.75,.8,.85,.935,.945,1],hex=h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16));
const mk=(str,deep='0f1736')=>{const m=str.split(' ');const all=['060a1c','0a0f22',deep,...m,'ffffff'].map(hex);return STOPS.map((p,i)=>[p,all[i]])};
const PALS={royal:mk('162c96 1938ba 1e42cc 2852dc 305ce4 3e6bec 688ff8 dee7ff','101c60'),
 oren:mk('9c3206 d24c08 e65c10 f26c1a f87c28 ff9040 ffb97c fff0e0'),
 kuning:mk('a86400 dd9200 eca40a f6b41a fbc02c ffcc46 ffe08a fff6dc'),
 merah:mk('7a1020 ac182c c42036 d62c42 e03a50 ec5266 f796a2 ffe6e9'),
 ungu:mk('3c1c84 5a2cb8 6a38cc 7a48dc 8856e6 9a6cf0 c0a2fa efe6ff'),
 teal:mk('064e62 087a94 0b8eaa 12a2be 20b0ca 3cc2da 88dcec fff1cf'),
 hijau:mk('0a5236 0e7c50 12905e 1aa46c 28b47a 42c68e 8ce2b8 e4f9ee')};
const MOOD=[[5.3,'royal'],[11.5,'oren'],[17.9,'ungu'],[21.75,'kuning'],[26.55,'merah'],[33.7,'teal'],[40.75,'hijau'],[46.9,'royal'],[53.25,'oren'],[99,'royal']];
const PICK=(location.hash.match(/pal=(\w+)/)||[])[1]||'royal';let PAL=PALS[PICK]?PICK:'royal';
const FULL=PICK==='full',FX=(full,mono)=>FULL?full:mono; // full = natural colours per object
let ENV='city';const SHIRT={'#c4c4c4':'#2478ee','#8b8b8b':'#ffd23f'};
const ENVS={city:['#3fb0ee','#d3f1ff','#8d95a3'],sunset:['#ff8a4c','#ffe2a0','#6d6478'],room:['#ffc658','#ffe5a6','#b06a35'],gym:['#e7ebf0','#f7f4ec','#33363f'],bath:['#7fdcd6','#d6f7f3','#4fb9b3'],shop:['#ff8f9f','#ffd3cf','#8a5330'],bedroom:['#5fc3ae','#b4e8da','#a8622e'],beach:['#35b1f0','#d9f5ff','#ffdf95'],pool:['#c9f1f7','#e9fbfd','#1a9fdb'],park:['#4fbdf2','#e0f6ff','#63bd4a'],road:['#4fbdf2','#e0f6ff','#4b4f59'],stairs:['#4fbdf2','#ffe9c4','#c08a58'],dark:['#1a1446','#6a2f8f','#241a4d']};
const ENVT=[[1.6,'city'],[5.3,'room'],[8.1,'sunset'],[11.5,'gym'],[14.7,'bath'],[17.9,'city'],[21.75,'shop'],[26.55,'bedroom'],[30.25,'beach'],[31.75,'pool'],[33.7,'beach'],[36.9,'park'],[38.4,'road'],[40.75,'stairs'],[53.25,'gym'],[99,'dark']];
const memo={},setPalette=t=>{if(FULL)ENV=ENVT.find(m=>t<m[0])[1];if(PICK==='mood')PAL=MOOD.find(m=>t<m[0])[1]};
const FIXED={'#c4c4c4':'#ffd23f','#8b8b8b':'#f08a1d'}; // his striped T-shirt keeps one colour in the mood version
function blue(s){if(FULL)return SHIRT[s]||s;if(typeof s!=='string')return s;if(PICK==='mood'&&FIXED[s])return FIXED[s];const M=memo[PAL]||(memo[PAL]={});if(M[s])return M[s];const R=PALS[PAL];let r,g,b,a=1,m;
  if(s[0]==='#'){[r,g,b]=hex(s.length===4?[...s.slice(1)].map(x=>x+x).join(''):s.slice(1))}else if(m=s.match(/^rgba?\(([^)]+)\)/)){[r,g,b,a=1]=m[1].split(',').map(Number)}else return s;
  if(s.startsWith('rgba')&&r===255&&g===255&&a<.8)return `rgba(${R[9][1].map(v=>Math.round(v+(255-v)*(a<.6?.3:.65)))},${a})`;
  if(s.startsWith('rgba')&&r===0)return `rgba(${R[3][1].map(v=>v>>1)},${a})`;
  const L=(r+g+b)/765;let o=R.at(-1)[1];for(let i=1;i<R.length;i++)if(L<=R[i][0]){const[p,x]=R[i-1],[q,y]=R[i],k=(L-p)/(q-p);o=x.map((v,j)=>Math.round(v+(y[j]-v)*k));break}
  const out=`rgba(${o},${a})`;if(Object.keys(M).length<4000)M[s]=out;return out}
for(const k of['fillStyle','strokeStyle']){const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,k);Object.defineProperty(CanvasRenderingContext2D.prototype,k,{get:d.get,set(v){d.set.call(this,blue(v))},configurable:true})}
{const f=CanvasGradient.prototype.addColorStop;CanvasGradient.prototype.addColorStop=function(p,s){f.call(this,p,blue(s))}}

const L1='#b4d4ee',L2='#9cc4e6',L3='#86b3dc',EDGE='#7aa9d4';
function cloud(x,y,s=1){grp(()=>{for(const[a,b,r]of[[0,0,60],[66,-26,76],[138,0,56],[68,14,60]])ell(a,b,r,r*.78,'#fff')},x,y,s)}
function clouds(t,y=300,n=4){for(let i=0;i<n;i++)cloud(((i*430+t*26+rnd(i)*90)%1900)-350,y+rnd(i+3)*190,.8+.5*rnd(i+7))}
function skyline(y=GY){for(let r=0;r<2;r++)for(let i=0;i<11;i++){const w=130+60*rnd(i+r*9),h=(r?190:380)+230*rnd(i*3+r*5),x=-420+i*175+r*70;c.fillStyle=FX(r?['#e8604c','#f4a63a','#3f8fd2','#58b368','#9b6bc9'][i%5]:['#f7b7a3','#a9c9ee','#f5d58f','#b9dfb8'][i%4],r?L2:L1);c.fillRect(x,y-h,w,h);c.fillStyle=FX(r?'#fff3b0':'#ffffffaa',r?'#cfe6f8':'#cde4f6');for(let a=0;a<3;a++)for(let b=0;b<h/70-1;b++)if(rnd(a+b*7+i*13)>.3)c.fillRect(x+18+a*w*.29,y-h+24+b*66,w*.17,34)}}
function hills(y=GY){c.fillStyle=FX('#a5d98a',L1);c.beginPath();c.moveTo(-600,y);for(let x=-600;x<=1700;x+=25)c.lineTo(x,y-330-110*sin(x*.004+1)-40*sin(x*.011));c.lineTo(1700,y);c.fill();c.fillStyle=FX('#7cc864',L2);c.beginPath();c.moveTo(-600,y);for(let x=-600;x<=1700;x+=25)c.lineTo(x,y-150-70*sin(x*.006+3));c.lineTo(1700,y);c.fill();
  for(const[x,s]of[[60,1],[1010,1.15],[215,.7]]){rr(x-10*s,y-170*s,20*s,170*s,4,FX('#8a5a34',EDGE));ell(x,y-250*s,85*s,110*s,FX('#2f9e4f',L3));ell(x-20*s,y-280*s,30*s,38*s,FX('#5cc26f','#a5cbe9'))}}
function windowPane(x,y,w,h,t){c.save();c.beginPath();c.roundRect(x,y,w,h,10);c.clip();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#8fc3ee');g.addColorStop(1,'#d7ecfb');c.fillStyle=g;c.fillRect(x,y,w,h);cloud(x+((t*14)%(w+240))-180,y+h*.4,.55);cloud(x+((t*9+w*.7)%(w+240))-180,y+h*.72,.42);c.restore();rr(x,y,w,h,10,null,FX('#8a4b22',EDGE),13);line([[x+w/2,y],[x+w/2,y+h]],9,FX('#ffffff',EDGE));line([[x,y+h/2],[x+w,y+h/2]],9,FX('#ffffff',EDGE));rr(x-22,y+h,w+44,22,6,FX('#f2f2f2',L2),FX('#ffffff',EDGE),6)}
function plant(x,y=GY,s=1){grp(()=>{for(const a of[-.75,-.35,0,.35,.75])grp(()=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-34,-110,0,-210);c.quadraticCurveTo(34,-110,0,0);c.fillStyle=FX('#37a857',L3);c.fill();line([[0,-10],[0,-180]],4,FX('#1f7a3b',EDGE))},0,-84,1,a);poly([[-54,-96],[54,-96],[40,0],[-40,0]],FX('#e2603a','#fff'),FX('#8f3517',EDGE),7);line([[-50,-66],[50,-66]],7,FX('#8f3517',EDGE))},x,y,s)}
function room(t,o={}){c.fillStyle='rgba(255,255,255,.28)';for(let i=0;i<14;i++)c.fillRect(-500+i*150,-400,62,GY+400);if(o.win)windowPane(...o.win,t);if(o.pic)for(const[x,y,w,h]of o.pic){rr(x,y,w,h,6,'#fff',FX('#d8342c',EDGE),10);poly([[x+18,y+h-18],[x+w*.42,y+h*.4],[x+w*.6,y+h*.65],[x+w*.74,y+h*.5],[x+w-18,y+h-18]],FX('#4aa564',L2));ell(x+w*.72,y+h*.28,14,14,FX('#ffb52e',L2))}
  if(o.lamp){line([[o.lamp,-400],[o.lamp,215]],7,FX('#333',EDGE));poly([[o.lamp-40,215],[o.lamp+40,215],[o.lamp+92,300],[o.lamp-92,300]],FX('#ffd23f','#fff'),FX('#333',EDGE),8);poly([[o.lamp-86,304],[o.lamp+86,304],[o.lamp+300,GY],[o.lamp-300,GY]],'rgba(255,255,255,.2)')}
  floorL();c.fillStyle='#fff';c.fillRect(-900,GY-34,3000,30);line([[-900,GY-36],[2100,GY-36]],5,FX('#c9a27a',EDGE));floorL();if(o.rug)ell(o.rug,GY+80,330,54,FX('#d8342c',L2),FX('#ffd23f',EDGE),9);if(o.plant)plant(o.plant,GY+6,o.ps||1)}
function gymWall(t,o={}){c.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<9;i++)c.fillRect(-600+i*260,-400,120,GY+400);c.fillStyle=FX('#d8342c',L1);c.fillRect(-900,GY-330,3000,330);line([[-900,GY-330],[2100,GY-330]],8,FX('#ffd23f',EDGE));
  for(const x of[250,830]){line([[x,-400],[x,150]],6,FX('#444',EDGE));rr(x-130,150,260,34,10,FX('#fff6c2','#fff'),FX('#444',EDGE),7)}
  if(o.win!==false)windowPane(o.wx??70,330,300,270,t);if(o.bag){const a=.05*sin(t*2);grp(()=>{line([[0,0],[0,500]],7,FX('#444',EDGE));rr(-62,500,124,360,34,FX('#24262d',L3),FX('#111',EDGE),8);line([[-62,580],[62,580]],7,FX('#ffd23f',EDGE));line([[-62,770],[62,770]],7,FX('#ffd23f',EDGE))},o.bag,-60,1,a)}
  if(o.name)text('GYM',o.name,470,150,FX('#ffd23f','#fff'),{st:FX('#111',EDGE),lw:18});floorL();for(let i=0;i<9;i++)line([[-700+i*330,GY+4],[-900+i*370,GY+600]],4,FX('#4a4e5a','#9cc4e6'))}
