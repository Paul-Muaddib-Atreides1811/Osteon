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
# Lumbar spines with checked outlines and a radiologist's gradings
SP=lambda n,e='',**x:[(f'sag-{s}{e}',q,'sag',('mha',f'raw/spider/{n}_{s}.mha'),{'lab':f'raw/spider/masks/masks_{n}_{s}.mha','own':1,**SPT[n,s],**x}) for s,q in (('t2','T2 FS' if n==237 else 'T2'),('t1','T1'))]
SPT={(237,'t2'):{'t':1.5,'tr':2745.9,'te':80},(237,'t1'):{'t':1.5,'tr':575,'te':8},(174,'t2'):{'t':3,'tr':3804,'te':120},(174,'t1'):{'t':3,'tr':600,'te':13.8},(223,'t2'):{'t':3,'tr':3755.5,'te':120},(223,'t1'):{'t':3,'tr':600,'te':13.8}}
# Healthy volunteers: knees (both echoes of a 3D DESS scan) and the spine from the skull down to about L2, cropped so that no face is left
DESS=lambda n,x,echo2,h:[(f'{s}-dess-named','DESS',s,('nii',f'raw/qdess/{n}_echo0.nii.gz'),{'box':[*x,0,512,0,512],**o}) for s,o in (('sag',{'own':1,'hand':h}),('cor',{'step':3,'lv':h}),('ax',{'step':3,'lv':h}))]+[('sag-t2-named','DESS T2','sag',('nii',f'raw/qdess/{n}_echo1.nii.gz'),{'box':[*x,0,512,0,512],'own':1,'hand':h})]*echo2
WST2,WST1=(('nii',f'raw/ws/unfErssm002-{s}w.nii.gz') for s in ('T2','T1'))
# Clinical scans without a report that look normal on every slice. The numbers are those of the TotalSegmentator MRI set.
TS=lambda n,sid,seq,plane,tr,te,t=3,**o:[(sid,seq,plane,('nii',f'raw/ok/{n}.nii.gz'),{'own':1,'tr':tr,'te':te,'t':t,**o})]
STUDIES={
 'knee-3':DESS('S2_w1_SagDESS_bilat_RIGHT',[34,106],1,'knsag'),'knee-4':DESS('S5_w1_SagDESS_bilat_RIGHT',[42,120],0,'knsag4'),'knee-5':TS('s0089','cor-t1','T1','cor',696,9.6,hand='kncor'),
 'shoulder-2':TS('s0119','cor-t2fs-named','T2 FS','cor',3738,71.8,hand='shcor'),'shoulder-3':TS('s0563','ax-t1fs-named','T1 FS','ax',630,9.8,hand='shax'),'shoulder-4':TS('s0689','sag-t1-named','T1','sag',440,12,swap=1,hand='shsag'),
 'spine-12':[('sag-t2','T2','sag',WST2,{'own':1,'box':[0,51,85,225,0,520],'lv':'wsT2c'}),('sag-t1','T1','sag',WST1,{'own':1,'box':[52,124,30,165,0,520],'lv':'wsT2c'}),('ax-t2','T2','ax',WST2,{'step':2,'box':[0,51,85,225,0,520],'lv':'wsT2c'}),('ax-t1','T1','ax',WST1,{'step':2,'box':[35,140,30,165,0,520],'lv':'wsT2c'})],
 'spine-13':TS('s0566','sag-t2-named','T2','sag',3500,106,box=[0,15,30,290,0,384],lv='s0566'),'spine-14':TS('s0586','ax-t2-named','T2','ax',6590,88,1.5,lab='raw/ok/s0586',ex='s0586'),'spine-15':TS('s0100','sag-t2-names2','T2','sag',2800,98,lv='s0100',ex='s0100'),
 'spine-16':TS('s0587','sag-t1-named','T1','sag',440,12,1.5,lv='s0587',ex='s0587',max=1200),'spine-17':TS('s0484','sag-t2-named','T2','sag',2800,90,lv='s0484',ex='s0484'),'spine-18':TS('s0385','sag-t1-named','T1','sag',400,11,1.5,lv='s0385',ex='s0385'),
 'ankle-2':TS('s0136','ax-t2','T2','ax',7030,81,hand='anax'),'ankle-3':TS('s0134','cor-t1-named','T1','cor',642,10.1,box=[0,512,3,44,0,512],hand='ancorb'),
 'ankle-4':TS('s0458','sag-pdfs-names2','PD FS','sag',4000,38,hand='ansag'),'ankle-5':TS('s0374','cor-t2-named','T2','cor',3500,76,hand='ancor'),'foot-3':TS('s0513','ax-t1-named','T1','ax',786,17,hand='focor'),
 'foot-2':TS('s0098','sag-t1-named','T1','sag',615,16.1,box=[1,28,0,512,0,512],hand='fosag'),
 'knee-1':[('ax-names2','T1','ax',('nrrd','gh/spl/Data/I.nrrd'),{'lab':'gh/spl/Data/seg.nrrd','redo':('knee-1',81),'own':1}),('sag-names2','T1','sag',('nrrd','gh/spl/Data/I.nrrd'),{'lab':'gh/spl/Data/seg.nrrd','redo':('knee-1',81)}),('cor-names2','T1','cor',('nrrd','gh/spl/Data/I.nrrd'),{'lab':'gh/spl/Data/seg.nrrd','redo':('knee-1',81)})],
 'knee-2':[('ax-t1','T1','ax',D('raw/knee47/601_*'),{}),('ax-t2fs','T2 FS','ax',D('raw/knee47/501_*'),{})],
 'shoulder-1':[('cor-pdfs','PD FS','cor',D('raw/shoulder1/5_*'),{}),('cor-pd','PD','cor',D('raw/shoulder1/6_*'),{}),('sag-t1','T1','sag',D('raw/shoulder1/9_*'),{}),('sag-pdfs','PD FS','sag',D('raw/shoulder1/8_*'),{}),('ax-pdfs','PD FS','ax',D('raw/shoulder1/4_*'),{}),('ax-t1fs','T1 FS','ax',D('raw/shoulder1/10_*'),{})],
 'spine-1':[('sag-t2-names2','T2','sag',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T2w.nii.gz'),{'lv':'spine-1_sag-t2','ex':'spine-1_sag-t1','own':1,'wl':[78,150]}),('sag-t1-names2','T1','sag',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T1w.nii.gz'),{'lv':'spine-1_sag-t2','ex':'spine-1_sag-t1','own':1,'low':190,'mid':90}),('cor-t1-names2','T1','cor',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T1w.nii.gz'),{'lv':'spine-1_sag-t2','ex':'spine-1_sag-t1','low':190,'from':.35}),('ax-t1-names2','T1','ax',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T1w.nii.gz'),{'lv':'spine-1_sag-t2','ex':'spine-1_sag-t1','low':190}),('ax-gre-names2','GRE','ax',('nii','nii/ds001919_sub-mgh01_anat_sub-mgh01_T2star.nii.gz'),{'lv':'spine-1_sag-t2','ex':'spine-1_sag-t1','no':117,'own':1})],
 'spine-2':[('sag-t2','T2','sag',D('raw/cerv1/201_*'),{}),('sag-t1','T1','sag',D('raw/cerv1/301_*'),{}),('sag-stir','STIR','sag',D('raw/cerv1/401_*'),{}),('ax-t2','T2','ax',D('raw/cerv1/601_*'),{}),('ax-gre','GRE','ax',D('raw/cerv1/501_*'),{})],
 'spine-3':[('sag-t2','T2','sag',D('raw/tcord/17_*'),{}),('sag-t1','T1','sag',D('raw/tcord/18_*'),{}),('sag-stir','STIR','sag',D('raw/tcord/19_*'),{}),('ax-t2','T2','ax',D('raw/tcord/20_*'),{}),('ax-t1','T1','ax',D('raw/tcord/21_*'),{})],
 'spine-4':[('sag-t2-named','T2','sag',D('raw/lx/5001_*'),{'lv':'spine-4_sag-t2','ex':'spine-4_ax-t2'}),('sag-t1-named','T1','sag',D('raw/lx/4001_*'),{'lv':'spine-4_sag-t2','ex':'spine-4_ax-t2'}),('sag-t2fs-named','T2 FS','sag',D('raw/lx/8001_*'),{'lv':'spine-4_sag-t2','ex':'spine-4_ax-t2'}),('ax-t2-names2','T2','ax',D('raw/lx/6001_*'),{'lv':'spine-4_ax-t2','ex':'spine-4_ax-t2','tip':58})],
 'spine-5':[('sag-t2','T2','sag',D('raw/lslip/2_*'),{}),('sag-t1','T1','sag',D('raw/lslip/3_*'),{}),('sag-stir','STIR','sag',D('raw/lslip/4_*'),{}),('ax-t2','T2','ax',D('raw/lslip/7_*'),{}),('ax-t1','T1','ax',D('raw/lslip/8_*'),{})],
 'spine-6':[('sag-t2','T2','sag',D('raw/l3973/401_*'),{}),('sag-t1','T1','sag',D('raw/l3973/501_*'),{}),('sag-t2fs','T2 FS','sag',D('raw/l3973/801_*'),{}),('ax-t2','T2','ax',D('raw/l3973/601_*'),{})],
 'spine-7':[('sag-t2','T2','sag',D('raw/l6699/601_*'),{}),('sag-t1','T1','sag',D('raw/l6699/201_*'),{}),('sag-t2fs','T2 FS','sag',D('raw/l6699/302_*'),{}),('cor-t2','T2','cor',D('raw/l6699/701_*'),{}),('ax-t2','T2','ax',D('raw/l6699/801_*'),{}),('ax-t1','T1','ax',D('raw/l6699/501_*'),{})],
 'spine-8':[('sag-t2','T2','sag',D('raw/l2291/3_*'),{}),('sag-t1','T1','sag',D('raw/l2291/4_*'),{}),('sag-stir','STIR','sag',D('raw/l2291/5_*'),{}),('ax-t2','T2','ax',D('raw/l2291/6_*'),{})],
 'spine-9':SP(237,'-named',ex='spider237_t2'),'spine-10':SP(174),'spine-11':SP(223),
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

def mha(path):
    import zlib
    b=open(path,'rb').read(); i=b.index(b'ElementDataFile = LOCAL')+24; H=dict(l.split(' = ',1) for l in b[:i].decode().split('\n') if ' = ' in l)
    assert (H['AnatomicalOrientation'],H['CompressedData'],H['ElementType'])==('RAI','True','MET_SHORT') and np.allclose(fl(H['TransformMatrix'].split()),np.eye(3).ravel()),('unexpected layout',path)   # stored right to left, front to back, bottom to top
    A=np.diag([*fl(H['ElementSpacing'].split()),1]); A[:3,3]=fl(H['Offset'].split())
    return np.frombuffer(zlib.decompress(b[i:]),'<i2').reshape([int(x) for x in H['DimSize'].split()],order='F'),A

def fill(L,m,pick):
    """Outlines drawn on slices along axis 1, read at m heights: halfway between two slices the edge is halfway too, instead of a step. A thin structure that would vanish on the way keeps the nearer slice."""
    from scipy.ndimage import distance_transform_edt as edt
    def maps(k): return {int(v):edt(q)-edt(~q) for v in np.unique(L[:,k]) for q in [L[:,k]==v] if not q.all()}
    out=np.zeros((len(pick),m,L.shape[2]),L.dtype); D={}
    for j in range(m):
        z=j*(L.shape[1]-1)/(m-1); i=min(int(z),L.shape[1]-2); t=z-i; near=L[:,i+(t>=.5)]; D={k:D.get(k) or maps(k) for k in (i,i+1)}; A,B=D[i],D[i+1]
        if not A or not B or t in (0,1): out[:,j]=near[pick]; continue
        best=np.full(near.shape,-1e9); o=near.copy()
        for v in A.keys()&B.keys(): d=(1-t)*A[v]+t*B[v]; q=d>best; o[q]=v; best[q]=d[q]
        for v in np.unique(near):
            if v and (o==v).sum()<.6*(near==v).sum(): o[near==v]=v
        out[:,j]=o[pick]
    return out

def from_volume(kind,path,plane,o):
    """Cuts one plane out of a 3D volume by reading along its own axes: nothing is invented between the measured points except straight interpolation to square pixels."""
    from scipy.ndimage import zoom
    path=os.path.join(SRC,path); L=None
    if kind=='nii':
        import nibabel as nib
        im=nib.as_closest_canonical(nib.load(path)); a=np.asarray(im.dataobj).astype('float32'); A=np.diag([-1,-1,1,1])@im.affine; side=path.replace('.nii.gz','.json'); meta=json.load(open(side)) if os.path.exists(side) else {}
        ms=lambda k:round(meta[k]*1000,1) if meta.get(k) else None; tec={'tr':ms('RepetitionTime'),'te':ms('EchoTime'),'ti':ms('InversionTime'),'t':meta.get('MagneticFieldStrength')} if meta else {k:o.get(k) for k in ('tr','te','t')}
        if o.get('lab'): L=sum(k*(np.asarray(nib.as_closest_canonical(nib.load(os.path.join(SRC,o['lab']+f'-{s}.nii.gz'))).dataobj)>0).astype('uint8') for s,k in (('vertebrae',110),('intervertebral_discs',134),('spinal_cord',120))); assert L.shape==a.shape and L.max()==134   # their cord outline fills the canal
    elif kind=='mha':
        a,A=mha(path); a=a.astype('float32'); tec={k:o[k] for k in ('tr','te','t')}; l,_=mha(os.path.join(SRC,o['lab'])); assert l.shape==a.shape
        L=np.select([l==100,(l>200)&(l<204),l>200,(l>0)&(l<100)],[120,l-70,130,110]).astype('uint8')   # canal, the three lowest discs by level, the other discs, vertebrae
    else:
        import nrrd
        a,h=nrrd.read(path); a=a.astype('float32'); A=np.eye(4); A[:3,:3]=np.array(h['space directions'],float).T; A[:3,3]=h['space origin']; tec={}
        if o.get('lab'): L,_=nrrd.read(os.path.join(SRC,o['lab'])); L=np.concatenate([L[:,::-1],np.zeros((*L.shape[:2],a.shape[2]-L.shape[2]),L.dtype)],2)   # the label grid is the scan's grid, turned round front to back (checked against bone edges)
    if o.get('low'): a=a[:,:,:o['low']]   # leaves the head out
    if o.get('box'): b=o['box']; a=a[b[0]:b[1],b[2]:b[3],b[4]:b[5]]; L=None if L is None else L[b[0]:b[1],b[2]:b[3],b[4]:b[5]]; A=A.copy(); A[:3,3]+=A[:3,:3]@b[::2]
    if o.get('swap'): a=a.swapaxes(0,1); A=A[:,[1,0,2,3]]   # a shoulder's own sagittal plane can lie nearer to the body's coronal one
    sp=np.linalg.norm(A[:3,:3],axis=0); dirs=(A[:3,:3]/sp).T; ax_of=lambda v:int(np.argmax(np.abs(v if kind=='nii' else dirs@v)))   # nibabel has already put those axes in order, also for planes turned by 45 degrees
    k,(u,v)=ax_of(ORDER[plane]),map(ax_of,VIEW[plane]); org=A[:3,3].copy(); lps=[None]*3
    for i,w in ((k,ORDER[plane]),(u,VIEW[plane][0]),(v,VIEW[plane][1])):
        d=dirs[i]
        if d@w<0: a=np.flip(a,i); L=None if L is None else np.flip(L,i); org=org+dirs[i]*sp[i]*(a.shape[i]-1); d=-d
        lps[i]=d
    a=np.transpose(a,(k,v,u)); L=None if L is None else np.transpose(L,(k,v,u)); r,c,n=lps[u],lps[v],lps[k]; su,sv,sn=sp[u],sp[v],sp[k]
    pick=np.arange(a.shape[0])
    if L is not None and not o.get('own'): st=max(1,round(1/sn)); q=np.where((L>0).any((1,2)))[0]; pick=np.arange(q[0],q[-1]+1,st); 
    if o.get('mid'): m=a.shape[0]//2; pick=pick[abs(pick-m)<=o['mid']//2]
    if o.get('from'): pick=pick[int(len(pick)*o['from']):]
    if o.get('step'): pick=pick[::o['step']]
    between=L is not None and sv>su+1e-3; L=fill(L,round(a.shape[1]*sv/su),pick) if between else None if L is None else L[pick]; a=a[pick]; P=org+np.outer(pick*sn,n); ps=min(su,sv)
    if abs(su-sv)>1e-3: f=(1,sv/ps,su/ps); a=zoom(a,f,order=1,grid_mode=False); L=L if L is None or between else zoom(L,f,order=0,grid_mode=False); assert L is None or L.shape==a.shape
    return a,r,c,P,ps,{**{k:v for k,v in tec.items() if v},'th':round(float(sn if o.get('own') else (pick[1]-pick[0])*sn),1)},L

# TotalSpineSeg's numbers to the app's: C1 to T12, L1 to L5, sacrum = 210 to 234, discs from C2-C3 down to L2-L3 = 235 to 254, the three lowest discs, canal and cord as in the other spines.
LEVEL=np.zeros(256,'uint8'); LEVEL[[*range(11,18),*range(21,33),*range(41,46),50]]=range(210,235); LEVEL[[*range(63,68),*range(71,83),91,92,93,94,95,100,2,1]]=[*range(235,255),133,132,131,120,121]
def outlines(o,a,r,c,P,ps):
    """Outlines made outside this script, on the pixels of this series. hand: one map per slice, traced on the same slices. lv: a spine volume, read at the place in space of every pixel."""
    from scipy.ndimage import label
    n,h,w=a.shape
    if o.get('hand'):
        fit=lambda x,f:np.stack([np.array(Image.fromarray(v).resize((w,h),f)) for v in x]); g,L=(np.load(os.path.join(SRC,f'hand/{o["hand"]}{e}.npy')) for e in ('','_seg')); assert len(L)==n and np.corrcoef(fit(g,Image.BILINEAR)[:,::4,::4].ravel(),np.minimum(a[:,::4,::4],np.percentile(a,99.5)).ravel())[0,1]>.8,('traced on other slices',o['hand'])
        L=fit(L,Image.NEAREST)
        for k in range(n):   # crumbs too small to see or to tap
            for v in np.unique(L[k])[1:]:
                t,m=label(L[k]==v); L[k][np.isin(t,1+np.flatnonzero(np.bincount(t.ravel())[1:]<16))]=0
        return np.where(L>0,L+(0 if o['hand'].startswith('kn') else 140),0).astype('uint8')
    return inspace(f'seg/out2/{o["lv"]}/step2_output/{o["lv"]}.nii.gz',o,a,r,c,P,ps)

def inspace(path,o,a,r,c,P,ps):
    import nibabel as nib
    im=nib.load(os.path.join(SRC,path)); V=np.asarray(im.dataobj).astype('uint8'); A=im.affine
    if 'out2' in path and not o['lv'].startswith('kn'): V=LEVEL[V]
    if 'out2' in path and o.get('ex') and (V==121).any():   # the canal below the tip of the cord holds the cauda equina. tip: its height, where the model runs on into the roots
        z=np.tensordot(A[2,:3],np.indices(V.shape,dtype='float32'),1)+A[2,3]; q=(V==120)&(z<z[V==121].min()-1) if 'tip' not in o else np.isin(V,(120,121))&(z<o['tip']-1)
        if q.any() and np.ptp(z[q])>30: V[q]=126
    M=np.linalg.inv(np.diag([-1,-1,1,1])@A); h,w=a.shape[1:]; L=np.zeros(a.shape,'uint8'); y,x=np.mgrid[:h,:w]
    for i in range(len(a)):
        q=np.rint((P[i]+x[...,None]*ps*r+y[...,None]*ps*c)@M[:3,:3].T+M[:3,3]).astype(int); on=((q>=0)&(q<V.shape)).all(-1); L[i][on]=V[tuple(q[on].T)]
    return L

def series(job):
    st,(sid,seq,plane,(kind,where),o)=job
    a,r,c,P,ps,tec,L=from_dicom(where,plane) if kind=='dcm' else from_volume(kind,where,plane,o)
    if o.get('hand') or o.get('lv'): L=outlines(o,a,r,c,P,ps)
    if o.get('ex'): X=inspace(f'seg/ex/{o["ex"]}.nii.gz',o,a,r,c,P,ps); L=np.where(L>0,L,X*(X!=o.get('no'))).astype('uint8')   # muscles and vessels, only where no bone, disc or canal is. no: a muscle cut off by the edge of the scan it was marked on
    if o.get('redo'): X=inspace(f'seg/ex/{o["redo"][0]}.nii.gz',o,a,r,c,P,ps); L=np.where(X>0,X,L*(L!=o['redo'][1])).astype('uint8')   # one structure of the source drawn again
    if kind=='nrrd':   # crumbs beside a much larger piece of the same structure
        from scipy.ndimage import label
        for q in L:
            for v in np.unique(q)[1:]: t,_=label(q==v); z=np.bincount(t.ravel()); z[0]=0; q[np.isin(t,1+np.flatnonzero((z[1:]<120)&(z[1:]<z.max()*.05)))]=0
    lo,hi=np.percentile(a[::2,::2,::2],(.05,99.95)); g=(np.clip((a-lo)/(hi-lo),0,1)*255).round().astype('uint8')
    # The opening window comes from the middle of the picture, where the joint is.
    n,h,w=g.shape; m=g[n//4:max(n//4+1,n*3//4),h//4:h*3//4,w//4:w*3//4]; x=m[m>8]; wl=np.percentile(x,(1,99.3)); low=max(0,wl[0]*.6)
    f=min(1,o.get('max',MAXPX)/max(h,w)); d=os.path.join(OUT,'mri',st,sid); os.makedirs(d,exist_ok=True); size=0; best={}
    for i in range(n):
        im=Image.fromarray(g[i]); im=im.resize((round(w*f),round(h*f)),Image.LANCZOS) if f<1 else im; p=f'{d}/{i}.webp'; im.save(p,quality=84,method=4); size+=os.path.getsize(p)
        if L is not None:
            l=Image.fromarray(L[i].astype('uint8')).resize(im.size,Image.NEAREST); p=f'{d}/L{i}.webp'; l.save(p,lossless=True,quality=100,method=4); size+=os.path.getsize(p)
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
