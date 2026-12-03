# 09 — Engineering follow-up results, 2026-12-04
Task 06. New independent tests only; no repeat of previous 72, PDF delta or rectangle baseline. No app/container/DB/model changes. Python 3.11.7, ConstructDrawingAI .venv, pytest9.0.3; Tesseract5.5.3.20260724, Pillow, OpenCV/numpy installed. Synthetic fixtures only. 
## Actual test suite
Reviewed selected tests for synthetic fixtures, no DB/network state; connectivity training uses local synthetic arrays and temp scoreboard; no model download. PowerShell:
~~~powershell
$d='D:\Projects\ConstructDrawingAI'
$env:PYTHONDONTWRITEBYTECODE='1'
$env:PYTEST_DISABLE_PLUGIN_AUTOLOAD='1'
$env:PYTHONPATH=$d
$t=Join-Path $env:TEMP ("e1follow-"+[guid]::NewGuid())
New-Item -ItemType Directory $t | Out-Null
& "$d\.venv\Scripts\python.exe" -B -m pytest -o addopts= -q -p no:cacheprovider --basetemp "$t\pytest" "$d\tests\test_vk_analyzer.py" "$d\tests\test_takeoff.py" "$d\tests\test_grounding.py" "$d\tests\test_spatial_relation_builder.py"
~~~
Second invocation same flags unique temp e1connect-* with test_perception_connectivity.py only.
| Batch | Result | Pytest time | wall | exit |
|---|---|---:|---:|---:|
| VK 11, takeoff9, grounding3, spatial relations7 | 30 passed, 0 failed/skipped reported | .16s | .559s | 0 |
| connectivity7 | 7 passed, 0 failed/skipped reported | 28.01s | 30.667s | 0 |
37 new cases; actual source assertions include evidence-linked VK text candidates, rejection of unlabeled geometry inference, idempotence, explicit spatial relationships, ontology grounding known/unknown, count/linear/area takeoff, source evidence, scale conversion: .25 normalized area x100x100 ft =2500 ft²; triangle (0,0),(1,0),(0,1) on 10x10m sheet area50m² rather than bbox100. Connectivity orientation/candidate pairs, synthetic separable training, oracle graph AP=1 on synthetic scoreboard; real_validated=False. No proof of real raster detector or general production accuracy.

## New OCR experiment
Python -B here-string piped to same interpreter; PIL Image.new RGB1220x400 white, Arial42, grid xs=[20,280,620,930,1200], ys=[20,110,200,290,380], 5px black lines; text at cell origin+15. PNG bytes SHA256 b4fb2d20c711daf1c8b9e542976edaf105208b79f2c673a38e42084bd4c462d7. Ground truth:
ID | Diameter mm | Length m | Slope
K1 | 160 | 24.5 | 0.008
K2 | 200 | 37.2 | blank
ТЕСТ | мм | m | blank
9 tokens exact Unicode: K1,160,24.5,0.008,K2,200,37.2,ТЕСТ,мм.
Methods: pytesseract.image_to_string timeout15, eng+rus psm6 whole image; grayscale invert, cv2 morphology open horizontal kernel100x1 and vertical1x70, subtract OR masks then invert, same OCR; cell crops inset8 pixels, psm7 timeout10 each, eng for first3 rows, rus+eng for last. No production defaults changed.
| Variant | Actual | Status | seconds |
|---|---|---|---:|
| grid psm6 (new synthetic baseline) | 0/9 tokens, garbled text | FAIL | .188 |
| line mask psm6 | 7/9 numeric/ID tokens; TECT and MM in Latin not Cyrillic; rows readable but empty cells not proven | PARTIAL | .359 |
| 16 cell crops psm7 | 12/16 exact; all first row and K1 correct; K2 blank→Oo; Cyrillic ТЕСТ correct, мм→ММ, Latin m→Cyrillic т, blank→и | PARTIAL | 1.235 |
Process exit0; not all tests PASS. Grid removal restored numeric tokens, segmentation improved Cyrillic word but introduces false values in blank cells and script confusion. Need blank detection and Unicode-aware validation, preserve raw/canonical evidence; do not infer absent slopes. No PEA OCR integration PASS.

Kreuzberg actual deployed extract remains BLOCKED no authorized nonpersistent endpoint/contract consent. CAD/RAG/LLM comparison/extraction/PEA integration BLOCKED separate isolated test state and authenticated runtime, no local inference. E1-A follow-up complete in available scope, no repeat prior PASS. T17 remains gated. No changes to 45 PEA entries, containers, model or settings.