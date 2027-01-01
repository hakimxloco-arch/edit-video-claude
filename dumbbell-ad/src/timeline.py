"""Naqib voice (ElevenLabs) -> build/vo.wav + build/timeline.js. Word times come from ElevenLabs."""
import json,subprocess,numpy as np,os
from scipy.io import wavfile
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');SR=48000;FPS=30
RAW="""Kau 0 .2|nak .24 .34|ada .44 .58|aura .72 .92|orang 1 1.14|yang 1.2 1.33|fit? 1.36 1.62|Nak 1.91 2.02|nampak 2.04 2.33|lebih 2.36 2.58|kemas 2.6 3.04|bila 3.09 3.2|pakai 3.24 3.38|baju? 3.44 3.83
Tapi 4.08 4.44|masalahnya, 4.52 5.25|nak 5.42 5.56|pergi 5.6 5.86|gym 5.88 6.1|tu 6.16 6.26|semangat 6.32 6.6|kejap, 6.64 7.1|lepas 7.26 7.62|tu 7.72 7.84|sofa 8 8.32|pula 8.4 8.56|yang 8.6 8.68|menang! 8.72 9.08
Sebab 9.32 9.62|tu 9.68 9.95|dumbbell 10.16 10.68|wajib 10.8 11.28|ada 11.36 11.46|dekat 11.52 11.7|rumah! 11.76 11.99
Dengan 12.28 12.54|dumbbell, 12.6 13.1|kau 13.2 13.33|boleh 13.36 13.55|buat 13.6 13.72|bicep 13.76 14.12|curl, 14.16 14.5|shoulder 14.7 15.06|press, 15.12 15.44|squat 15.66 16.02|dan 16.08 16.26|macam-macam 16.32 17.05|latihan 17.12 17.42|lain. 17.5 17.7
Tak 17.88 18.04|perlu 18.08 18.35|tunggu 18.4 18.66|masa 18.72 18.9|yang 18.92 19|sempurna. 19.04 19.56|Mula 19.82 20.1|dengan 20.12 20.36|apa 20.4 20.68|yang 20.72 20.82|kau 20.84 20.98|ada, 21.1 21.34|buat 21.49 21.78|sedikit 21.84 22.25|demi 22.28 22.5|sedikit 22.56 22.98|dan 23.04 23.24|kekal 23.28 23.68|konsisten! 23.72 24.27
Nak 24.54 24.72|mula 24.76 24.98|bina 25 25.22|rutin 25.28 25.48|fitness 25.52 25.78|dekat 25.84 26.02|rumah? 26.08 26.36|Tekan 26.65 26.98|bakul 27.04 27.22|kuning 27.28 27.62|dan 27.68 27.78|dapatkan 27.8 28.25|dumbbell 28.28 28.6|kau 28.64 28.82|sekarang! 28.88 29.38
Sofa 29.65 30.12|boleh 30.24 30.4|tunggu, 30.45 30.83|masa 31.06 31.44|untuk 31.52 31.7|upgrade 31.84 32.04|diri 32.12 32.36|dah 32.48 32.66|tiba! 32.72 33.15"""
L=[[(w.split()[0],*map(float,w.split()[1:])) for w in l.split('|')] for l in RAW.split('\n')]
GAP=[.1,.55,.3,.15,.15,.5]  # breathing room after each line so the gags and their sounds can land
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{R}/audio/naqib/full.mp3','-ar',str(SR),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
out=[];shift=0;res=[];f=int(.01*SR)
for i,l in enumerate(L):
    s=0 if i==0 else (L[i-1][-1][2]+l[0][1])/2;e=len(a)/SR if i==len(L)-1 else (l[-1][2]+L[i+1][0][1])/2
    c=a[int(s*SR):int(e*SR)].copy();c[:f]*=np.linspace(0,1,f);c[-f:]*=np.linspace(1,0,f);out.append(c);res.append([[w,x+shift,y+shift] for w,x,y in l])
    g=GAP[i] if i<len(GAP) else 1.5;out.append(np.zeros(int(g*SR),np.float32));shift+=g
v=np.concatenate(out);v/=np.abs(v).max();wavfile.write(f'{R}/build/vo.wav',SR,v);dur=len(v)/SR;N=int(dur*FPS);h=SR//FPS
env=np.array([np.sqrt((v[k*h:(k+1)*h]**2).mean()) for k in range(N)]);env=np.clip(env/np.percentile(env,92),0,1)
json.dump(dict(dur=dur,frames=N,lines=res,env=[round(float(x),2) for x in env]),open(f'{R}/build/tl.json','w'),ensure_ascii=False)
open(f'{R}/build/timeline.js','w').write('window.TL='+open(f'{R}/build/tl.json').read());print(round(dur,2),N,[round(r[0][1],2) for r in res])
