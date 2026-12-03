# 08 — Office batch results, 2026-12-04
Task 06. New read-only OOXML structural inspection of known synthetic outputs; no repeated baseline creation/CRC/formula-cache tests. No deployed connector invocation. Python 3.11.7 from ConstructDrawingAI .venv, standard zipfile/xml.etree.ElementTree/hashlib; three inspected interpreters (.venv, .venv-ci, global Python) lack docx/openpyxl/pptx. No installs. Microsoft Office opening not independently checked here.

## Actual results
Command: PowerShell here-string piped into D:/Projects/ConstructDrawingAI/.venv/Scripts/python.exe -B -. Read only specifically named synthetic Downloads files with ZipFile, parse word/document.xml, xl/workbook.xml and xl/worksheets/sheet*.xml, count XML elements and package paths; SHA256 on DOCX. exit0. No resaving/recalculation.

| Fixture | New structural observations | Status |
|---|---|---|
| engineering_layout_test.docx (SHA 89eb1800a191c713d724c200aaa743bcfc81aed5d6e2f9b2822d20e4412c710c) | Heading1, 2 ListBullet, Heading2, 2 ListNumber, one bold XML element, 2 sections; margins top/bottom1440 left/right1800 twips, header/footer720; no header/footer/image parts, no tables | PASS evidence of layout output, not mutation APIs; .016s |
| engineering_table_test.docx (SHA 08f4fc47a419dc0e682399ce6ec0d9c26d2a285b4909fa5df77fd55b1ea77016) | 1 table, 3 rows, Heading1, 4 bold elements, 1 section, same margins; no header/footer/image parts | PASS structural observations; <.001s |
| output (3).bin known synthetic XLSX | workbook 0 definedName, 0 externalLinks parts, 0 charts; each of 4 worksheets 0 validation, conditional formatting, autofilter, explicit column definitions, merge cells, drawings | PASS inspection, not proof these operations fail or work; baseline did not request them |

No new Office connector PASS. Existing native creation evidence retained, no substitute implementation for PPTX. Word format/edit not inferred from presence of formatting in generated file. Formula caches already validated in EXCEL-09 and not recalculated. 

## Full operation matrix
Legend R=historical Bionic runtime, N=independent new observation, B=blocked known shared gate or unconfirmed authorized runtime, NT=not tested. All entries from pinned 40-operation catalog in static audit and 04. File-bearing regression blocked by known 422; never repeat identical failures. Direct adapter layer all NT (not executed); potential direct path requires owner authorization and contract confirmation.

| Domain | Operations | R / N / direct admission |
|---|---|---|
| Word | create_document | historical PASS limited, N layout/table structurally inspected, name/MIME FAIL; direct NT |
| Word | get_document_overview, read_document_content | historical FAIL 422; B |
| Word | read_image, add_content_text, edit_content_text, add_image, modify_image, apply_formatting, header_footer, page_margins, page_orientation, comments | NT/B shared gate; layout evidence only |
| Word | delete_document, delete_content_text | NT/B separate destructive consent |
| Excel | create_spreadsheet | historical PASS creation/3 caches, bool fidelity PARTIAL, MIME FAIL; N absence of unrequested advanced elements |
| Excel | read_tab, read_csv, list_tabs_in_spreadsheet, add_tab, edit_spreadsheet, add_content_text, create_chart, filter_tab | NT/B shared gate, schema |
| Excel | delete_spreadsheet, delete_tab, delete_content_cell | NT/B separate destructive consent |
| PowerPoint | create_deck | NT/B authorized request sandbox and exact nested slide schema |
| PowerPoint | add_slide, edit_slides, add_image, modify_image, insert_chart, insert_table, add_shape, read_slides, read_completedeck, read_individualslide, read_image | NT/B shared gate |
| PowerPoint | delete_deck | NT/B separate destructive consent |

16 edit models independently tracked: set_cell, append_rows, rename_sheet, format_cells, merge_cells, unmerge_cells, set_column_width, set_row_height, freeze_panes, add_named_range, delete_named_range, add_data_validation, add_conditional_formatting, set_auto_filter, set_number_format, add_image — all NT/B deployed schema + auth, destructive subset separate approval. Prior creation freeze A2 does not test freeze_panes operation. No atomicity or mutation test executed.

## Runtime admission and one operator diagnostic
Pinned local adapter common.py:83–106 creates TemporaryDirectory per request, but mutates process environment/root globals inside lock; no DB write in inspected wrapper, upstream behavior and deployed identity still need evidence. main.py:52–64 registers POST routes; Dockerfile port8080; local create_deck multipart directory,file_name,slides, optional metadata, slides items schema unconstrained. Actual upstream nested schema not established. No direct internal POST or bypass auth. Existing image digest in 05. Operator can run one read-only inventory command for explicit known kube context, no requests to application, no secrets: 
~~~bash
kubectl --kubeconfig "$HOME/.kube/pea-work-k3d.yaml" --context k3d-k3d-bionic -n bionic-gpt --request-timeout=8s get deployment office-tools doc-engine -o 'custom-columns=NAME:.metadata.name,READY:.status.readyReplicas,IMAGE:.spec.template.spec.containers[*].image'
~~~
This inventory already overlaps preflight and is NOT required to repeat unless deployment changed. Actual next prerequisite is approval of direct service request sandbox interface, with verified upstream schema and no working-state writes. No working container exec/port-forward initiated; no direct endpoint confirmed. A functional operator Bash batch cannot safely be made executable without that interface/schema. Do not guess slide fields or bypass auth. One approval should cover nonpersistent synthetic Office and Xberg requests only after verified contract; separate E1-B consent. Existing 40/16 catalog preserved; no empty plan masquerading as results.