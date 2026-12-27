# lo.py study series out scale cols lo,hi slices... : published slices with their outlines and numbers
import sys,json,numpy as np
from PIL import Image,ImageDraw
s,x,out,sc,cols,lh,*K=sys.argv[1:]; sc=float(sc); cols=int(cols); lo,hi=map(float,lh.split(',')); d=f'{__import__("pathlib").Path(__file__).resolve().parents[3]}/mri/{s}/{x}/'; ol=next(q for q in json.loads(open(d+'../../../data/mri-series.js').read().split('MRI_SERIES=')[1].rstrip(';\n'))[s] if q['id']==x).get('ol','L'); T=[]; rng=np.random.RandomState(7); C=rng.randint(90,255,(256,3))
for k in K:
    g=np.asarray(Image.open(d+k+'.webp').convert('L')).astype('f4'); im=Image.open(d+f'{ol}{k}.webp'); m=np.asarray(im.convert('L')); W,H=int(g.shape[1]*sc),int(g.shape[0]*sc)
    r=np.asarray(Image.fromarray((np.clip((g-lo)/(hi-lo),0,1)*255).astype('u1')).resize((W,H),3).convert('RGB')).copy(); M=np.asarray(Image.fromarray(m).resize((W,H),0)); b=np.zeros(M.shape,bool); b[1:]|=M[1:]!=M[:-1]; b[:,1:]|=M[:,1:]!=M[:,:-1]; r[b]=C[M][b]; q=Image.fromarray(r); D=ImageDraw.Draw(q); D.text((5,5),'#'+k,fill='white')
    for v in np.unique(M)[1:]: y,z=np.where(M==v); D.text((int(np.median(z))-8,int(np.median(y))-5),str(v),fill=tuple(int(c) for c in C[v]))
    T.append(q)
w,h=T[0].size; M=Image.new('RGB',(w*cols,h*-(-len(T)//cols)))
for i,t in enumerate(T): M.paste(t,(i%cols*w,i//cols*h))
M.save(out); print(M.size)
