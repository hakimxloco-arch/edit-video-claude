// Script text with word start times (seconds). "|" ends a caption card; the number after "||" is when the card clears.
const CAP_SRC=`Kau@1.7 tahu@1.86 tak@2.12 apa@2.38 jadi@2.72| kalau@3.04 kau@3.24 kurus?@3.38| HAHAHA!@4.0||5.2
First@5.42 sekali,@5.72| aura@6.46 kau@6.7 terus@6.98 datang!@7.42||8.1 Jalan@8.22 dekat@8.52 mana-mana@8.74 pun@9.16| rasa@9.44 macam@9.68 main@10.04 character.@10.22||11.3
Kulit@11.6 makin@12.2 glowing,@12.48| muka@13.32 nampak@13.58 fresh.@13.88||14.7 Orang@14.78 tengok@15.04 pun@15.44 macam,@15.58| "Eh,@16.1 kau@16.4 pakai@16.68 skincare@16.82 apa?"@17.3||17.85
Nak@18 pakai@18.14 baju@18.38 pun@18.94 senang!@19.1| Apa-apa@19.74 jenis@20.3 baju@20.52| boleh@20.84 masuk.@20.98||21.7
Tak@21.86 payah@22.02 dah@22.46| berdiri@22.6 depan@22.9 almari@23.14| setengah@23.5 jam@23.88| sebab@24.18 semua@24.52 baju@24.94| rasa@25.38 ketat!@25.54||26.5
Nak@26.62 buka@27.06 baju@27.3 pun@27.88| dah@28.02 tak@28.2 rasa@28.32 malu.@28.52||29.1 Dekat@29.14 pantai@29.36 ke,@29.84| dekat@30.36 swimming@30.54 pool@30.76 ke,@31.04| dah@31.28 tak@31.74 sibuk@31.9| nak@32.34 sorok@32.46 perut!@32.7||33.6
Lagi@33.86 satu,@34.18| pernafasan@34.98 pun@35.54| boleh@35.76 jadi@35.98 lebih@36.18 baik.@36.36||36.9 Bergerak@37 lebih@37.38 selesa,@37.58| naik@38.46 tangga@38.66 pun@39.08| tak@39.28 mudah@39.44| tercungap-cungap.@39.78||40.7
Tapi@41.04 sebenarnya,@41.4| kurus@42.58 bukan@42.88 semata-mata@43.2| tentang@43.76 penampilan.@44.08||45.1 Ia@45.3 tentang@45.54 kesihatan,@45.8| keyakinan@46.98 diri@47.38| dan@47.82 kualiti@48.22 hidup@48.68| yang@49.02 lebih@49.16 baik.@49.48||50.1
Jadi@50.28 jangan@50.5 kejar@50.84 badan@51.15| semata-mata@51.5| nak@52.24 orang@52.38 puji.@52.52||53.2 Kejar@53.36 versi@53.84 diri@54.12 kau@54.3| yang@54.56 lebih@54.7 sihat@55.06| dan@55.44 lebih@55.68 baik!@56||56.42`;
const CARDS=[];{let cur=[];for(const m of CAP_SRC.matchAll(/([^\s@|]+)@([\d.]+)|\|\|([\d.]+)|(\|)/g)){if(m[1])cur.push([m[1].toUpperCase(),+m[2]]);else{CARDS.push({w:cur,a:cur[0][1],b:m[3]?+m[3]:null});cur=[]}}CARDS.forEach((k,i)=>{if(k.b==null)k.b=CARDS[i+1].a})}
function caption(c,t){const k=CARDS.find(k=>t>=k.a&&t<k.b);if(!k)return;const Y=t>=52.1&&t<53.25?1262:1522,MAX=900;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
  let z=98;c.font=z+'px Anton';const G=30,wid=()=>k.w.reduce((s,w)=>s+c.measureText(w[0]).width,0)+G*(k.w.length-1);let w=wid();if(w>MAX){z*=MAX/w;c.font=z+'px Anton';w=wid()}
  const p=back(seg(t,k.a,k.a+.13));c.translate(540,Y);c.scale(lerp(.8,1,p),lerp(.8,1,p));let x=-w/2;const on=k.w.findLastIndex(q=>t>=q[1]);
  // spoken word: royal blue on a white plate; the rest: white with a dark outline
  const x0=x;for(const pass of[0,1,2]){x=x0;k.w.forEach(([s],i)=>{const m=c.measureText(s).width,X=x+m/2,A=i===on;x+=m+G;if(pass===0&&!A){c.lineWidth=24;c.strokeStyle='#111';c.strokeText(s,X,0)}
    if(pass===1&&A)rr(X-m/2-14,-z*.66,m+28,z*1.3,16,'#fff',INK,7);if(pass===2){c.fillStyle=A?FX('#e5322d','#777'):'#fff';c.fillText(s,X,0)}})}c.restore()}
