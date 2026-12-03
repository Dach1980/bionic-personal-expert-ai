# 11 — OCR Quality Gate experiment (2026-12-04)

Independent synthetic local experiment under task 07, not PEA runtime integration. Python 3.11.7 ConstructDrawingAI .venv, PIL, numpy, OpenCV available, Tesseract 5.5.3.20260724. No installation/model/inference/app state or production OCR changes. Original PNGs saved in unique permitted TEMP ocr-qg-092mt3fd; retained. Two runs using PowerShell here-string piped to D:/Projects/ConstructDrawingAI/.venv/Scripts/python.exe -B -, both process exit0.

## Fixture and reproducibility
Ground truth 4x4, 16 cells/fixture, 2 blanks, 8 numeric, 3 Cyrillic tokens, 2 Latin IDs and 1 Latin unit:
~~~text
K1 | 160 | 24.5 | 0.008
K2 | 200 | 37.2 | [blank]
ТЕСТ | мм | m | [blank]
К3 | 110 | 0.5 | 0.010
~~~
PIL RGB white 1220x400 scaled, base grid x=[20,280,620,930,1200], y=[20,110,200,290,380], black grid, text at origin+floor(15*scale). Fonts Windows Arial/Times New Roman. DPI metadata nominal, not physical resampling from a scanner. Inset floor(thickness/2)+3. PNG SHA256:
| Variant | Font px, grid px, scale, DPI | SHA256 |
|---|---|---|
| arial-300 | 42,5,1,300 | 227aad4cdce3eaad1ce251b80323a8404e2d3f4fa3f8eadf670d543c75dbfcaf |
| arial-200 | 28,3,.67,200 | 9b92170420480e40d7ed75e4a40f82240c3591f936baafb3d83a769564398531 |
| times-240 | 34,7,.8,240 | ff06e9e210aa898a1f35a3dae791a90d09a27debf7a32fd001b926df3936e3de |

## Method and actual commands
First pass: OCR all 16 cell crops, Tesseract --psm 7, eng for Latin/numbers, rus+eng for Cyrillic field types, timeout10 each; measure raw text stripped. Compute ink ratio mean(gray<128) and counterfactual gate empty if ratio<.001. This first pass did not skip OCR; second pass actually skipped. Initial broad Cyrillic regex accepted false positives; refine using field schema (not case truth); optional numeric slope permits empty, exact allowed unit мм/m, Latin K[0-9]+ and Cyrillic К[0-9]+, Cyrillic word and numeric pattern. No raw substitutions.
Second pass core:
~~~python
k = thickness//2 + 3
box = (xs[j]+k, ys[i]+k, xs[j+1]-k, ys[i+1]-k)
cell = im.crop(box)
ink = float(np.mean(np.asarray(cell.convert('L')) < 128))
raw = None
if ink < .001:
    val = ''
else:
    raw = pytesseract.image_to_string(cell, lang=lang, config='--psm 7', timeout=10).strip()
    val = raw
uncertain = not re.fullmatch(field_pattern, val)
~~~
No OCR performed on blank cells in second pass; raw=None distinct from empty OCR output. Gate leaves nonblank raw unchanged; uncertain values flagged but not silently normalized. Source PNG hash, 1-based row/column and pixel bbox are locators. Schema patterns: integer diameter [0-9]+, decimal lengths, optional decimal slope, exact units, identifier prefix+digits. Word field allows Cyrillic. This is synthetic known-layout test, not blind table localization.

## Actual observations
| Fixture | Baseline exact /16 | Gate exact /16 | Blank FP raw→gate /2 | Blank FN /14 | Numeric exact /8 | Cyrillic exact /3 | Actual gated OCR calls | First / second seconds |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| arial-300 | 12 | 14 | 2→0 | 0 | 8 | 1 | 14 | 1.390 / 1.079 |
| arial-200 | 12 | 14 | 2→0 | 0 | 8 | 1 | 14 | 1.329 / 1.062 |
| times-240 | 12 | 14 | 2→0 | 0 | 8 | 2 | 14 | 1.281 / 1.094 |
| total | 36/48 | 42/48 | 6→0 /6 | 0/42 | 24/24 | 4/9 | 42 vs 48 | 4.000 / 3.235 |

Blank false nonempty 100%→0% of six strictly white blank crops; false empty 0% of 42 nonblank crops. Exact 75%→87.5%; numeric 100%; Cyrillic 44.4%. Timing includes different work per run (first includes render/save, second opens saved image); not a controlled speed benchmark. Gate actually skipped 6 OCR calls. Initial regex allowed some invalid Cyrillic values; strengthened field rules flagged all six remaining incorrect cells on this fixture set, no correct cell flagged, 42 accepted exact /42, coverage87.5%. This is in-sample schema refinement, not validated precision on unseen documents.
| Fixture | Cell | Raw | Truth | Pixel bbox (second pass) |
|---|---|---|---|---|
| arial-300 | R3C2 | ММ | мм | 285,205,615,285 |
| arial-300 | R4C1 | КЗ | К3 | 25,295,275,375 |
| arial-200 | R3C2 | MM (Latin) | мм | 191,138,411,190 |
| arial-200 | R4C1 | КЗ | К3 | 17,198,183,250 |
| times-240 | R1C1 | Kl | K1 | 22,22,218,82 |
| times-240 | R4C1 | КЗ | К3 | 22,238,218,298 |
All 6 blank crops had ink0. Raw OCR invented BC, SO, Se, ee in blanks; no replacements were made for confusables.

Status PARTIAL overall; PASS blank filtering on controlled synthetic fixtures, numeric control PASS, Unicode accuracy insufficient. No evidence for faint/noisy handwritten content, skew, irregular/merged or automatically detected cells, scanned drawings, unseen fonts, arbitrary numeric correctness. Explicit schema validation cannot catch valid-looking wrong numbers. Next use independent unseen noisy/faint samples, preserve uncertainty, never silently turn doubtful values into engineering facts. E1-B unchanged, no deployed OCR PASS.