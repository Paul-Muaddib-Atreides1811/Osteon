# vg.py name out plane(ax|cor|sag) scale cols lo,hi x0,y0,x1,y1 slice... : slices of a volume in seg/in with a pixel grid (canonical axes, seen from the front / below; picture left = patient right)
import sys,numpy as np,nibabel as nib
from PIL import Image,ImageDraw
n,out,pl,sc,cols,lh,box,*S=sys.argv[1:]; sc=float(sc); cols=int(cols); lo,hi=map(float,lh.split(',')); i=nib.as_closest_canonical(nib.load(f'seg/in/{n}.nii.gz')); a=np.asarray(i.dataobj).astype('f4'); z=i.header.get_zooms()[:3]
f={'ax':lambda k:(a[::-1,::-1,k].T,z[0],z[1]),'cor':lambda k:(a[::-1,k,::-1].T,z[0],z[2]),'sag':lambda k:(a[k,::-1,::-1].T,z[1],z[2])}[pl]; P=np.percentile(a,[lo,hi]); T=[]; print(n,a.shape,[round(float(q),2) for q in z])
for k in map(int,S):
    g,px,py=f(k); x0,y0,x1,y1=map(int,box.split(',')) if box!='-' else (0,0,g.shape[1],g.shape[0]); g=np.clip((g[y0:y1,x0:x1]-P[0])/(P[1]-P[0]),0,1); q=min(px,py); sx,sy=sc*px/q,sc*py/q; W,H=int(g.shape[1]*sx),int(g.shape[0]*sy)
    im=Image.fromarray((g*255).astype('u1')).resize((W,H),Image.BICUBIC).convert('RGB'); d=ImageDraw.Draw(im); st=50 if x1-x0>260 else 20
    for x in range(-(-x0//st)*st,x1,st): d.line([((x-x0)*sx,0),((x-x0)*sx,H)],fill=(0,100,150)); d.text(((x-x0)*sx+1,H-11),str(x),fill=(255,220,0))
    for y in range(-(-y0//st)*st,y1,st): d.line([(0,(y-y0)*sy),(W,(y-y0)*sy)],fill=(0,100,150)); d.text((1,(y-y0)*sy+1),str(y),fill=(255,220,0))
    d.text((W-34,2),f'#{k}',fill=(255,255,255)); d.rectangle([0,0,W-1,H-1],outline=(120,120,120)); T.append(im)
w,h=T[0].size; M=Image.new('RGB',(w*cols,h*-(-len(T)//cols)))
for j,t in enumerate(T): M.paste(t,((j%cols)*w,(j//cols)*h))
M.save(out); print(M.size)
