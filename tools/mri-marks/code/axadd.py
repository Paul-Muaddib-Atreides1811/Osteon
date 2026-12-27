# axadd.py name : adds structures marked on axial cuts (hand/<name>_ax.py: AX={label:(threshold or 0,{row:[(slice,ap)...] or (slice,ap,rslice,rap)})}) to the sagittal map, between the rows by distance maps. Order = priority. Never writes over what trace.py made, except the fat pad.
import sys,runpy,math,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter,label as cc,binary_fill_holes as fill
n=sys.argv[1]; a=np.load(f'hand/{n}.npy'); N,H,W=a.shape; f=f'hand/{n}_seg.npy'; seg=np.load(f); AX=runpy.run_path(f'hand/{n}_ax.py')['AX']; q=5
def sd(p):
    if isinstance(p,tuple): p=[(p[0]+p[2]*math.cos(t/16*math.pi),p[1]+p[3]*math.sin(t/16*math.pi)) for t in range(32)]
    im=Image.new('1',(N*q,W)); ImageDraw.Draw(im).polygon([((x+.5)*q,y) for x,y in p],fill=1); m=np.array(im); return np.where(m,edt(m),-edt(~m))[:,q//2::q]
g=gaussian_filter(a.astype('f4'),(0,1,1))
for l,(thr,R) in AX.items():
    l=l[0] if isinstance(l,tuple) else l; R.setdefault(506,R[max(R)]) if max(R) in (460,495) else 0; ks=sorted(R); D={k:sd(R[k]) for k in ks}; v=np.full((N,H,W),-9.,'f4')
    for i,k in enumerate(ks[:-1]):
        for j in range(k,ks[i+1]+1): w=(j-k)/(ks[i+1]-k); v[:,j]=((1-w)*D[k]+w*D[ks[i+1]]).T
    m=gaussian_filter(v,(0,2,1))>0
    if thr: m&=g>thr
    m=gaussian_filter(m.astype('f4'),(0,1.3,1.3))>.5; m=np.stack([fill(z) for z in m]); c,k=cc(m)
    if k>1: s=np.bincount(c.ravel())[1:]; m=np.isin(c,1+np.flatnonzero(s>s.max()*.02))
    seg[m&((seg==0)|(seg==9))]=l; print(l,int(m.any((1,2)).sum()),'slices')
np.save(f,seg)
