# kn3d.py prep: hand/knsag4.npy of the second volunteer. kn3d.py vol name study: writes the traced sagittal map as a volume, so that the coronal and axial cuts can read it
import sys,os,importlib.util,numpy as np
A=sys.argv[1:]; R='.'; sys.argv=['x',R,'none']
s=importlib.util.spec_from_file_location('b',__import__('pathlib').Path(__file__).resolve().parents[2]/'build-mri.py'); b=importlib.util.module_from_spec(s); s.loader.exec_module(b)
B={'knsag':('S2_w1_SagDESS_bilat_RIGHT',[34,106]),'knsag4':('S5_w1_SagDESS_bilat_RIGHT',[42,120])}; n='knsag4' if A[0]=='prep' else A[1]; f,x=B[n]
a,r,c,P,ps,t,L=b.from_volume('nii',f'raw/qdess/{f}_echo0.nii.gz','sag',{'own':1,'box':[*x,0,512,0,512]})
if A[0]=='prep':
    lo,hi=np.percentile(a[::2,::2,::2],(.05,99.7)); g=(np.clip((a-lo)/(hi-lo),0,1)**.8*255).round().astype('u1'); np.save(f'hand/{n}.npy',g); print(g.shape,ps)
    print('same way as the first knee?'); 
else:
    import nibabel as nib
    S=np.load(f'hand/{n}_seg.npy'); assert S.shape==a.shape; M=np.eye(4); M[:3,0]=r*ps; M[:3,1]=c*ps; M[:3,2]=P[1]-P[0]; M[:3,3]=P[0]
    d=f'seg/out2/{n}/step2_output'; os.makedirs(d,exist_ok=True); nib.save(nib.Nifti1Image(S.transpose(2,1,0),np.diag([-1,-1,1,1])@M),f'{d}/{n}.nii.gz'); print('ok')
