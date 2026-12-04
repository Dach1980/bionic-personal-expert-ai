# 12 — Office/Xberg functional results, 2026-12-04

Task 09, explicit owner consent for nonpersistent synthetic POSTs. Operator executed AUDIT09 in known WSL context k3d-k3d-bionic, namespace bionic-gpt, office-tools-6c6795cbcb-69q25, imageID suffix sha256:631c26b1ae7d7964f62c0cd5783d7bcff5d5a921cb3350e7d137799e23e3cb42 verified OFFICE_IMAGE_MATCH=yes. Direct service (loopback :8080 within pod), not Bionic E2E. Script used kubectl exec -i pod -- python -B -, timeout240, urllib multipart, no redirects/proxy, request/response limit2MiB, timeout20, actual deployed OpenAPI required fields/binary format. In-memory synthetic files only. Operator output batch_exit=0, DONE no DB writes/inference/deletion; exit0 does not mean functional success.

## Actual calls
| Operation | Exact synthetic request | Observed | Functional status |
|---|---|---|---|
| presentations/create_deck | directory=/audit, file_name=audit09.pptx, slides title + title_only, Cyrillic titles/subtitle, notes, other fields null, metadata null | HTTP200, 34815 bytes, filename attachment audit09.pptx, MIME application/octet-stream, .518s | PASS genuine PPTX CRC, XML, two titles in order; PARTIAL MIME; notes not verified |
| presentations/read_completedeck | file_path binary audit09.pptx | HTTP422 | FAIL |
| presentations/read_individualslide | same binary, slide_index=0 | HTTP422 | FAIL |
| presentations/edit_slides | same binary, operations update_slide_title index0 title Инженерный аудит V2, metadata null | HTTP422 | FAIL; discriminator not accepted independently |
| spreadsheets/list_tabs_in_spreadsheet | file_path binary audit09.xlsx | HTTP422 | FAIL |
| spreadsheets/read_tab | same binary, tab_index0, A1:C4, include_formulas true, max_rows10,max_cols10 | HTTP200 JSON result File path must start with /, .015s | FAIL |
| spreadsheets/edit_spreadsheet | same binary; set_cell D2=7, set_column_width B20, set_row_height row1=24, freeze_panes A2, set_number_format B2:B3 0.00 | HTTP200 JSON 40 bytes same error, .029s; binary validation BadZipFile | FAIL; 5 discriminators not functionally evaluated |
| spreadsheets/read_csv | binary audit09.csv, UTF-8 comma header row_limit10 | HTTP200 same JSON error, .014s | FAIL |
| documents/read_document_content | binary audit09.docx, page_index0 | HTTP200 same JSON error, .035s | FAIL |

PPTX SHA256 b28b3b38e0a04f4b208659075c42cbdd487e46d7dead78698d26c161cf1bb7ba. XML texts slide1 Инженерный аудит / Синтетический документ; slide2 Проверка К1 и К2. ZIP testzip None and ppt/presentation.xml present. Notes and visual rendering not verified; not claim table creation. Actual generic MIME despite correct attachment filename. JSON error response SHA256 371782276fe8329bd2c3cfae2239e60d333480927fec017badd571c360eb432e, application/json, 40 bytes, null filename, same four calls. BadZipFile is auditor attempting to parse JSON as XLSX, not corrupt XLSX emitted. 9 direct functional POSTs: 1 creation PASS with MIME PARTIAL, 8 semantic/HTTP FAIL; no additional operation PASS. Synthetic XLSX rows ID/Length/OK, A24.5 true, B37.2 false, C blank true; CSV ID,Length/A24.5/B37.2/C blank; DOCX two paragraphs Инженерный документ К1, Длина 24.5 м. No working data.

## Xberg
GET doc-engine:8000/openapi.json revealed POST /extract requestBody content multipart/form-data empty schema; no confirmed deployed binary field contract or nonpersistence. POST correctly BLOCKED, no extraction PASS. Existing Bionic spec suggests files but cannot resolve actual live schema alone.

## Shared defect hypothesis and next step
All file-bearing calls failed at direct service layer, so known Bionic alias issue is not the only possible defect. Local adapter server/common.py _form_payload uses isinstance(value, UploadFile) imported from fastapi, but actual Starlette parser may return starlette.datastructures.UploadFile, leading to stringification instead of saving/upload mapping. Hypothesis only pending deployed type evidence; also _model_from_signature assumes first annotation is Pydantic, known historical str.model_validate. 422 body not captured this run, do not attribute every error to same root. Capture only read-only source/import identity and isolated in-memory parser type test; no repeated failed POSTs or source changes. Other 31 top-level operations retain prior statuses, 16 Excel and 14 PPTX edit models not individually passed; all file-dependent tests gated pending resolution. CAD/RAG/LLM/PEA E1-B separately gated. No changes to working settings, DB, containers or model.

## Multipart parser diagnostic — 2026-12-04
Operator executed isolated Python -B subprocess in office-tools-6c6795cbcb-69q25 via kubectl exec -i, known context k3d-k3d-bionic, namespace bionic-gpt. Synthetic multipart file audit09.txt, bytes "synthetic audit"; no service POST, no DB/inference/config changes. Actual output:
~~~text
fastapi_version: 0.141.1
starlette_version: 1.6.0
starlette_object_is_fastapi_upload: False
multipart_type: starlette.datastructures UploadFile
is_fastapi_upload: False
is_starlette_upload: True
filename_correct: True
payload_correct: True
DONE: isolated parser diagnostic
~~~
PASS diagnostic, confirmed installed parser emits Starlette UploadFile that fails FastAPI UploadFile isinstance. This directly supports the previously inspected local common.py:55–65 defect (FastAPI class check followed by stringification), but deployed common.py implementation still needs exact verification; cannot yet attribute every 422 to this defect. P0 fix candidate: check Starlette base class (covers FastAPI subclass), verify upload bytes and absolute virtual path, regression for file-bearing operations. Independent second issue: _model_from_signature first annotation assumed Pydantic; not resolved by parser experiment. Do not patch deployed instance or repeat failed POSTs. Next one read-only deployed source + isolated _form_payload reproduction; then define regression based on actual payload. No new Office functional PASS.

## Deployed adapter reproduction — 2026-12-04
Operator executed the previously supplied isolated Python -B diagnostic via kubectl exec -i office-tools-6c6795cbcb-69q25, context k3d-k3d-bionic, namespace bionic-gpt, timeout20. Imported actual server.common._form_payload; SyntheticRequest.form returns Starlette FormData with UploadFile(io.BytesIO(b"synthetic audit"), filename="probe.txt"), unique TemporaryDirectory. No HTTP POST, no production changes. Actual inspect.getsource confirms deployed function uses isinstance(value, UploadFile), writes target bytes and maps /filename only on true; else _json_or_value(str(value)). Actual:
~~~text
mapped_type: str
absolute_virtual_path: False
uploaded_file_exists: False
bytes_correct: False
DONE: isolated adapter diagnostic
~~~
Diagnostic PASS, defect FAIL reproduced on deployed adapter. Together with installed parser diagnostic (FastAPI0.141.1/Starlette1.6.0), confirms shared multipart upload mapping failure, explains semantic path errors in four direct calls. Exact identity of deployed global UploadFile can be checked with _form_payload.__globals__ if needed; no claim this alone explains every HTTP422. P0 F06: use Starlette UploadFile base type, preserve byte content, absolute virtual path, validate safe filenames and multi-file collisions, separately verify signature dispatch. Proposed isolated regression must check parser object, source bytes, mapped path, malformed filename, independent multipart fields, no output substitution. No code patch/deployment authorized under research mandate. Next inspect signature dispatch on actual relevant functions in independent process, or proceed to separately authorized remediation; do not rerun failed functional suite unchanged. Xberg blocked pending actual contract.

## Deployed signature diagnostic — 2026-12-04
Operator ran isolated Python -B via previously specified kubectl exec in Office pod. Actual deployed _form_payload global UploadFile module fastapi.datastructures, class UploadFile; closes type identity question. Actual _model_from_signature returns first parameter annotation without validating its type. Synthetic BaseModel annotation TestInput detected with has_model_validate=True; scalar str annotation detected with has_model_validate=False. DONE. Diagnostic PASS; dispatch defect confirmed for scalar annotations when paired with common.py call_operation assumption model_type.model_validate(payload) (local source previously inspected). Historical overview 422 str.model_validate is consistent; not proof every 422 shares this cause. Next: in isolated process inspect actual deployed call_operation and target callable signatures, without invoking operations or modifying code. P0 F06 now two distinct confirmed mechanisms: upload class mismatch and scalar annotation handling; design separate regression tests. No new functional POST or production changes.

## Deployed dispatch inspection — 2026-12-04
Operator supplied actual inspect.getsource(call_operation) and _model_from_signature from Office pod, DONE read-only. Confirmed: per-request TemporaryDirectory, payload via _form_payload, _CALL_LOCK around root/module loading and call; model_type = _model_from_signature(function); if non-None, unconditionally model_type.model_validate(payload) then function(argument); else function(**payload); exceptions wrapped HTTP422. Helper returns first annotation without BaseModel check. Together with prior isolated str detection (has_model_validate=False), this proves incompatible scalar dispatch in deployed code; historical str.model_validate 422 consistent. Actual per-operation signatures not inspected in this invocation; do not attribute all four 422 specifically to scalar dispatch. Two systemic P0 adapter defects confirmed. Additional observed source risk: files[-1] from root.rglob selects arbitrary last file, not explicitly returned artifact; may return uploaded input/incorrect file, especially multi-file operations; not runtime-reproduced. Root globals and lock require concurrency regression. No functional call, no code/config changes. Research gate: stop repeated diagnostics for the two proven mechanisms; seek separate approval for isolated branch remediation and regression (Starlette base class, safe model vs kwargs dispatch, explicit output selection/identity, semantic error status/MIME, tests). Xberg/CAD/RAG remain independent outstanding research; no new functional PASS.