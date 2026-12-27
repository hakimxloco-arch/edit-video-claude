"""render.py <folder> <i> <n> : render frame i, i+n, ... (langkau yang siap)"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film import *
out, i, n = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(out, exist_ok=True); F = int(END*FPS)
rng = range(int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else range(F)
B = 24   # blok berselang supaya data kekal dalam set yang sama
for f in rng:
    if (f//B)%n != i%n: continue
    p = f'{out}/{f:05d}.png'
    if os.path.exists(p) or os.path.exists(p.replace('.png','_R.png')): continue
    t = time.time(); render(f, p); print('F', f, round(time.time()-t,2), flush=True)
