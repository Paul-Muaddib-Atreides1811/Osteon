# Osteon

**Open:** https://paul-muaddib-atreides1811.github.io/Osteon/

3D orthopaedic anatomy atlas and trainer. Runs in the browser, installs to the home screen or Dock, and works offline.

- Mac (Safari): File, Add to Dock. iPhone and iPad (Safari): Share, Add to Home Screen.
- Progress, notes and plates stay on the device. Sync is optional and uses a separate private repository. Its token is stored in the browser without encryption, so it should open only that repository. Details: `SYNC.md` on the `source` branch.
- This repository holds only the app: no books, no book pages, no personal data.

3D models: Z-Anatomy (CC BY-SA 4.0), derived from BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan). They were cut down, mirrored, simplified, recoloured and partly renamed. The files in `models/` are shared under CC BY-SA 4.0. X-rays and scans in `images/` come from open-access articles in PubMed Central; authors, DOI, licence and changes are listed in `data/pictures.js` and under each picture. Some allow non-commercial use only. three.js (MIT), pdf.js (Apache 2.0) and Geist (OFL) keep their own licences, included beside the files.

MRI slices in `mri/` come from the SPL Knee Atlas (3D Slicer licence, `mri/SPL-LICENSE.txt`), The Cancer Imaging Archive through NCI Imaging Data Commons (CC BY 3.0 and 4.0), OpenNeuro (CC0), the SPIDER lumbar dataset (CC BY 4.0), healthy knees by Barbieri et al. and hospital scans from the TotalSegmentator MRI dataset (all CC BY 4.0, on Zenodo). They were converted to 8-bit pictures; sources per study are in `data/mri.js`. Outlines in the normal studies were traced for this app with SAM 2.1 (Apache 2.0) from marks set by hand, and in the spine with TotalSpineSeg (LGPL 3.0). They were checked by eye, not by a radiologist. dicomParser (MIT) reads files you open yourself.

For study only. It does not replace clinical judgement or local protocols.

The source, build script and checks are on the `source` branch. This branch is the built app.
