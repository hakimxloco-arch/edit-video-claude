import subprocess,numpy as np,json
a=np.frombuffer(subprocess.run('ffmpeg -v error -i vo.mp3 -ac 1 -ar 24000 -f s16le -'.split(),capture_output=True).stdout,np.int16)/32768
e=[float(np.sqrt(np.mean(a[i*800:i*800+800]**2)+1e-9)) for i in range(len(a)//800)]
e=np.array(e);e=e/np.percentile(e,95);e=np.clip(np.convolve(e,[.25,.5,.25],'same'),0,1)
json.dump([round(float(x),3) for x in e],open('env.json','w'))
