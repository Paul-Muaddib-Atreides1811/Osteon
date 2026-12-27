# mr850.py name... : the open TotalSegmentator MR models (Apache 2.0): back muscles, psoas, large vessels, kidneys. Writes seg/mr/<name>.nii.gz on the grid of the scan, in the app's numbers
import sys,glob,time,torch,numpy as np,nibabel as nib
from nibabel.processing import resample_to_output,resample_from_to
torch.jit.script=getattr(torch.jit,'script',lambda m:m); torch.set_num_threads(4)
from nnunetv2.inference.predict_from_raw_data import nnUNetPredictor
M={850:{23:113,24:114,2:123,3:123,12:122,26:124,27:124,28:125,29:125},851:{17:112,18:112,19:111,20:111}}
P={}
for d in M:
    f=glob.glob(f'seg/w850/Dataset{d}*/nnUNet*')[0]; p=P[d]=nnUNetPredictor(tile_step_size=.6,use_gaussian=True,use_mirroring=False,perform_everything_on_device=False,device=torch.device('cpu'),allow_tqdm=False)
    try: p.initialize_from_trained_model_folder(f,use_folds=(0,),checkpoint_name='checkpoint_final.pth')
    except Exception as e:
        c=torch.load(f'{f}/fold_0/checkpoint_final.pth',map_location='cpu',weights_only=False); print(c['trainer_name'],repr(e)[:100]); c['trainer_name']='nnUNetTrainer'; torch.save(c,f'{f}/fold_0/checkpoint_final.pth'); p.initialize_from_trained_model_folder(f,use_folds=(0,),checkpoint_name='checkpoint_final.pth')
for n in sys.argv[1:]:
    t=time.time(); src=nib.load(f'seg/in/{n}.nii.gz'); r=resample_to_output(nib.as_closest_canonical(src),(1.5,)*3,order=1); x=np.asarray(r.dataobj).astype('f4'); o=np.zeros(x.shape,'u1')
    for d,p in P.items():
        s=p.predict_single_npy_array(x.transpose(2,1,0)[None],{'spacing':[1.5]*3},None,None,False).transpose(2,1,0)
        for a,b in M[d].items(): o[(s==a)&(o==0)]=b
    nib.save(resample_from_to(nib.Nifti1Image(o,r.affine),src,order=0),f'seg/mr/{n}.nii.gz'); print(n,round(time.time()-t),'s',{int(a):int(b) for a,b in zip(*np.unique(o,return_counts=True))},flush=True)
