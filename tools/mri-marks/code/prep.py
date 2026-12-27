# Slices of a joint series in the app's own order, as pictures to mark on: hand/<name>.npy (8 bit) and numbered grid sheets
import sys,importlib.util,numpy as np
from PIL import Image,ImageDraw
R='.'; sys.argv=['x',R,'none']
s=importlib.util.spec_from_file_location('b',__import__('pathlib').Path(__file__).resolve().parents[2]/'build-mri.py'); b=importlib.util.module_from_spec(s); s.loader.exec_module(b)
import glob
G=lambda n:('nii',sorted(glob.glob(f'{R}/raw/ts*/*{n}_mri.nii.gz'),key=lambda f:-__import__('os').path.getsize(f))[0])
J={'shcor':('cor',G('s0119'),{}),'shax':('ax',G('s0563'),{}),'shsag':('sag',G('s0689'),{'swap':1}),'ansag':('sag',G('s0458'),{}),'ancor':('cor',G('s0374'),{}),'anax':('ax',G('s0136'),{}),'fosag':('sag',G('s0098'),{'box':[1,28,0,512,0,512]}),'focor':('cor',G('s0513'),{'asax':1}),'kncor':('cor',G('s0089'),{}),'knsag':('sag',('nii','raw/qdess/S2_w1_SagDESS_bilat_RIGHT_echo0.nii.gz'),{'box':[34,106,0,512,0,512]})}
for n,(pl,(k,w),o) in J.items():
    if n=='focor': pl='ax'
    a,r,c,P,ps,t,L=b.from_volume(k,w,pl,{'own':1,**o}); lo,hi=np.percentile(a[::2,::2,::2],(.05,99.7)); g=(np.clip((a-lo)/(hi-lo),0,1)**.8*255).round().astype('u1'); np.save(f'hand/{n}.npy',g); on=g>40; q=lambda ax:np.where(on.mean(ax)>.01)[0]
    print(n,g.shape,round(ps,3),'rows',q((0,2))[[0,-1]],'cols',q((0,1))[[0,-1]],'r',np.round(r,2),'c',np.round(c,2))
