# 13 — OCR holdout validation, 2026-12-04

Task 08. Actual independent experiment, Python 3.11.7 in ConstructDrawingAI .venv, PIL/numpy/OpenCV/Tesseract 5.5.3.20260724, PowerShell here-string piped to python.exe -B -, exit0. No production changes, no dependencies installed. Unique TEMP ocr-holdout-16rnuikb retains originals. Frozen threshold ink<.001 with gray<128, inset thickness//2+3, psm7, same field patterns and languages as report11. No holdout tuning. Identical images/crops for baseline and gated pass, elapsed includes crop/OCR/validation, excludes fixture generation. Known-layout, nominal DPI250, not PEA runtime.

Ground truth (each image 16 cells, 2 blanks, 8 numeric, 3 Cyrillic):
~~~text
K7 | 125 | 12.8 | 0.004
K8 | 315 | 42.1 | [blank]
ПРОБА | мм | m | [blank]
К9 | 90 | 0.7 | 0.002
~~~
PIL L1220x400 white; grid x20,280,620,930,1200; y20,110,200,290,380; grid gray30, text origin+15; rng numpy default_rng(814), additive Gaussian noise, rotation bilinear white fill. Faint special cells R2C3/R4C4 gray190. Residue lines in both blank crops x+12, y+12 to end-12, width3 gray45.
| Fixture | font px / grid px / angle / noise sigma / text gray | PNG SHA256 |
|---|---|---|
| noise | Calibri36/5/0/10/15 | 0051a5600f1a3f9596cf7eaba883035a2e967af937fb7fcffda7cfb4c062feb8 |
| faint | Arial37/5/0/0/115 | 157a91c41bbc7fa2e7518e5dc00ed0ec06249ab5df13f42f61f29084d438064a |
| skew | Times38/5/.8/3/10 | 98f68a9893cd16b9ef3136940d039e2c1ed318176229b78475f4cbfc1fde7e09 |
| grid_residue | Arial35/11/0/2/20 | 162bcf7bcd5c07513a114768318aedd0cd671fceb1309c40f9e1eca72f457767 |

Core:
~~~python
ink=float(np.mean(np.asarray(cell)<128))
raw=None
if mode=='gate' and ink<.001: val=''
else:
    raw=pytesseract.image_to_string(cell,lang=lang,config='--psm 7',timeout=10).strip()
    val=raw
accepted=bool(re.fullmatch(field_pattern,val))
~~~
Fields: Latin K+digits, integer diameter, decimal length, optional decimal slope, Cyrillic word, exact мм and m, Cyrillic К+digits. No normalization. Baseline applies same schema after OCR. Golden truth is used only for scoring.

| Fixture | Exact raw→gate /16 | numeric /8 | Cyrillic /3 | FP /2 | FN /14 | accepted /16 | accepted wrong | rejected correct | calls | seconds |
|---|---|---|---|---|---|---|---|---|---|---|
| noise | 13→14 | 8→8 | 1→1 | 1→0 | 0→0 | 13→14 | 0→0 | 0→0 | 16→14 | 1.265→1.078 |
| faint | 12→12 | 8→6 | 1→1 | 2→0 | 0→2 | 12→13 | 0→1 | 0→0 | 16→12 | 1.235→.922 |
| skew | 11→11 | 8→8 | 1→1 | 2→2 | 0→0 | 11→11 | 0→0 | 0→0 | 16→16 | 1.265→1.297 |
| residue | 12→12 | 8→8 | 1→1 | 2→2 | 0→0 | 12→12 | 0→0 | 0→0 | 16→16 | 1.250→1.234 |
| total | 48→49 /64 | 32→30 /32 | 4→4 /12 | 7→4 /8 | 0→2 /56 | 48→50 /64 | 0→1 | 0→0 | 64→58 | 5.015→4.531 |

Exact 75→76.5625%; numeric 100→93.75%; Cyrillic33.33%; blank FP87.5→50%, FN0→3.57%. Coverage75→78.125%; accepted precision48/48→49/50; uncertainty16→14. Baseline no accepted wrong in this sample; gate accepts a false blank for optional slope. Valid-looking wrong numeric risk remains not ruled out even if regex passes. No claim of speed across real documents.

## Critical evidence (1-based cell, source pixel bbox)
- Faint R2C3 [625,115,925,195] true42.1, raw OCR correct, ink0 due to gray190, gate skipped and returned empty, rejected by required length format.
- Faint R4C4 [935,295,1195,375] true0.002, raw correct, ink0, gate skipped and returned empty, **accepted** by optional slope pattern. Critical false absence.
- Skew blanks R2C4/R3C4 [935,115,1195,195]/[935,205,1195,285], ink .04149/.041394, both raw/gate garbage rejected; skew fixed-coordinate crop overlaps grid.
- Residue blanks R2C4/R3C4 [938,118,1192,192]/[938,208,1192,282], ink .010694, OCR pipe symbol rejected.
- All 4 fixtures R3C2 true мм, OCR MM or ММ; R4C1 true К9, OCR Latin K9. Same field validation rejects errors; no silent translation. Skew R3C3 true m also rejected. Originals preserved, raw and gated recorded in transient tool output; skipped raw=None.

**FAIL for production safety of frozen binary blank gate; PARTIAL as research.** Improvement on easy blanks does not justify silent removal of faint engineering data. Do not deploy threshold as-is. Future independent work: contrast-adaptive blank uncertainty, deskew/grid separation and avoid equating low ink with missing optional value; preserve raw and coordinates; evaluate unseen set separately before selecting threshold. No tuning here. E1-B still gated.