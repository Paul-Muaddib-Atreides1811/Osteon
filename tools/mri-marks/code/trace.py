# trace.py name : hand/<name>.py holds OBJ={label:('sam',{slice:(box or None,[pos points],[neg points])}) or ('poly',{slice:[(x,y)...]})}, in order of priority. Between marked slices the marks are interpolated.
import sys,os,runpy,numpy as np,torch,time
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,label as cc,binary_fill_holes,binary_opening,gaussian_filter
n=sys.argv[1]; torch.set_num_threads(int(os.environ.get('T','3'))); a=np.load(f'hand/{n}.npy'); H,W=a.shape[1:]; cfg=runpy.run_path(f'hand/{n}.py'); OBJ=cfg['OBJ']; x0,y0,x1,y1=cfg.get('CROP',(0,0,W,H))
torch.jit.script=getattr(torch.jit,'script',lambda m:m)   # gone in this torch
from sam2.build_sam import build_sam2
from sam2.sam2_image_predictor import SAM2ImagePredictor
P=None; feat=f'hand/{n}_feat'; os.makedirs(feat,exist_ok=True); F={}
def pred():
    global P
    if P is None: P=SAM2ImagePredictor(build_sam2('configs/sam2.1/sam2.1_hiera_l.yaml','seg/w/sam2.1_l.pt',device='cpu'))
    return P
def embed(k):
    p=pred()
    f=f'{feat}/{k}.pt'
    if k not in F:
        if os.path.exists(f): F[k]=torch.load(f,weights_only=False)
        else: g=a[k,y0:y1,x0:x1]; p.set_image(np.stack([g]*3,-1)); F[k]=(p._features,p._orig_hw); torch.save(F[k],f+'~'); os.replace(f+'~',f)
    p._features,p._orig_hw=F[k]; p._is_image_set=True; return p
def one(k,box,pos,neg):
    p=embed(k); o=np.array([x0,y0]); pts=[(np.array(q)-o) for q in pos+neg]; m,s,_=p.predict(point_coords=np.array(pts,'f4') if pts else None,point_labels=np.array([1]*len(pos)+[0]*len(neg)) if pts else None,box=np.array([box[0]-x0,box[1]-y0,box[2]-x0,box[3]-y0],'f4') if box is not None else None,multimask_output=len(pts)+(box is not None)<2)
    m=m[int(np.argmax(s))]>0; m=binary_fill_holes(m); c,q=cc(m)
    if q>1:
        keep={c[int(y),int(x)] for x,y in pts[:len(pos)] if 0<=int(y)<c.shape[0] and 0<=int(x)<c.shape[1]}-{0} or {1+int(np.argmax(np.bincount(c.ravel())[1:]))}; m=np.isin(c,list(keep))
    m=gaussian_filter(m.astype('f4'),1.3)>.5; f=np.zeros((H,W),bool); f[y0:y1,x0:x1]=m; return f
def poly(P):
    im=Image.new('1',(W*4,H*4)); ImageDraw.Draw(im).polygon([(x*4,y*4) for x,y in P],fill=1); return np.array(im.resize((W,H),Image.BOX).convert('L'))>127 if 0 else np.array(im.convert('L').resize((W,H),Image.BOX))>127
sd=lambda m:np.where(m,edt(m),-edt(~m))
seg=np.zeros(a.shape,'u1'); t0=time.time()
if 'embed' in sys.argv:   # only the slow part, for the slices given or for all
    for k in [int(v) for v in sys.argv[3:]] or range(len(a)): embed(k)
    print(n,'embedded',round(time.time()-t0)); sys.exit()
for l,(kind,K) in OBJ.items():   # a key may be (label,part) when a label is marked in two parts
    l=l[0] if isinstance(l,tuple) else l
    ks=sorted(K)
    for i,k in enumerate(ks):
        nxt=ks[i+1] if i+1<len(ks) else k+1
        for j in range(k,nxt):
            w=(j-k)/(nxt-k); A=K[k]; B=K.get(nxt,A)
            if kind=='bright': m=poly(A)&(a[j]>cfg['THR'])
            elif kind=='poly': m=poly(A) if w==0 else gaussian_filter((1-w)*sd(poly(A))+w*sd(poly(B)),1)>0
            else:
                if A is None or (B is None and w): continue
                B=B or A
                mix=lambda p,q:[tuple((1-w)*np.array(u)+w*np.array(v)) for u,v in zip(p,q)]
                box=None if A[0] is None or B[0] is None else (1-w)*np.array(A[0],float)+w*np.array(B[0],float); m=one(j,box if box is not None else A[0] if w==0 else None,mix(A[1],B[1]) if len(A[1])==len(B[1]) else list(A[1]),mix(A[2],B[2]) if len(A[2])==len(B[2]) else [])
            seg[j][m&(seg[j]==0)]=l
np.save(f'hand/{n}_seg.npy',seg); print(n,'done',round(time.time()-t0),'s',{int(l):int((seg==l).any((1,2)).sum()) for l in np.unique(seg)[1:]})
