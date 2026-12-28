"""Pecahkan gambar rujukan kepada lapisan (orang, tangan, kucing, meja, latar).  layers.py <gambar> <folder keluar>"""
import cv2, sys, numpy as np
src=cv2.imread(sys.argv[1]); O=sys.argv[2]; H,W=src.shape[:2]; f=src.astype(np.float32)
P=dict(person=[(-9,505),(60,498),(110,495),(180,482),(290,480),(302,476),(300,394),(285,390),(268,330),(266,285),(278,255),(294,250),(300,200),(320,130),(350,80),(400,40),(470,20),(540,12),(590,15),(650,50),(700,110),(722,170),(722,230),(705,290),(688,325),(690,350),(680,390),(660,430),(650,455),(610,520),(565,558),(610,580),(680,620),(730,680),(755,750),(762,820),(800,900),(800,1100),(700,1160),(500,1152),(560,1120),(556,1032),(440,1152),(300,1149),(-9,1168)],
 hand=[(-9,815),(50,795),(100,790),(120,768),(170,700),(220,640),(235,590),(248,568),(275,565),(305,585),(312,620),(300,660),(270,715),(262,728),(340,745),(375,770),(383,800),(375,830),(358,855),(376,880),(372,920),(340,940),(345,965),(338,1000),(305,1010),(303,1045),(270,1065),(225,1060),(170,1062),(110,1045),(85,1045),(-9,1083)],
 cat=[(722,610),(735,585),(768,562),(790,520),(812,470),(815,350),(840,322),(880,340),(925,388),(990,388),(1060,405),(1110,435),(1160,415),(1200,418),(1195,470),(1165,545),(1158,600),(1145,640),(1150,690),(1115,750),(1148,810),(1145,845),(1175,920),(1215,960),(1255,1000),(1280,1070),(1278,1183),(1200,1184),(1100,1180),(1060,1176),(960,1174),(900,1168),(800,1168),(780,1150),(650,1157),(655,1110),(700,1075),(735,1060),(745,1010),(718,1000),(722,950),(745,900),(748,850),(775,820),(775,770),(805,715),(780,680),(765,660),(730,640)])
def cut(p,band=16,it=5,rgn=None):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],1); k=cv2.getStructuringElement(2,(2*band+1,)*2)
    pad=cv2.copyMakeBorder(m,band+1,band+1,band+1,band+1,cv2.BORDER_REPLICATE); er=cv2.erode(pad,k)[band+1:-band-1,band+1:-band-1]; di=cv2.dilate(m,k)
    g=np.where(er>0,1,np.where(di>0,np.where(m>0,3,2),0)).astype(np.uint8)
    # model warna tempatan: potong ikut jubin supaya cap hitam vs dinding gelap jelas
    out=g.copy(); n=0; acc=np.zeros((H,W),np.float32); cnt=np.zeros((H,W),np.float32)
    for y in range(0,H,130):
        for x in range(0,W,130):
            y0,y1,x0,x1=max(0,y-70),min(H,y+200),max(0,x-70),min(W,x+200); s=g[y0:y1,x0:x1].copy()
            if not ((s==2)|(s==3)).any(): acc[y0:y1,x0:x1]+=(s==1); cnt[y0:y1,x0:x1]+=1; continue
            if (s==1).sum()<50 or (s==0).sum()<50: acc[y0:y1,x0:x1]+=(s%2==1); cnt[y0:y1,x0:x1]+=1; continue
            cv2.grabCut(src[y0:y1,x0:x1],s,None,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_MASK); acc[y0:y1,x0:x1]+=(s%2==1); cnt[y0:y1,x0:x1]+=1
    a=(acc/cnt>.5).astype(np.uint8); a=cv2.medianBlur(a*255,7)
    nl,lb,st,_=cv2.connectedComponentsWithStats(a); a=np.where(lb==1+st[1:,4].argmax(),255,0).astype(np.uint8)
    return a
A={k:cut(v,{'hand':12,'cat':14,'person':14}[k]) for k,v in P.items()}
soft=lambda a,e=1,s=1.1: cv2.GaussianBlur(cv2.erode(a,cv2.getStructuringElement(2,(2*e+1,)*2)),(0,0),s).astype(np.float32)/255
al={k:soft(a) for k,a in A.items()}
def fill(mask,s=4,r=6):       # tampal kawasan hilang dengan warna sekeliling (licin)
    q=cv2.resize(src,(W//s,H//s),interpolation=cv2.INTER_AREA); m=cv2.dilate(cv2.resize(mask,(W//s,H//s),interpolation=cv2.INTER_AREA),np.ones((5,5),np.uint8)); m=(m>8).astype(np.uint8)
    return cv2.resize(cv2.GaussianBlur(cv2.inpaint(q,m,r,cv2.INPAINT_TELEA),(0,0),2.5),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
def comp(a,b,m): return a*(1-m[...,None])+b*m[...,None]
big=lambda a,k: cv2.GaussianBlur(cv2.dilate(a,np.ones((k,k),np.uint8)),(0,0),2).astype(np.float32)/255
save=lambda n,c,a: cv2.imwrite(f'{O}/{n}.png',np.dstack([np.clip(c,0,255),np.clip(a,0,1)*255]).round().astype(np.uint8))
# misai kucing: garis cerah di luar matte
g=f.mean(2); bgm=cv2.medianBlur(src,31).astype(np.float32).mean(2); zone=np.zeros((H,W),np.float32); cv2.fillPoly(zone,[np.array([(640,555),(780,555),(800,720),(720,790),(640,700)])],1); cv2.fillPoly(zone,[np.array([(1130,630),(1200,650),(1262,790),(1200,835),(1090,770)])],1); cv2.fillPoly(zone,[np.array([(1130,630),(1195,650),(1195,700),(1130,700)])],1)
wh=np.clip((g-bgm-9)/45,0,1)*cv2.GaussianBlur(zone,(0,0),3); wh[:, 1192:]*=np.clip((g[:,1192:]-95)/50,0,1)
# buang rim baju orang yang terkeliru dgn misai
rim=(A['person']>0); ed=cv2.dilate(cv2.morphologyEx(A['person'],cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)),np.ones((11,11),np.uint8))>0; wh[ed&(np.abs(g-bgm)<60)]=0
wh*=np.clip((75-(cv2.GaussianBlur(f,(0,0),1)[...,2]-cv2.GaussianBlur(f,(0,0),1)[...,0]))/25,0,1)
cat_a=np.maximum(al['cat'],wh); save('cat',f,cat_a)
save('hand',f,al['hand'])
shirt=np.zeros((H,W,3),np.float32); ys=fill(cv2.max(A['hand'],0)); 
hm=big(A['hand'],9); cm=big(cv2.max(A['cat'],(wh*255).astype(np.uint8)),7); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
shade=np.array([22,17,17],np.float32)+ (np.sin(xx*.03+yy*.045)*3)[...,None]
ys=np.where((ys.max(2)>70)[...,None],shade,ys); ys=cv2.GaussianBlur(ys,(0,0),9)
body=comp(comp(f,ys,hm),np.broadcast_to(shade,f.shape),cm*(xx>640)); save('person',body,al['person'])
# latar: buang watak; dinding licin + baki asal
occ=cv2.dilate(cv2.max(cv2.max(A['person'],A['cat']),(wh*255).astype(np.uint8)),np.ones((13,13),np.uint8))
wu=np.median(f[4:50,735:800].reshape(-1,3),0); wl=np.median(f[400:520,700:790].reshape(-1,3),0); q_=np.clip((yy-240)/40,0,1)[...,None]; wall=wu*(1-q_)+wl*q_*(1.02-.25*np.clip((yy-350)/600,0,1))[...,None]
sh=np.clip((330-yy)/8,0,1)*np.clip((yy-250)/6,0,1)*0
pl=wall.copy(); dark=np.array([20,17,18],np.float32); ch=np.clip((570-xx)/50,0,1)*np.clip((yy-250)/40,0,1)*1; pl=pl*(1-ch[...,None])+dark*ch[...,None]
# rak (sambung ke kiri di belakang kepala) & LED bawah
shelf=np.clip((yy-252)/3,0,1)*np.clip((308-yy)/3,0,1)*np.clip((xx-560)/3,0,1); ref=f[:,735:745].mean(1)[:,None]; pl=pl*(1-shelf[...,None])+ref*shelf[...,None]
gl=np.exp(-((yy-1080)/34)**2)*np.clip((xx-560)/40,0,1); pl=pl*(1-.0)+gl[...,None]*np.array([20,175,235],np.float32); pl[:]=np.where((yy>1000)[...,None]&(xx<540)[...,None],dark,pl)
pm=np.clip(cv2.GaussianBlur(cv2.dilate(occ,np.ones((13,13),np.uint8)),(0,0),9).astype(np.float32)/255*1.35,0,1)
plate=comp(f,pl,pm); UP,DN=700,1000-0
top=np.repeat(cv2.GaussianBlur(plate[:14].mean(0,keepdims=True),(1,1),0),UP,0); q_=(np.clip((np.arange(W)-262)/30,0,1)*np.clip((1172-np.arange(W))/70,0,1))[None,:,None]; top=top*(1-q_)+wu[None,None]*q_; top=top.astype(np.float32); top=cv2.GaussianBlur(top,(0,0),1); up=np.linspace(.55,1,UP)[:,None,None]; led=(top.max(2)>150)[...,None]; top=np.where(led,top,top*up); q_=np.clip((np.arange(UP)-UP+60)/60,0,1)[:,None,None]; top=top*(1-q_)+cv2.GaussianBlur(plate[:14].mean(0,keepdims=True),(1,1),0)*q_
# meja: guna jalur meja asal, dipanjangkan ke bawah + pantulan
full=np.concatenate([top,plate,np.zeros((DN,W,3),np.float32)],0)
edge=np.interp(np.arange(W),[0,150,300,450,650,780,960,1100,1312],[1167,1154,1149,1149,1156,1164,1172,1178,1188])
yd=np.mgrid[0:H+DN,0:W][0].astype(np.float32); v=yd-edge[None]
base=np.array([26,24,25],np.float32)*(1-.45*np.clip(v/700,0,1))[...,None]
yr=np.clip(edge[None]-v*.62,0,H-1).astype(np.float32); refl=cv2.remap(cv2.GaussianBlur(src,(0,0),16),np.broadcast_to(np.arange(W,dtype=np.float32),yr.shape).copy(),yr,cv2.INTER_LINEAR).astype(np.float32)
desk=base+refl*(.20*np.exp(-np.clip(v,0,None)/260))[...,None]+ (np.exp(-np.clip(v,0,None)/3.5)*26)[...,None]*np.array([.6,.9,1.])
da=np.clip(v+.5,0,1); save('desk',desk,da)
cv2.imwrite(O+'/plate.png',np.clip(full,0,255).astype(np.uint8))
# semakan
t=np.full((H,W,3),(60,170,60),np.float32); 
def ov(b,n): r=cv2.imread(f'{O}/{n}.png',-1).astype(np.float32); return comp(b,r[:H,:,:3],r[:H,:,3]/255)
q=ov(ov(ov(t,'person'),'hand'),'cat'); q2=ov(t,'person'); q3=ov(full[UP:UP+H],'desk')
cv2.imwrite(O+'/chk.jpg',np.hstack([q,q2,q3])[::2,::2])

# ---------- lapisan untuk badan 3D: kepala+leher sahaja, kucing dengan kaki depan berasingan
if len(sys.argv)>3:
    per=cv2.imread(O+'/person.png',-1).astype(np.float32); m=np.zeros((H,W),np.uint8)
    cv2.fillPoly(m,[np.array([(240,-9),(760,-9),(760,420),(612,520),(570,560),(592,590),(560,640),(500,678),(440,682),(370,650),(318,590),(292,520),(290,482),(240,400)],np.int32)],255)
    save('kepala',per[...,:3],per[...,3]/255*cv2.GaussianBlur(m,(0,0),5).astype(np.float32)/255)
    ca=cv2.imread(O+'/cat.png',-1).astype(np.float32); LEG=dict(kakiL=[(752,1000),(790,975),(840,972),(880,1005),(900,1060),(918,1120),(918,1178),(782,1178),(778,1110),(745,1050)],kakiR=[(1000,1020),(1050,1003),(1110,1005),(1150,1030),(1165,1052),(1120,1110),(1080,1180),(928,1180),(928,1130),(965,1085)])
    tot=np.zeros((H,W),np.float32)
    for n,p in LEG.items(): q=np.zeros((H,W),np.uint8); cv2.fillPoly(q,[np.array(p,np.int32)],255); q0=cv2.GaussianBlur(q,(0,0),2.5).astype(np.float32)/255; core=cv2.erode(q,np.ones((41,41),np.uint8)); core=cv2.GaussianBlur(core,(0,0),5).astype(np.float32)/255; lum=cv2.GaussianBlur(ca[...,:3].mean(2),(0,0),2.2); q=q0*np.maximum(core,np.clip((lum-44)/26,0,1)); save(n,ca[...,:3],ca[...,3]/255*q); tot=np.maximum(tot,q0)
    tb=cv2.dilate(tot,np.ones((7,7),np.uint8)); fur=0
    nz=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(H,W)).astype(np.float32),(0,0),2.2)*22; bodyc=(np.array([20,19,24],np.float32)[None,None]+nz[...,None]*.25); save('kucing',comp(ca[...,:3],bodyc,tb),ca[...,3]/255)
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array([(600,-9),(1312,-9),(1312,860),(1165,800),(1150,822),(1090,850),(1010,868),(930,868),(850,840),(795,815),(775,790),(600,860)],np.int32)],255); save('kepalakucing',ca[...,:3],ca[...,3]/255*cv2.GaussianBlur(m,(0,0),4).astype(np.float32)/255)
    t=np.full((H,W,3),(60,170,60),np.float32); q=np.hstack([ov(t,'kepala'),ov(t,'kucing'),ov(ov(t,'kakiL'),'kakiR')]); cv2.imwrite(O+'/chk3.jpg',q[::2,::2])
