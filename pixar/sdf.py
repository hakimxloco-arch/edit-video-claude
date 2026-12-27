"""Badan watak sebagai signed-distance field -> mesh licin setiap frame."""
import numpy as np, numba as nb
from skimage.measure import marching_cubes

# prim: [type, k, op, r,g,b, 18 params]   op 0=union 1=tolak 2=warna sahaja
def cone(a, b, ra, rb, col, k=.03, op=0):
    return [0, k, op, *col, *a, *b, ra, rb] + [0]*10
def ell(c, r, col, k=.03, R=None, op=0):
    R = np.eye(3) if R is None else np.asarray(R)
    return [1, k, op, *col, *c, *r, *R.T.ravel()] + [0]*3   # baris = paksi lokal

@nb.njit(fastmath=True, inline='always')
def _prim(p, x, y, z):
    if p[0] == 0:
        bx, by, bz = p[9]-p[6], p[10]-p[7], p[11]-p[8]
        px, py, pz = x-p[6], y-p[7], z-p[8]
        t = (px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz+1e-12)
        t = min(1., max(0., t))
        dx, dy, dz = px-t*bx, py-t*by, pz-t*bz
        return np.sqrt(dx*dx+dy*dy+dz*dz)-(p[12]+(p[13]-p[12])*t)
    px, py, pz = x-p[6], y-p[7], z-p[8]
    u = p[12]*px+p[13]*py+p[14]*pz
    v = p[15]*px+p[16]*py+p[17]*pz
    w = p[18]*px+p[19]*py+p[20]*pz
    a, b, c = u/p[9], v/p[10], w/p[11]
    k0 = np.sqrt(a*a+b*b+c*c)
    a, b, c = a/p[9], b/p[10], c/p[11]
    k1 = np.sqrt(a*a+b*b+c*c)
    if k1 < 1e-9: return -min(p[9], p[10], p[11])
    return k0*(k0-1)/k1

@nb.njit(fastmath=True, inline='always')
def _ev(P, x, y, z, C):
    d = 1e3
    for i in range(P.shape[0]):
        p = P[i]; e = _prim(p, x, y, z); k = p[1]
        if p[2] == 0:
            if i == 0: h = 1.
            else: h = min(1., max(0., .5+.5*(d-e)/k))
            d = (d*(1-h)+e*h-k*h*(1-h)) if i else e
        elif p[2] == 1:
            h = min(1., max(0., .5-.5*(d+e)/k))
            d = d*(1-h)-e*h+k*h*(1-h)
        else:
            h = min(1., max(0., .5-e/k))
        for j in range(3): C[j] = C[j]*(1-h)+p[3+j]*h
    return d

@nb.njit(parallel=True, fastmath=True)
def field(P, lo, n, s):
    F = np.empty((n[0], n[1], n[2]), np.float32)
    for i in nb.prange(n[0]):
        C = np.zeros(3)
        for j in range(n[1]):
            for l in range(n[2]):
                F[i, j, l] = _ev(P, lo[0]+i*s, lo[1]+j*s, lo[2]+l*s, C)
    return F

@nb.njit(parallel=True, fastmath=True)
def at(P, V):
    D = np.empty(len(V)); K = np.empty((len(V), 3))
    for i in nb.prange(len(V)):
        C = np.zeros(3); D[i] = _ev(P, V[i, 0], V[i, 1], V[i, 2], C); K[i] = C
    return D, K

def bounds(P, pad):
    lo = np.full(3, 1e9); hi = -lo
    for p in P:
        if p[2]: continue
        if p[0] == 0:
            for q, r in ((p[6:9], p[12]), (p[9:12], p[13])):
                lo = np.minimum(lo, q-r); hi = np.maximum(hi, q+r)
        else:
            e = np.sqrt(((p[12:21].reshape(3, 3)*p[9:12][:, None])**2).sum(0))
            lo = np.minimum(lo, p[6:9]-e); hi = np.maximum(hi, p[6:9]+e)
    return lo-pad, hi+pad

def mesh(prims, s=.01, post=None, color=None, pad=.03):
    """post(V)->offset jarak tambahan; color(V,C)->warna akhir"""
    P = np.array([p[:24] for p in prims], float)
    lo, hi = bounds(P, pad)
    n = np.ceil((hi-lo)/s).astype(np.int64)+1
    F = field(P, lo, n, s)
    if post is not None: F = post(F, lo, s)
    v, f, _, _ = marching_cubes(F, 0., gradient_direction='ascent')
    v = v*s+lo
    _, C = at(P, v)
    if color is not None: C = color(v, C)
    return v, f, C

@nb.njit(parallel=True, fastmath=True)
def mouth_post(F, lo, s, m):
    """bentuk bibir + rongga mulut. m=[zc, w, hu, hl, smile, yfront, lip]"""
    G = F.copy()
    for i in nb.prange(F.shape[0]):
        x = lo[0]+i*s
        if abs(x) > .15: continue
        for l in range(F.shape[2]):
            z = lo[2]+l*s
            if abs(z-m[0]) > .14: continue
            zz = z-m[0]-m[4]*x*x
            h = m[2] if zz > 0 else m[3]
            a, b = x/m[1], zz/h
            k0 = np.sqrt(a*a+b*b); k1 = np.sqrt((a/m[1])**2+(b/h)**2)+1e-6
            d2 = k0*(k0-1)/k1 if k0 > 1e-6 else -h
            if k0 > 1: d2 = max(d2, np.sqrt(max(abs(x)-m[1],0.)**2+max(abs(zz)-h,0.)**2))
            for j in range(F.shape[1]):
                y = lo[1]+j*s
                if y > -.02: break
                f = F[i, j, l]
                r = np.sqrt(d2*d2+f*f)-m[6]
                k = .012; q = min(1., max(0., .5+.5*(f-r)/k))
                g = f*(1-q)+r*q-k*q*(1-q)
                c = max(d2, y+.055)
                if m[5] == 0:
                    G[i, j, l] = g; continue
                k = .006; q = min(1., max(0., .5-.5*(g+c)/k))
                G[i, j, l] = g*(1-q)-c*q+k*q*(1-q)
    return G
def mouth_d2(V, m):
    zz = V[:, 2]-m[0]-m[4]*V[:, 0]**2
    h = np.where(zz > 0, m[2], m[3])
    a, b = V[:, 0]/m[1], zz/h
    k0 = np.sqrt(a*a+b*b); k1 = np.sqrt((a/m[1])**2+(b/h)**2)+1e-6
    d = k0*(k0-1)/k1
    return np.where(k0 > 1, np.maximum(d, np.hypot(np.maximum(np.abs(V[:,0])-m[1],0), np.maximum(np.abs(zz)-h,0))), d)
