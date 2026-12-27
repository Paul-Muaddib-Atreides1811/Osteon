# kn1.py : the lateral meniscus marked in hand/kn1.py, filled in between the marked slices by distance maps, as a volume: seg/ex/knee-1.nii.gz (axes R A S)
import json,runpy,numpy as np,nibabel as nib
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt
LM=runpy.run_path('hand/kn1.py')['LM']; x=[s for s in json.loads(Path(__file__).resolve().parents[3].joinpath('data/mri-series.js').read_text().split('MRI_SERIES=')[1].rstrip(';\n'))['knee-1'] if s['plane']=='sag'][0]
x0,y0,W,H,q=230,235,160,60,4
def sd(P):   # drawn four times finer than the picture
    m=Image.new('1',(W*q,H*q)); d=ImageDraw.Draw(m); [d.polygon([((X-x0+.5)*q,(Y-y0+.5)*q) for X,Y in p],fill=1) for p in P]; m=np.array(m); return np.where(m,edt(m),-edt(~m))[q//2::q,q//2::q]
K=sorted(LM); D={k:sd(LM[k]) for k in K}; N=(K[-1]-K[0])*4+1; V=np.zeros((N,W,H),'u1')
for i in range(N):
    z=K[0]+i/4; a=max(k for k in K if k<=z); b=min(k for k in K if k>=z); w=0 if a==b else (z-a)/(b-a); V[i]=(((1-w)*D[a]+w*D[b])>0).T*81
at=np.array(x['at']); M=np.eye(4); M[:3,0]=(at[-1]-at[0])/(len(at)-1)/4; M[:3,1]=np.array(x['r'])*x['ps']; M[:3,2]=np.array(x['c'])*x['ps']; M[:3,3]=at[0]+(at[-1]-at[0])/(len(at)-1)*K[0]+M[:3,1]*x0+M[:3,2]*y0
nib.save(nib.Nifti1Image(V,np.diag([-1,-1,1,1])@M),'seg/ex/knee-1.nii.gz'); print(V.shape,int((V>0).sum()))
