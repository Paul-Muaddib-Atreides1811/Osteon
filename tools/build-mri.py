"""Turns openly licensed MRI series into the MRI workstation's slices. Run in a Python with numpy, scipy, pillow, pydicom, nibabel and pynrrd:
   python3 -I tools/build-mri.py SOURCES_DIR OUT_DIR [study ...]      (OUT_DIR is the app folder: writes mri/ and data/mri-series.js)
Only pixels and geometry leave the source files. Names, dates, numbers and comments in the headers are never copied."""
import sys, os, glob, json, re, hashlib
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
SRC, OUT = sys.argv[1], sys.argv[2]
# study: [(series id, sequence, plane, kind, where, options)]
D=lambda p:('dcm',p)
STUDIES={
 'knee-1':[('ax','T1','ax',('nrrd','gh/spl/Data/I.nrrd'),{'lab':'gh/spl/Data/seg.nrrd','own':1}),('sag','T1','sag',('nrrd','gh/spl/Data/I.nrrd'),{'lab':'gh/spl/Data/seg.nrrd'}),('cor','T1','cor',('nrrd','gh/spl/Data/I.nrrd'),{'lab':'gh/spl/Data/seg.nrrd'})],
 'knee-2':[('ax-t1','T1','ax',D('raw/knee47/601_*'),{}),('ax-t2fs','T2 FS','ax',D('raw/knee47/501_*'),{})],
 'shoulder-1':[('cor-pdfs','PD FS','cor',D('raw/shoulder1/5_*'),{}),('cor-pd','PD','cor',D('raw/shoulder1/6_*'),{}),('sag-t1','T1','sag',D('raw/shoulder1/9_*'),{}),('sag-pdfs','PD FS','sag',D('raw/shoulder1/8_*'),{}),('ax-pdfs','PD FS','ax',D('raw/shoulder1/4_*'),{}),('ax-t1fs','T1 FS','ax',D('raw/shoulder1/10_*'),{})],
 'spine-1':[('sag-t2','T2','sag',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T2w.nii.gz'),{'own':1,'wl':[78,150]}),('sag-t1','T1','sag',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T1w.nii.gz'),{'own':1,'low':190,'mid':90}),('cor-t1','T1','cor',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T1w.nii.gz'),{'low':190,'from':.35}),('ax-t1','T1','ax',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T1w.nii.gz'),{'low':190}),('ax-gre','GRE','ax',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T2star.nii.gz'),{'own':1})],
 'spine-2':[('sag-t2','T2','sag',D('raw/cerv1/201_*'),{}),('sag-t1','T1','sag',D('raw/cerv1/301_*'),{}),('sag-stir','STIR','sag',D('raw/cerv1/401_*'),{}),('ax-t2','T2','ax',D('raw/cerv1/601_*'),{}),('ax-gre','GRE','ax',D('raw/cerv1/501_*'),{})],
 'spine-3':[('sag-t2','T2','sag',D('raw/tcord/17_*'),{}),('sag-t1','T1','sag',D('raw/tcord/18_*'),{}),('sag-stir','STIR','sag',D('raw/tcord/19_*'),{}),('ax-t2','T2','ax',D('raw/tcord/20_*'),{}),('ax-t1','T1','ax',D('raw/tcord/21_*'),{})],
 'spine-4':[('sag-t2','T2','sag',D('raw/lx/5001_*'),{}),('sag-t1','T1','sag',D('raw/lx/4001_*'),{}),('sag-t2fs','T2 FS','sag',D('raw/lx/8001_*'),{}),('ax-t2','T2','ax',D('raw/lx/6001_*'),{})],
 'spine-5':[('sag-t2','T2','sag',D('raw/lslip/2_*'),{}),('sag-t1','T1','sag',D('raw/lslip/3_*'),{}),('sag-stir','STIR','sag',D('raw/lslip/4_*'),{}),('ax-t2','T2','ax',D('raw/lslip/7_*'),{}),('ax-t1','T1','ax',D('raw/lslip/8_*'),{})],
 'spine-6':[('sag-t2','T2','sag',D('raw/l3973/401_*'),{}),('sag-t1','T1','sag',D('raw/l3973/501_*'),{}),('sag-t2fs','T2 FS','sag',D('raw/l3973/801_*'),{}),('ax-t2','T2','ax',D('raw/l3973/601_*'),{})],
 'spine-7':[('sag-t2','T2','sag',D('raw/l6699/601_*'),{}),('sag-t1','T1','sag',D('raw/l6699/201_*'),{}),('sag-t2fs','T2 FS','sag',D('raw/l6699/302_*'),{}),('cor-t2','T2','cor',D('raw/l6699/701_*'),{}),('ax-t2','T2','ax',D('raw/l6699/801_*'),{}),('ax-t1','T1','ax',D('raw/l6699/501_*'),{})],
 'spine-8':[('sag-t2','T2','sag',D('raw/l2291/3_*'),{}),('sag-t1','T1','sag',D('raw/l2291/4_*'),{}),('sag-stir','STIR','sag',D('raw/l2291/5_*'),{}),('ax-t2','T2','ax',D('raw/l2291/6_*'),{})],
}
MAXPX=640
fl=lambda v:[float(x) for x in v]
# Every stack is handed on in one order: sagittal from the patient's right to left, coronal front to back, axial top to bottom (LPS axes).
ORDER={'sag':np.array([1,0,0]),'cor':np.array([0,1,0]),'ax':np.array([0,0,-1])}
VIEW={'sag':(np.array([0,1,0]),np.array([0,0,-1])),'cor':(np.array([1,0,0]),np.array([0,0,-1])),'ax':(np.array([1,0,0]),np.array([0,1,0]))}

def from_dicom(pat,plane):
    import pydicom
    d,=glob.glob(os.path.join(SRC,pat)); S=[pydicom.dcmread(f) for f in glob.glob(d+'/*')]
    S=[s for s in S if hasattr(s,'PixelData')]; r,c=np.array(fl(S[0].ImageOrientationPatient[:3])),np.array(fl(S[0].ImageOrientationPatient[3:])); n=np.cross(r,c)
    if n@ORDER[plane]<0: n=-n
    S.sort(key=lambda s:n@np.array(fl(s.ImagePositionPatient)))
    P=np.array([fl(s.ImagePositionPatient) for s in S]); at=P@n; keep=np.r_[True,np.diff(at)>.05]; S=[s for s,k in zip(S,keep) if k]; P=P[keep]
    assert all(np.allclose(fl(s.ImageOrientationPatient),fl(S[0].ImageOrientationPatient),atol=1e-3) for s in S),('mixed directions',pat)
    a=np.stack([s.pixel_array.astype('float32')*float(s.get('RescaleSlope',1))+float(s.get('RescaleIntercept',0)) for s in S]); s=S[0]; ps=fl(s.PixelSpacing); assert abs(ps[0]-ps[1])<1e-3
    if r@VIEW[plane][0]<0: a=a[:,:,::-1]; P=P+r*ps[1]*(a.shape[2]-1); r=-r   # some scanners store a mirrored stack: shown the usual way round, with its position moved along
    num=lambda k:round(float(s.get(k)),1) if s.get(k) not in (None,'',0) else None
    return a,r,c,P,ps[0],{k:num(t) for k,t in (('tr','RepetitionTime'),('te','EchoTime'),('ti','InversionTime'),('t','MagneticFieldStrength'),('th','SliceThickness'))},None

def from_volume(kind,path,plane,o):
    """Cuts one plane out of a 3D volume by reading along its own axes: nothing is invented between the measured points except straight interpolation to square pixels."""
    from scipy.ndimage import zoom
    path=os.path.join(SRC,path); L=None
    if kind=='nii':
        import nibabel as nib
        im=nib.as_closest_canonical(nib.load(path)); a=np.asarray(im.dataobj).astype('float32'); A=np.diag([-1,-1,1,1])@im.affine; meta=json.load(open(path.replace('.nii.gz','.json')))
        ms=lambda k:round(meta[k]*1000,1) if meta.get(k) else None; tec={'tr':ms('RepetitionTime'),'te':ms('EchoTime'),'ti':ms('InversionTime'),'t':meta.get('MagneticFieldStrength')}
    else:
        import nrrd
        a,h=nrrd.read(path); a=a.astype('float32'); A=np.eye(4); A[:3,:3]=np.array(h['space directions'],float).T; A[:3,3]=h['space origin']; tec={}
        if o.get('lab'): L,_=nrrd.read(os.path.join(SRC,o['lab'])); L=np.concatenate([L[:,::-1],np.zeros((*L.shape[:2],a.shape[2]-L.shape[2]),L.dtype)],2)   # the label grid is the scan's grid, turned round front to back (checked against bone edges)
    if o.get('low'): a=a[:,:,:o['low']]   # leaves the head out
    sp=np.linalg.norm(A[:3,:3],axis=0); dirs=(A[:3,:3]/sp).T; ax_of=lambda v:int(np.argmax(np.abs(dirs@v)))
    k,(u,v)=ax_of(ORDER[plane]),map(ax_of,VIEW[plane]); org=A[:3,3].copy(); lps=[None]*3
    for i,w in ((k,ORDER[plane]),(u,VIEW[plane][0]),(v,VIEW[plane][1])):
        d=dirs[i]
        if d@w<0: a=np.flip(a,i); L=None if L is None else np.flip(L,i); org=org+dirs[i]*sp[i]*(a.shape[i]-1); d=-d
        lps[i]=d
    a=np.transpose(a,(k,v,u)); L=None if L is None else np.transpose(L,(k,v,u)); r,c,n=lps[u],lps[v],lps[k]; su,sv,sn=sp[u],sp[v],sp[k]
    pick=np.arange(a.shape[0])
    if L is not None and plane!='ax': st=max(1,round(1/sn)); q=np.where((L>0).any((1,2)))[0]; pick=np.arange(q[0],q[-1]+1,st); 
    if o.get('mid'): m=a.shape[0]//2; pick=pick[abs(pick-m)<=o['mid']//2]
    if o.get('from'): pick=pick[int(len(pick)*o['from']):]
    a=a[pick]; P=org+np.outer(pick*sn,n); L=None if L is None else L[pick]; ps=min(su,sv)
    if abs(su-sv)>1e-3: f=(1,sv/ps,su/ps); a=zoom(a,f,order=1,grid_mode=False); L=None if L is None else zoom(L,f,order=0,grid_mode=False)
    return a,r,c,P,ps,{**{k:v for k,v in tec.items() if v},'th':round(float(sn if o.get('own') else (pick[1]-pick[0])*sn),1)},L

def series(job):
    st,(sid,seq,plane,(kind,where),o)=job
    a,r,c,P,ps,tec,L=from_dicom(where,plane) if kind=='dcm' else from_volume(kind,where,plane,o)
    lo,hi=np.percentile(a[::2,::2,::2],(.05,99.95)); g=(np.clip((a-lo)/(hi-lo),0,1)*255).round().astype('uint8')
    # The opening window comes from the middle of the picture, where the joint is.
    n,h,w=g.shape; m=g[n//4:max(n//4+1,n*3//4),h//4:h*3//4,w//4:w*3//4]; x=m[m>8]; wl=np.percentile(x,(1,99.3)); low=max(0,wl[0]*.6)
    f=min(1,MAXPX/max(h,w)); d=os.path.join(OUT,'mri',st,sid); os.makedirs(d,exist_ok=True); size=0; best={}
    for i in range(n):
        im=Image.fromarray(g[i]); im=im.resize((round(w*f),round(h*f)),Image.LANCZOS) if f<1 else im; p=f'{d}/{i}.webp'; im.save(p,quality=84,method=4); size+=os.path.getsize(p)
        if L is not None:
            l=Image.fromarray(L[i].astype('uint8')); p=f'{d}/L{i}.webp'; l.save(p,lossless=True,quality=100,method=4); size+=os.path.getsize(p)
            for v,k in zip(*np.unique(L[i],return_counts=True)):
                if v and k>best.get(int(v),(0,0))[0]: best[int(v)]=(int(k),i)
    R=lambda v,k=3:[round(float(x),k) for x in v]
    return st,{'id':sid,'seq':seq,'plane':plane,'n':n,'w':im.width,'h':im.height,'ps':round(ps/f,4),'r':R(r,4),'c':R(c,4),'at':[R(p,1) for p in P],'wl':o.get('wl') or [round((low+wl[1])/2),round(wl[1]-low)],**({} if kind=='dcm' or o.get('own') else {'cut':1}),**({'best':{k:v[1] for k,v in sorted(best.items())}} if best else {}),**{k:v for k,v in tec.items() if v},'kb':size>>10}
if __name__=='__main__':
    want=sys.argv[3:] or list(STUDIES); jobs=[(s,x) for s in want for x in STUDIES[s]]
    path=os.path.join(OUT,'data/mri-series.js'); old=json.loads(open(path).read().split('=',1)[1].rstrip(';\n')) if os.path.exists(path) else {}
    with ProcessPoolExecutor(6) as p: res=list(p.map(series,jobs))
    for s in want: old[s]=[x for t,x in res if t==s]
    old={k:old[k] for k in STUDIES if k in old}
    open(path,'w').write('// Made by tools/build-mri.py: geometry and size of every series. Teaching text is in data/mri.js.\nconst MRI_SERIES='+json.dumps(old,separators=(',',':'))+';\n')
    for t,x in res: print(t,x['id'],x['n'],x['w'],x['h'],x['ps'],x['kb'],'KB',x['wl'])
    print(sum(x['kb'] for t in old.values() for x in t)>>10,'MB in all')
