# grid.py name out.png scale x0,y0,x1,y1 cols slice... : slices cropped, enlarged, with a coordinate grid every 20 or 50 points; outlines if hand/<name>_seg.npy exists and 'seg' is given
import sys,numpy as np
from PIL import Image,ImageDraw
n,out,sc,box,cols=sys.argv[1],sys.argv[2],float(sys.argv[3]),[int(v) for v in sys.argv[4].split(',')],int(sys.argv[5]); a=np.load(f'hand/{n}.npy'); S=sys.argv[6:]; seg=np.load(f'hand/{n}_seg.npy') if 'seg' in S else None; S=[int(s) for s in S if s!='seg']
x0,y0,x1,y1=box; W=int((x1-x0)*sc); H=int((y1-y0)*sc); M=Image.new('RGB',(cols*W,-(-len(S)//cols)*H)); step=50 if (x1-x0)*1>320 else 20
PAL=[(255,80,80),(80,220,120),(90,160,255),(255,210,70),(220,120,255),(80,230,230),(255,150,60),(255,130,190),(170,230,60),(150,150,255),(240,240,240),(200,160,110)]
for i,k in enumerate(S):
    im=Image.fromarray(a[k,y0:y1,x0:x1]).resize((W,H),Image.BICUBIC).convert('RGB'); d=ImageDraw.Draw(im)
    if seg is None:
        for x in range(-(-x0//step)*step,x1,step): X=(x-x0)*sc; d.line([(X,0),(X,H)],fill=(0,110,160)); d.text((X+1,H-11),str(x),fill=(255,220,0))
        for y in range(-(-y0//step)*step,y1,step): Y=(y-y0)*sc; d.line([(0,Y),(W,Y)],fill=(0,110,160)); d.text((1,Y+1),str(y),fill=(255,220,0))
    else:
        for l in np.unique(seg[k])[1:]:
            m=np.array(Image.fromarray(((seg[k]==l)[y0:y1,x0:x1]*255).astype('u1')).resize((W,H),Image.BILINEAR))>127
            e=m&~(np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1)); z=np.array(im); z[e]=PAL[int(l)%12]; im=Image.fromarray(z); d=ImageDraw.Draw(im); yy,xx=np.where(m)
            if len(xx)>30: d.text((xx.mean()-6,yy.mean()-5),str(l),fill=PAL[int(l)%12],stroke_width=1,stroke_fill=(0,0,0))
    d.text((W-30,2),f'#{k}',fill=(255,255,255)); d.rectangle([0,0,W-1,H-1],outline=(90,90,90)); M.paste(im,((i%cols)*W,(i//cols)*H))
M.save(out); print(M.size)
