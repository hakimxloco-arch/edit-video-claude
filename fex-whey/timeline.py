"""Build timeline JSON + trimmed voice track for both cuts (penuh / 45s)."""
import json,subprocess,os
R=os.path.dirname(os.path.abspath(__file__));os.makedirs(R+'/build',exist_ok=True)
# '/' = subtitle break, '|' = line break, '*' = keyword
S={
'L1':"Korang nak badan|*lebih *fit, / tapi bab jaga|*pemakanan / selalu buat|*tak *tahu?",
'L2':"Pergi gym *semangat / macam nak jadi|*Mr. *Olympia... / tapi bab *protein, / terus buat-buat|*LUPA!",
'L3':"Sebenarnya, / nak bina *rutin *fitness|yang lebih baik / bukan sekadar|kena *bersenam. / *Pemakanan pun|kena *jaga!",
'L4':"*Protein merupakan|*nutrien *penting / untuk membantu|*pembinaan / dan *pemulihan|*otot, / terutamanya bila|korang *aktif *bersenam.",
'L5':"Sebab tu aku nak|kenalkan korang / dengan *FEX *Nutrition|*Whey *Protein!",
'L6':"Paling menarik, / pilihan *flavour dia pun|nampak menarik. / Especially *Chocolate|dengan *Coffee!",
'L7':"Kalau korang peminat|*chocolate atau *coffee, / memang boleh masuk|dalam *senarai / untuk korang *cuba!",
'L8':"Whey protein ni|boleh jadi / *pilihan *tambahan / untuk melengkapkan|pengambilan / *protein *harian|korang.",
'L9':"Tapi *ingat, / jangan harapkan whey|*semata-mata. / Kena *KONSISTEN|bersenam, / jaga *pemakanan / dan cukupkan *rehat.",
'L10':"Kalau korang nak cuba / *FEX *Nutrition|*Whey *Protein, / aku dah letakkan|dekat *troli *kuning!",
'L11':"Check flavour *Chocolate|dengan *Coffee, / tengok *detail *produk|dan *harga.",
'L12':"Mana tahu, / korang jumpa flavour|*kegemaran baru / untuk teman|*workout korang!",
'L13':"*Jom mula jaga|*rutin *fitness / *hari *ini!"}
W=json.load(open(R+'/assets/words.json'));i=0;LN={}
for k,s in S.items():
    ch=[];
    for chunk in s.split(' / '):
        ls=[]
        for l in chunk.split('|'):
            row=[]
            for x in l.split():
                n=2 if '-' in x else 1
                row.append(dict(t=x.replace('*',''),h='*' in x,s=W[i][1],e=W[i+n-1][2],n=n));i+=n
            ls.append(row)
        ch.append(ls)
    LN[k]=ch
assert i==len(W),(i,len(W))
ix=0;WT={}
for k,ch in LN.items():
    n=sum(x['n'] for c in ch for l in c for x in l);WT[k]=[w[1] for w in W[ix:ix+n]];ix+=n
# (lines, source in, source out); tempo is only used to fit 45s and does not shift pitch
CUTS={'penuh':dict(tempo=1.0,segs=[(list(S),0,63.6)],tail=.9),
 '45s':dict(tempo=1.04,segs=[(['L1','L2'],0,11.08),(['L4','L5','L6'],17.52,33.42),(['L8','L9','L10'],37.95,53.98),(['L13'],61.24,63.6)],tail=.62)}
for name,c in CUTS.items():
    T=c['tempo'];off=.12;lines=[];subs=[];f=[]
    for j,(ids,a,b) in enumerate(c['segs']):
        m=lambda x:off+(x-a)/T
        f.append(f"[0:a]atrim={a}:{b},asetpts=N/SR/TB,afade=t=in:d=0.02,afade=t=out:st={b-a-.03}:d=0.03[s{j}]")
        for k in ids:
            ws=m(WT[k][0]);lines.append(dict(id=k,ws=ws,w=[m(x)-ws for x in WT[k]],le=m(LN[k][-1][-1][-1]['e'])))
            for ch in LN[k]: subs.append(dict(s=m(ch[0][0]['s'])-.06,e=m(ch[-1][-1]['e']),lines=[[dict(t=x['t'],h=x['h'],s=m(x['s']),e=m(x['e'])) for x in l] for l in ch]))
        off=m(b)
    dur=round((lines[-1]['le']+c['tail'])*30)/30
    for a,b in zip(subs,subs[1:]): a['e']=min(b['s'],a['e']+.3)
    subs[-1]['e']=dur
    for n,l in enumerate(lines):
        l['start']=0 if n==0 else lines[n-1]['end']
        l['end']=dur if n==len(lines)-1 else max(l['le']+.02,lines[n+1]['ws']-.14)
    json.dump(dict(dur=dur,scenes=lines,subs=subs),open(f'{R}/build/{name}.json','w'))
    fc=';'.join(f)+';'+''.join(f'[s{j}]' for j in range(len(f)))+f"concat=n={len(f)}:v=0:a=1,atempo={T},adelay=120:all=1,apad,atrim=0:{dur}[o]"
    subprocess.run(['ffmpeg','-v','error','-y','-i',R+'/assets/vo_naqib.mp3','-filter_complex',fc,'-map','[o]','-ar','48000','-ac','1',f'{R}/build/{name}_vo.wav'],check=True)
    print(name,dur,[(l['id'],round(l['start'],2)) for l in lines])
