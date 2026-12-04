# 01 — Office remediation gate (research freeze), 2026-12-04
Source [report12](../03_dynamic/12_OFFICE_XBERG_FUNCTIONAL_RESULTS_2026-12-04.md), checkpoint b14e0803d88e07ef9273bc4d1328bf69b76dbbef. Task10 explicitly defers fixes; no code/deployment changes or repeated diagnosis.
| Issue | Evidence / status | Regression gate after approved isolated remediation |
|---|---|---|
| P0 upload mapping | deployed FastAPI UploadFile check rejects actual Starlette upload; no file/absolute path/bytes | parser and actual adapter correct bytes/path, safe filenames/multipart distinct files |
| P0 scalar dispatch | deployed helper returns str, call_operation unconditional model_validate; historical 422 | Pydantic vs kwargs invocation, actual signatures, invalid input explicit errors |
| P0 Bionic file alias | historical file_path/422, direct service also fails | direct service first then authorized Bionic end-to-end actual file alias |
| P1 output identity | files[-1] source risk not reproduced | explicit result name/path; uploaded source and other binaries never substituted; concurrent isolation |
| P0 MIME/semantic errors | genuine create_deck 34815 bytes but generic MIME; four HTTP200 JSON errors | correct MIME/filename/signature, semantic failure not success, no BadZipFile from JSON |
| P0 artifact versions | historical upsert replaces registration, physical earlier bytes retained | immutable IDs and historical links, hashes, owner scope |
| P0 Excel recalc | prior cache baseline passed, false success candidate | separately verify values/caches and error reporting; no external links, preserve types |
9 direct POST 1 creation PASS (MIME PARTIAL), 8 FAIL (4 HTTP422, 4 HTTP200 semantic path errors). Do not attribute all 422 to scalar issue. Freeze remaining file-dependent Office calls until remediation approved; no repeat failed tests. Reopen T03 representative upload+read, then T04/T05/T06/T07 (40 Office, 16 Excel, 14 PPTX edit models; destructive operations separate disposable consent). T17 after P0. No repair planned in live containers. Other independent Xberg/CAD/RAG/agent research continues.