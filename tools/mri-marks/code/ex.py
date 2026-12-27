# ex.py name... : muscles and vessels for the spine scans (model + hand marks), smoothed; quadratus lumborum taken out of the model's "psoas". Writes seg/ex/<name>.nii.gz in the axes R A S
import sys,os,runpy,numpy as np,nibabel as nib
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter,label,distance_transform_edt as edt
os.makedirs('seg/ex',exist_ok=True); H=runpy.run_path('hand/spx.py'); C=nib.as_closest_canonical
def poly(p,w,h): m=Image.new('L',(w,h)); ImageDraw.Draw(m).polygon([tuple(q) for q in p],fill=1,outline=1); return np.array(m)>0
def between(D,k):   # a value for slice k from the marked slices around it
    K=sorted(D); a=max([q for q in K if q<=k],default=None); b=min([q for q in K if q>=k],default=None); return None if a is None or b is None else (a,b,0 if a==b else (k-a)/(b-a))
for n in sys.argv[1:]:
    im=C(nib.load(f'seg/in/{n}.nii.gz')); z=np.array(im.header.get_zooms()[:3]); sh=im.shape; best=np.full(sh,.45,'f4'); o=np.zeros(sh,'u1'); keep={'s0484':(112,113,114,122),'s0587':(113,122),'s0385':(113,),'s0100':(),'spine-1_sag-t1':(),'s0566':(),'spider237_t2':()}.get(n)
    L=np.asarray(C(nib.load(f'seg/mr/{n}.nii.gz')).dataobj).astype('u1')
    if n=='spine-4_ax-t2':
        x,y,k=np.indices(sh,sparse=True); x=np.abs(sh[0]-1-x-254); y=sh[1]-1-y; Y=np.interp(k,[22,24,27,30,32,34],[300,300,308,313,316,319]); q=(L==111)&(k>=22)&(x>107)&(y>Y); L[q&(k>=26)]=115; L[q&(k<26)]=0; L[(L==111)&(k>=22)&(x>86)&(x<=107)&(y>Y)]=0; L[(L==111)&(k>=15)&(k<22)&(x>150)&(y>290)]=0
    if n=='s0586': L[:,:,0]=0
    for v in np.unique(L)[1:]:
        if keep is not None and v not in keep: continue
        m=L==v
        if v not in (111,112): t,_=label(m,np.ones((3,3,3))); c=np.bincount(t.ravel()); c[0]=0; m=np.isin(t,np.flatnonzero(c>=max(30,c.max()*.08)))
        g=gaussian_filter(m.astype('f4'),np.where(z>2,0,1.3/z)); s=g>best; o[s]=v; best[s]=g[s]
    if n=='spine-1_sag-t1':
        a=np.asarray(im.dataobj).astype('f4')[::-1,::-1]; o=o[::-1,::-1]; hot=np.percentile(a,99.7); yy,xx=np.mgrid[:sh[1],:sh[0]]
        for k in range(sh[2]):
            for (v,_),D in H['NECK'].items():
                q=between(D,k)
                if q: s=[(lambda m:edt(m)-edt(~m))(poly(D[j],sh[0],sh[1])) for j in q[:2]]; o[:,:,k][((1-q[2])*s[0]+q[2]*s[1]>0).T]=v
            for (v,r,_),D in H['TUBE'].items():
                q=between(D,k)
                if q: c=(1-q[2])*np.array(D[q[0]])+q[2]*np.array(D[q[1]]); d=np.hypot(xx-c[0],yy-c[1]).T; m=(d<=r)&(a[:,:,k]>a[:,:,k][d<=r].max()*.5); t,_=label(m); o[:,:,k][t==t.ravel()[np.where(m,d,99).argmin()]]=v
            q=between(H['AIR'],k)
            if q: e=(1-q[2])*np.array(H['AIR'][q[0]])+q[2]*np.array(H['AIR'][q[1]]); o[:,:,k][((xx-e[0])**2/e[2]**2+(yy-e[1])**2/e[3]**2<=1).T]=116
        o=o[::-1,::-1]
    for v,D in H['SAG'].get(n,{}).items():
        for k in range(sh[0]):
            q=between(D,k)
            if q and q[1]-q[0]<=2: s=[(lambda m:edt(m)-edt(~m))(poly(D[j],sh[1],sh[2])) for j in q[:2]]; o[k,::-1,::-1][((1-q[2])*s[0]+q[2]*s[1]>0).T]=v
    ax=int(z.argmax()) if z.max()>2 else 2; px=np.delete(z,ax).prod()
    for k in range(sh[ax]):   # crumbs under 40 square mm of a muscle, 12 of anything else
        q=np.moveaxis(o,ax,0)[k]
        for v in np.unique(q)[1:]: t,_=label(q==v); c=np.bincount(t.ravel()); q[np.isin(t,1+np.flatnonzero(c[1:]*px<(600 if v==123 else 120 if v==111 else 40 if v<=115 and v not in (113,114) else 4 if v in (119,127) else 12)))]=0
    if n=='spine-4_ax-t2':   # filled in between the 4.5 mm slices, so that the sagittal pictures get smooth edges
        N=4; Z=np.linspace(0,sh[2]-1,(sh[2]-1)*N+1); i0=np.minimum(Z.astype(int),sh[2]-2); t=(Z-i0).astype('f4'); oo=np.zeros((*sh[:2],len(Z)),'u1')
        for v in np.unique(o)[1:]:
            for j,(i,w) in enumerate(zip(i0,t)):
                a0,a1=o[:,:,i]==v,o[:,:,i+1]==v
                if a0.any() and a1.any() and 0<w<1: e=(1-w)*(edt(a0)-edt(~a0))+w*(edt(a1)-edt(~a1))>0
                else: e=a1 if w>=.5 else a0
                oo[:,:,j][e]=v
        o=oo; im=nib.Nifti1Image(o,im.affine@np.diag([1,1,1/N,1]))
    nib.save(nib.Nifti1Image(o.copy(),im.affine),f'seg/ex/{n}.nii.gz'); print(n,{int(a):int(b) for a,b in zip(*np.unique(o,return_counts=True))})
