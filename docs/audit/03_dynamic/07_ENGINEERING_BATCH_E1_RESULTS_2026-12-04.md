# 07 — Engineering batch E1 results — 2026-12-04

Task [05](../tasks/05_EXECUTE_INDEPENDENT_ENGINEERING_TESTS_2026-12-04.md). Actual independent execution on Windows, no WSL preflight repeat, no inference/database/container/config/repository changes. Historical preflight [05](05_RUNTIME_PREFLIGHT_RESULTS_2026-12-03.md). E1-A executed with installed dependencies and fresh synthetic files in unique OS temporary directories; retained, not deleted. E1-B blocked. No claim of full Bionic integration.

## E1-A — actual commands and results

Interpreter D:/Projects/ConstructDrawingAI/.venv/Scripts/python.exe Python 3.11.7; PyMuPDF 1.27.2.3, ezdxf 1.4.4, Pydantic 2.13.4, pytest 9.0.3; Pillow/pytesseract present; Tesseract 5.5.3.20260724 eng/rus/osd. Kreuzberg Python module absent in inspected environments. No installations. PYTHONDONTWRITEBYTECODE=1, -B, pytest plugin autoload disabled, cacheprovider disabled, unique --basetemp under TEMP; selected source/test files reviewed for synthetic inputs and no DB/network actions; no broad suite. Local repository HEADs historically recorded in report 05; no checkout/reset. PEA dirty status existing untouched.

Actual PowerShell command (variable names simplified, path values exact):
~~~powershell
$env:PYTHONDONTWRITEBYTECODE='1'
$env:PYTEST_DISABLE_PLUGIN_AUTOLOAD='1'
$env:PYTHONPATH='D:\Projects\ConstructDrawingAI'
$d='D:\Projects\ConstructDrawingAI'
$p="$d\.venv\Scripts\python.exe"
$t=Join-Path $env:TEMP ("e1a-"+[guid]::NewGuid())
New-Item -ItemType Directory -Path $t | Out-Null
& $p -B -m pytest -q -p no:cacheprovider --basetemp "$t\pytest" "$d\tests\test_cir_geometry.py" "$d\tests\test_cir_invariants.py" "$d\tests\test_cir_roundtrip.py" "$d\tests\test_cir_spatial_relations.py" "$d\tests\test_ingest_helpers.py" "$d\tests\test_ingest_formats.py"
~~~
Observed 72 progress dots, 100%, exit 0, 5.407s. Output summary suppressed by pytest quiet configuration, count derived from progress dots, no F/E/s markers. Six files cover geometry, schema invariants, codecs, spatial relations, helper scale/normalization/tiling and synthetic PDF/DXF/IFC/image imports including raster fallback. Not inference or deployed integration. No historical baseline Bionic tests repeated.

Custom batch executed via PowerShell here-string piped to same python.exe -B -, PYTHONPATH includes ConstructDrawingAI and PEA. Imported only cir, ingest, app.processing.adapters.extract_pdf, fitz, ezdxf, Pillow, pytesseract and stdlib. Each named function caught exceptions and printed per-case status/timing; process exit0 does NOT mean all passed.

Fixtures: one page each 612x792 pt, native vector grid x=[40,120,210,300,390], y=[60,90,120,150], three rows header ID/Diameter mm/Length m/Slope, K1 110 or160 /24.5/0.008, K2 200/37.2/blank; vector rectangle (40,220)-(140,270). English labels deliberately used for basic text test; Cyrillic control separate. No real engineering documents. Files 3551 bytes each. SHA256 V1 fc00a68eef76837a55c31882c36f60073186b73b7511b538d83dd2c53f6136bc; V2 81418ba46d7982dec7bd5525b7d0fc1acd8758e61cc0248a4cebedab17320aab. DXF closed rectangle 1000x500, doc.units=4, SHA256 18a01f0b1a2a9fa83c669c4a619fc135cc19445999799b3d02b70d406bd0ab47.

| Test | Actual invocation / assertion | Expected / actual | Status | Seconds |
|---|---|---|---|---:|
| A01 PDF_TABLE | fitz.open(stream, filetype='pdf'); page.find_tables().tables[0].extract() | 1 table per file, 3x4 incl header; all V1 cells exact; V2 diameter160 blank slope; bbox [40,60,390,150] both; complete output rows correct | PASS native library | .031 |
| A02 DETERMINISTIC_COMPARISON | compare extracted cells by row/column; Decimal sum | exactly delta (row1,col1 zero-based) 110→160; total61.7; K2 slope null | PASS deterministic, not agent | .015 |
| A03 PEA_NATIVE_ADAPTER | extract_pdf(v2), verify all numeric tokens, page locators and SHA256 text hashes | 6 fragments (page,text_block); page1; hashes matched; no structured table fragment | PASS text/provenance; PARTIAL table | <.001 |
| A04 OCR_RASTER | render full page dpi300, pytesseract.image_to_string(lang='eng',config='--psm 6',timeout=20) | all seven tokens expected, 0/7 observed | FAIL for gridded page | .563 |
| A05 PDF_VECTOR_CIR | page.get_drawings() re rect; ingest.ingest(V2.pdf, synthetic_owned/commercial), source_bbox match | 100x50 pt rectangle exact; 31 CIR entities; matching bbox | PASS | .016 |
| A06 DXF_CIR | ezdxf.new(), add_lwpolyline closed; ingest.ingest synthetic; source_bbox; JSON roundtrip | units4, width1000mm height500mm, computed rectangle area0.5m², one entity, exact roundtrip | PASS | .015 |

A06 area computed by auditor from rectangle source bbox, not a general takeoff API; no claim of arbitrary polygon area or CAD Craft.

OCR follow-up independent checks via same interpreter (exit0 each): crop table bbox dpi300 psm6 gave garbled text; crop diameter cell psm7 gave empty text. Separate clean raster control PIL RGB1500x400, Arial48, text K1 160 24.5 0.008 / K2 200 37.2 / Cyrillic U+0422 U+0415 U+0421 U+0422; eng+rus psm6. Output exactly ASCII K1 and K2 numeric lines, TECT instead of Cyrillic word (7/7 numeric/ID strings, Cyrillic token false), elapsed .14s. PARTIAL clean OCR; distinction grid vs clean and Cyrillic confusables. No broad accuracy claim. Actual synthetic data only. OCR table segmentation/preprocessing and script quality remain gaps; this is not proof of Tesseract universally failing; PEA OCR enrichment path not separately exercised. 

Counts: 72 selected pytest cases (progress count, exit0); six custom cases with five PASS at their scoped assertions (A03 partial structured-table coverage) and one FAIL; two crop diagnostics and one separate OCR control (partial). No stateful cases. Direct native text/table library capability demonstrated, PEA adapter does NOT emit table fragment on this fixture; bridge investigation warranted. Existing historical damaged-Cyrillic quality problem not closed. Kreuzberg/Xberg POST not attempted: local Python module absent, deployed service readiness alone not proof of permission/non-persistence; WSL agent blocked, no separately established POST contract/consent. BLOCKED. No raw actual project data published.

## E1-B — integration blocked, not executed
| Scope | Status / missing prerequisite |
|---|---|
| CAD Craft T10 | BLOCKED authenticated MCP schema, isolated drawing/session consent |
| RAG Engine T12 | BLOCKED test dataset/DB and tenant authorization; production state untouched |
| Structured Extraction T11 via LLM | BLOCKED isolated session, explicit inference consent, local-only/no fallback evidence |
| Document Comparison via agent | BLOCKED same, deterministic A02 is not agent test |
| PEA authorized interaction | BLOCKED known interactive context gap and no verified test tenant |
| Vision / cron / T17 | existing blockers, no repeat |
No new runtime PASS for Bionic itself. Need one consent for E1-B in confirmed existing isolated test environment, no credentials in chat, no new provisioning. No changes to Qwen3.5-9B. Working PEA 45 entries not reset or modified.

## Conclusion
Native PyMuPDF table extraction and CIR geometry are practical integration candidates. PEA current text adapter preserves source/hash but did not generate table structure; OCR quality gate is essential. Next: establish permitted nonpersistent Xberg processing endpoint and E1-B isolated state, no need to repeat successful test cases. Existing 40 Office/16 Excel/9 CAD/T01–T17 preserved in checklist.