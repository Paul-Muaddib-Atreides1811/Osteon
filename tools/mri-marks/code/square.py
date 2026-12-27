# square.py name : a scan with a skewed grid, for the models. First run: seg/in/<name>q.nii.gz, the same voxels on a square grid. Run again after the models have done <name>q: their results as <name>, on the scan's own grid
import sys,os,numpy as np,nibabel as nib
n=sys.argv[1]; im=nib.as_closest_canonical(nib.load(f'seg/in/{n}.nii.gz')); q=f'seg/in/{n}q.nii.gz'
if not os.path.exists(q): A=np.diag([*im.header.get_zooms()[:3],1]); A[:3,3]=im.affine[:3,3]; nib.save(nib.Nifti1Image(np.asarray(im.dataobj),A),q); sys.exit()
for a,b in ((f'seg/out2/{n}q/step2_output/{n}q.nii.gz',f'seg/out2/{n}/step2_output/{n}.nii.gz'),(f'seg/mr/{n}q.nii.gz',f'seg/mr/{n}.nii.gz')):
    r=nib.load(a); assert r.shape==im.shape and np.allclose(r.affine,nib.load(q).affine,atol=1e-3); os.makedirs(os.path.dirname(b),exist_ok=True); nib.save(nib.Nifti1Image(np.asarray(r.dataobj).astype('u1'),im.affine),b); print(b)
