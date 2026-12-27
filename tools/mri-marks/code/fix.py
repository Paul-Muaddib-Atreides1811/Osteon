# fix.py study/series... : corrects published outlines. hand/fix.py holds FIX={'study/series':[(slices,label,kind,...)]} in pixels of the published pictures, worked through in order.
#   sam box points [points outside] | poly points or {slice:points}, in between by distance maps | del | cut points: takes a piece off | smooth width | copy slice: starts from the outline of another slice
#   from study/series: the same structure out of another plane | band {row:(first slice,last slice)}: the dark layer just under the bright skin on the right of the picture
#   a + behind the kind keeps what is there already. Only empty places are filled, unless the kind ends in !
#   A series whose marks are the text 'cut from <study/series>' gets its outlines from that other plane of the same scan: list it after its source.
# Then loose crumbs go and pinholes close on every slice. Changed series get a new outline name (ol in data/mri-series.js), so a device never mixes old and new.
import sys,os,json,runpy,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,label as cc,binary_fill_holes,gaussian_filter,median_filter
R=os.environ.get('APP',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../')); J=R+'data/mri-series.js'; P=None; B8=np.ones((3,3))
sd=lambda m:np.where(m,edt(m),-edt(~m))
def poly(p,s): im=Image.new('L',(s[1]*4,s[0]*4)); ImageDraw.Draw(im).polygon([(x*4,y*4) for x,y in p],fill=255); return np.array(im.resize((s[1],s[0]),Image.BOX))>127
def embed(key,g):
    global P,torch
    if P is None:
        import torch; torch.set_num_threads(4); torch.jit.script=getattr(torch.jit,"script",lambda m:m); from sam2.build_sam import build_sam2; from sam2.sam2_image_predictor import SAM2ImagePredictor; P=SAM2ImagePredictor(build_sam2('configs/sam2.1/sam2.1_hiera_l.yaml','seg/w/sam2.1_l.pt',device='cpu'))
    f=f'hand/feat/{key.replace("/","_")}.pt'; os.makedirs('hand/feat',exist_ok=True)
    if os.path.exists(f): P._features,P._orig_hw=torch.load(f,weights_only=False); P._is_image_set=True
    else:
        lo,hi=np.percentile(g[g>8],(1,99)); P.set_image(np.stack([(np.clip((g-lo*.6)/(hi-lo*.6),0,1)**.8*255).astype('u1')]*3,-1)); torch.save((P._features,P._orig_hw),f)
def sam(key,g,box,pos,neg=()):
    embed(key,g); pts=[*pos,*neg]; m,s,_=P.predict(point_coords=np.array(pts,'f4'),point_labels=np.array([1]*len(pos)+[0]*len(neg)),box=np.array(box,'f4'),multimask_output=False); m=binary_fill_holes(m[0]>0); c,n=cc(m); keep={c[int(y),int(x)] for x,y in pos}-{0}
    if keep: m=np.isin(c,list(keep))
    return gaussian_filter(m.astype('f4'),1.3)>.5
def tidy(L,px):
    """Loose crumbs: a piece under 12 mm2 that is under 8 % of the largest piece on its slice, or all there is of a structure on a slice and under 3 % of its best slice."""
    most={v:max((l==v).sum() for l in L) for v in np.unique(L)[1:]}; gone=0
    for l in L:
        for v in np.unique(l)[1:]:
            t,n=cc(l==v,B8); z=np.bincount(t.ravel()); z[0]=0; bad=(z*px<12)&(z>0)&((z<z.max()*.08)|(z.sum()<most[v]*.03))
            for i in np.flatnonzero(bad):
                q=t==i; ring=l[(edt(~q)<1.5)&~q]; o=np.bincount(ring).argmax(); l[q]=o if (ring==o).mean()>.6 else 0; gone+=1
        h,n=cc(l==0)   # pinholes inside one structure
        for i in np.flatnonzero(np.bincount(h.ravel())*px<6):
            if i: q=h==i; ring=l[(edt(~q)<1.5)&~q]; o=np.unique(ring[ring>0]); len(o)==1 and l.__setitem__(q,o[0])
    return gone
def recut(D,src,x,only=None):
    """Outlines of series x out of the map of src: distance maps per source slice, in between by interpolation, so no steps from the slice thickness."""
    st,sid=src.split('/'); s=next(q for q in D[st] if q['id']==sid); ol='T' if 'try' in sys.argv and os.path.exists(f'{R}mri/{src}/T0.webp') else s.get('ol','L')
    M=np.stack([np.asarray(Image.open(f'{R}mri/{src}/{ol}{i}.webp').convert('L')) for i in range(s['n'])]); a0=np.array(s['at'][0]); n=(np.array(s['at'][-1])-a0)/(s['n']-1); A=np.stack([n/(n@n),np.array(s['c'])/s['ps'],np.array(s['r'])/s['ps']])   # world -> slice, row, column of the source
    b0=np.array(x['at'][0]); B=np.stack([(np.array(x['at'][-1])-b0)/(x['n']-1),np.array(x['c'])*x['ps'],np.array(x['r'])*x['ps']],1); T=np.rint(A@B*1e4)/1e4; o=A@(b0-a0); shape=(x['n'],x['h'],x['w']); assert ((T!=0).sum(1)==1).all(),'planes must be at right angles'
    ax=[int(np.flatnonzero(t)[0]) for t in T]; L=np.zeros(shape,'u1'); top=np.zeros(shape,'f4')
    for v in [only] if only else np.unique(M)[1:]:
        lo,hi=[],[]
        for q in range(3): w=np.flatnonzero((M==v).any(tuple(z for z in range(3) if z!=q))); lo.append(max(0,w[0]-(2 if q==0 else 16))); hi.append(min(M.shape[q],w[-1]+(3 if q==0 else 17)))
        S=np.stack([np.clip(sd(m),-15,15) if m.any() else np.full(m.shape,-15.) for m in M[lo[0]:hi[0],lo[1]:hi[1],lo[2]:hi[2]]==v]).astype('f4')
        for q in range(3):   # one axis after the other: the planes are at right angles
            j=np.clip(o[q]+T[q,ax[q]]*np.arange(shape[ax[q]])-lo[q],-1,S.shape[q]); f=np.floor(j).astype(int); w=(j-f).astype('f4').reshape([-1 if z==q else 1 for z in range(3)]); P=np.pad(S,[(1,2) if z==q else (0,0) for z in range(3)],constant_values=-15); S=np.take(P,f+1,q)*(1-w)+np.take(P,f+2,q)*w
        S=np.moveaxis(S,range(3),ax); m=S>top; L[m]=v; top[m]=S[m]
    return L
def band(rows,L,v,pic):
    """Per row: from the right to the skin's bright line, over it to half its brightness, then on through the dark until it brightens, another structure starts or 2.7 mm are reached."""
    Y=np.arange(min(rows),max(rows)+1); K=range(int(min(a for a,_ in rows.values())),int(max(b for _,b in rows.values()))+1); E=np.zeros((len(K),len(Y),2))
    for n,k in enumerate(K):
        g=gaussian_filter(pic(k),(1,0))
        for m,y in enumerate(Y):
            x=np.flatnonzero(g[y]>60)[-1]; x=x-np.argmax(g[y,x-8:x+1][::-1]); h=g[y,x]*.45
            while g[y,x]>=h: x-=1
            e=x
            while x>e-10 and g[y,x]<h and L[k][y,x] in (0,v): x-=1
            E[n,m]=x+1,e+1
    E=median_filter(E,(3,9,1)); M=np.zeros(L.shape,bool)
    for n,k in enumerate(K):
        for m,y in enumerate(Y):
            if np.interp(y,list(rows),[a for a,_ in rows.values()])<=k<=np.interp(y,list(rows),[b for _,b in rows.values()]): M[k,y,int(E[n,m,0]):int(E[n,m,1])]=True
    return M
def series(key,marks):
    st,sid=key.split('/'); D=json.loads(open(J).read().split('MRI_SERIES=')[1].rstrip(';\n')); x=next(q for q in D[st] if q['id']==sid); d=f'{R}mri/{key}/'; ol=x.get('ol','L'); rd=lambda f:np.asarray(Image.open(d+f+'.webp').convert('L')).copy()
    L=np.stack([rd(f'{ol}{i}') for i in range(x['n'])]); was=L.copy(); G={}
    if isinstance(marks,str): L=recut(D,marks.split()[-1],x); marks=[]; L[[gaussian_filter(rd(str(k)).astype('f4'),4)<3 for k in range(len(L))]]=0   # nothing is outlined where the picture is black
    for ks,v,kind,*a in marks:
        base=kind.rstrip('+!')
        if base=='poly' and isinstance(a[0],dict): K=a[0]; ks=range(min(K),max(K)+1); Z={k:sd(poly(p,L[0].shape)) for k,p in K.items()}
        else: Z=None
        if base in ('from','band'): m=recut(D,a[0],x,v)==v if base=='from' else band(a[0],L,v,lambda k:rd(str(k)).astype('f4')); L[m&(L==0)]=v; continue
        for k in [ks] if isinstance(ks,int) else ks:
            l=L[k]; old=l==v
            if base=='del': l[old]=0; continue
            if base=='cut': l[old&poly(a[0],l.shape)]=0; continue
            if base=='smooth': m=gaussian_filter(old.astype('f4'),a[0])>.5
            elif base=='copy': m=L[a[0]]==v
            elif Z: lo=max(q for q in Z if q<=k); hi=min(q for q in Z if q>=k); w=(k-lo)/max(1,hi-lo); m=(1-w)*Z[lo]+w*Z[hi]>0
            elif base=='poly': m=poly(a[0],l.shape)
            else: G.setdefault(k,rd(str(k)).astype('f4')); m=sam(f'{key}/{k}',G[k],*a)
            if '+' in kind: m|=old
            l[old]=0; l[m if '!' in kind else m&(l==0)]=v
    n=tidy(L,x['ps']**2); ch=[i for i in range(len(L)) if (L[i]!=was[i]).any()]
    if not ch: return print(key,'unchanged')
    if 'try' in sys.argv: new='T'
    else: new=f'L{int(ol[1:-1] or 1)+1 if ol!="L" else 2}-'
    for i,l in enumerate(L): Image.fromarray(l).save(f'{d}{new}{i}.webp',lossless=True,quality=100,method=4)
    best={}
    for i,l in enumerate(L):
        for v,c in zip(*np.unique(l,return_counts=True)):
            if v and c>best.get(int(v),(0,0))[0]: best[int(v)]=(int(c),i)
    if new!='T':
        x['best']={k:v[1] for k,v in sorted(best.items())}; x['ol']=new; x['kb']=sum(os.path.getsize(f'{d}{f}{i}.webp') for f in ('',new) for i in range(x['n']))>>10; open(J,'w').write('// Made by tools/build-mri.py: geometry and size of every series. Teaching text is in data/mri.js.\nconst MRI_SERIES='+json.dumps(D,separators=(',',':'))+';\n')
        for i in range(x['n']): os.remove(f'{d}{ol}{i}.webp')
    print(key,len(ch),'slices changed,',n,'crumbs')
if __name__=='__main__':
    F=runpy.run_path('hand/fix.py')['FIX']; want=[a for a in sys.argv[1:] if a!='try']
    if want==['all']: want=[f'{s}/{x["id"]}' for s,X in json.loads(open(J).read().split('MRI_SERIES=')[1].rstrip(';\n')).items() for x in X if x.get('best') and s not in ('spine-10','spine-11')]   # those two keep the checked outlines of their source
    for w in want: series(w,F.get(w,[]))
