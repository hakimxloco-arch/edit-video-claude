// Teks & masa. Tukar start/end (saat) ikut suara sebenar; semua grafik ikut sekali.
// Setiap ayat: [id, teks]. *perkataan* = highlight biru.
window.SECTIONS = [
 {start:0,end:5,lines:[['h1','Kalau kau nak mula workout,'],['h2','sebenarnya mana lebih *berbaloi?*'],['h3','Buat *home gym*'],['h4','atau bayar *gym membership* setiap bulan?']]},
 {start:5,end:18,lines:[['g0','Gym membership memang ada *kelebihan.*'],['g1','Equipment lebih *lengkap,*'],['g2','banyak *pilihan mesin*'],['g3','dan *suasana* gym boleh bagi'],['g4','*motivasi* untuk training.']]},
 {start:18,end:32,lines:[['m0','Tapi *home gym* pula,'],['m1','kau tak perlu *keluar rumah,*'],['m2','tak perlu *tunggu* equipment kosong'],['m3','dan boleh workout *bila-bila masa.*'],['m4','*Modal awal* mungkin tinggi,'],['m5','tapi equipment boleh digunakan'],['m6','untuk *jangka masa panjang.*']]},
 {start:32,end:43,lines:[['c1','Kalau kau jenis suka *suasana gym,*'],['c2','perlukan *banyak equipment*'],['c3','dan konsisten keluar training,'],['c4','*membership* mungkin lebih sesuai.'],['c5','Tapi kalau kau nak *jimat masa,*'],['c6','*fleksibiliti*'],['c7','dan workout ikut kemampuan sendiri,'],['c8','*home gym* memang menarik.']]},
 {start:43,end:55,lines:[['e1','Personally, aku rasa yang paling penting'],['e2','bukan kau workout *dekat mana.*'],['e3','Tapi sama ada kau boleh *konsisten*'],['e4','atau tidak.'],['e5','Equipment mahal tak menjamin badan jadi.'],['e6','*Konsistensi* yang menentukan hasil.']]},
 {start:55,end:60,lines:[['s1','Kalau nak mula dari rumah,'],['s2','*dumbbell set* pun dah cukup bagus'],['s3','untuk bina basic workout routine.']]}];
window.CUE={};window.CAPS=[];
for(const s of SECTIONS){const w=s.lines.map(l=>l[1].length+6),sum=w.reduce((a,b)=>a+b);let t=s.start;
 s.lines.forEach((l,i)=>{const d=(s.end-s.start)*w[i]/sum;CUE[l[0]]=t;CAPS.push({id:l[0],a:t,b:t+d,text:l[1]});t+=d;});}
window.DURATION=60;
