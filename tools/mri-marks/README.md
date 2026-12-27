# Marks behind the MRI outlines

`tools/build-mri.py SRC OUT study...` cuts the slices and the outlines from a work folder `SRC`. The scans and the model results in that folder are too large for this repository. Everything written by hand is here.

- `hand/<name>.py`: marks for one series, in its pixel grid. `spx.py` holds the marks on the spine volumes
- `code/`: run from the work folder, with `hand/` copied into it

To correct one edge of a knee, shoulder, ankle or foot outline:

1. Download the scan named under Study in the app into `raw/`, on the path that `STUDIES` in `tools/build-mri.py` gives.
2. `prep.py` makes `hand/<name>.npy` (second knee: `kn3d.py prep`). `grid.py` shows its slices with a coordinate grid.
3. Change the marks and run `trace.py <name>` (needs the SAM 2.1 large model in `seg/w/`). For the two volunteer knees, then `axadd.py <name>` and `kn3d.py vol <name>`.

Spine: `dcm2seg.py` writes the scans to `seg/in/`. TotalSpineSeg gives bones, discs, canal and cord in `seg/out2/`, `mr850.py` (TotalSegmentator MRI, Apache 2.0) gives muscles and vessels, `ex.py <name>` adds the marks in `hand/spx.py`. `vg.py` shows a volume with a grid.

Then give the series a new id in `tools/build-mri.py`, because published pictures keep their names, and look at the result with `lo.py`.

Reference knee: its outlines come from the atlas authors. Only the lateral meniscus is ours: change `hand/kn1.py` and run `kn1.py`.
