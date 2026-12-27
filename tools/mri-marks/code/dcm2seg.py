# the DICOM and volunteer series of spine-1 and spine-4 as plain volumes for the outline model (geometry only)
import sys,importlib.util,numpy as np,nibabel as nib
sys.argv=['x','.','none']
s=importlib.util.spec_from_file_location('b',__import__('pathlib').Path(__file__).resolve().parents[2]/'build-mri.py'); b=importlib.util.module_from_spec(s); s.loader.exec_module(b)
for st in ('spine-1','spine-4'):
    for sid,seq,plane,(kind,where),o in b.STUDIES[st]:
        sid=sid.split('-name')[0]
        if st=='spine-1' and sid in('cor-t1','ax-t1'): continue
        a,r,c,P,ps,tec,L=b.from_dicom(where,plane) if kind=='dcm' else b.from_volume(kind,where,plane,o)
        A=np.eye(4); A[:3,0]=r*ps; A[:3,1]=c*ps; A[:3,2]=(P[-1]-P[0])/(len(P)-1); A[:3,3]=P[0]; A=np.diag([-1,-1,1,1])@A
        nib.save(nib.Nifti1Image(np.transpose(a,(2,1,0)).astype('f4'),A),f'seg/in/{st}_{sid}.nii.gz'); print(st,sid,a.shape)
