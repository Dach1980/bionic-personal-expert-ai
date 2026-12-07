# 14 — Xberg extraction results, 2026-12-04

Task 10. Operator executed previously supplied XBERG10 batch via WSL, known kubeconfig/context k3d-k3d-bionic, namespace bionic-gpt, office-tools pod as approved internal request client, POST http://doc-engine:8000/extract, binary multipart part files filename and application/pdf, no redirects/proxy, 1MiB input/2MiB response, timeout60 per call. Contract derived from crates/rag-engine/src/kreuzberg_api.rs:61–75. Explicit prior owner consent for nonpersistent synthetic requests. Script checks deployed Xberg digest suffix d43f4246d42843eb99efb45c0df3f5f0b28bd597af686572253a8c3e9139260d; operator provided output starts at fixture result and does not include image-match line, so actual digest match not independently recorded in submitted excerpt (historical 05 Xberg1.0.14). Input hashes match generated fixtures. fixture_exit=0, xberg_batch_exit=0, DONE synthetic extraction only. No inference, indexing, production writes or config changes reported.

## Ground truth
One-page synthetic table, same content native Arial PDF and raster image-only 300dpi counterpart:
| Система | Диаметр | Длина | Уклон |
|---|---:|---:|---:|
| К1 | 160 | 24.5 | 0.008 |
| К2 | 200 | 37.2 | [blank] |

| Fixture | Input SHA256 | Response SHA256 | HTTP / seconds |
|---|---|---|---|
| native.pdf | 1c022797c0ff3ae3a1a4bfa890b6d23ba31ecd8732d1d78f7c065d0a7656e125 | de4395f2b00de63e6d76d9a42c293984283635edf27f179d8129839ee8fe4dc7 | 200 / .806 |
| raster.pdf | 12a81e1373cbf95a185c102be1574429e2539b5577cd1e5146122fc88f49f91c | 887819efdc59ab71a4137275019f60f909be4ecbd450c6ddf71ee93ac626870d | 200 / 5.949 |

## Results
Native: result_count1, content exact Cyrillic headers and K1/K2 (Cyrillic К), 7/7 checked tokens. tables contains one genuine cells array 3x4 including headers, all 12/12 cells exact including blank last slope, Markdown representation also present. page_number=1, bounding_box x0=40,y0=642,x1=430,y1=732. Original PyMuPDF drawing grid x40–430,y60–150 on height792, consistent with bottom-origin y transformation (792−150=642,792−60=732); convention inferred, not formally verified for rotated pages. PASS for native actual Xberg direct service on this synthetic sample. Not Bionic E2E or general PDF accuracy.

Raster: result_count1, content "Cuctema Ovametp Oinuna YKNOH\nK1 160 24.5 0.008\nK2 200 37.2"; all five numeric tokens preserved but both Cyrillic identifiers false (Latin K), 0/4 exact Cyrillic header words, 5/7 checked tokens; tables=[]; no structured cells or blank-cell provenance, no table bbox. Result keys include pages but actual page values not emitted. PARTIAL text/numeric, FAIL structured table and Unicode on fixture. Cannot infer missing slope from absence in plain text with same confidence as verified blank cell.

Both responses contain content/counts/extraction_method/metadata/mime_type/quality_score/tables, raster also pages. Metadata keys additional, extraction_duration_ms, format, ocr_used, output_format; actual values not emitted. Do not claim engine OCR settings, quality_score or extraction_method values. Raster 7.38x elapsed native (single observations, not benchmark).
No repetitions of historical PyMuPDF tests. Native Xberg structured tables now directly proven; previous TABLE-01 yielded no cells in Bionic connector scenario, not contradictory: different inputs/route. Current RAG client consumes content only, discarding returned table cells and bbox at deserialization; preservation must be designed separately. OCR frozen gate unsafe per report13; do not tune here. Next independent Xberg /chunk contract from existing client (text, chunker_type markdown, config max_characters/overlap/trim), bounded synthetic call; CAD/RAG stateful and authorized tools/list still gated. No changes to software or working data.

## Task 11 checkpoint — `/chunk` operator call, 2026-12-07
Operator ran the previously supplied bounded synthetic `POST http://doc-engine:8000/chunk` via the established WSL/Kubernetes service interface. Submitted output: `HTTP_FAIL: 404` and `DONE: Xberg chunk diagnostic`. Request used JSON `text` with Cyrillic K1/K2, `chunker_type=markdown`, `config={max_characters:100, overlap:10, trim:true}`; no indexing, inference or DB write requested. Actual chunks: none returned; chunk count/coverage/provenance **NOT TESTED**. HTTPError handler emitted status only; response body, headers and deployed route table were not captured, so this establishes only that this exact URL/method was unavailable to this caller, not whether chunking is absent globally, renamed, or exposed elsewhere. Prior native/raster `/extract` results remain valid and independent. Do not retry unchanged endpoint; inspect the deployed public route contract read-only before another functional request. This output does not include an exit code, digest or timing.
