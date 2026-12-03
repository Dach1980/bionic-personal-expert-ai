# 10 — Service runtime batch results, 2026-12-04
Operator supplied output of AUDIT07 from task 07. No functional POST/inference executed.
## Evidence
- kubectl auth can-i create pods/exec: yes, exit0; confirms operator RBAC, not agent access or permission to bypass application authorization.
- kubectl get svc office-tools doc-engine cad-craft: exit0; office-tools 8080→8080, doc-engine 8000→8000, cad-craft 8080→8080.
- kubectl exec office-tools-6c6795cbcb-69q25 -- python -B -c (read JSON under /app/openapi, bounded 20 files/2MB): exit0. Actual deployed schemas documents.openapi.json, presentations.openapi.json, spreadsheets.openapi.json.
- Historical Office image digest from 05: sha256:631c26b1ae7d7964f62c0cd5783d7bcff5d5a921cb3350e7d137799e23e3cb42; not reverified in this invocation.
## Actual POST catalogue (40/40, runtime schema inventory PASS only)
Word (15): create_document, delete_document, get_document_overview, read_document_content, read_image, add_content_text, edit_content_text, delete_content_text, add_image, modify_image, apply_formatting, header_footer, page_margins, page_orientation, comments.
Excel (12): create_spreadsheet, delete_spreadsheet, read_tab, read_csv, list_tabs_in_spreadsheet, add_tab, delete_tab, edit_spreadsheet, add_content_text, delete_content_cell, create_chart, filter_tab.
PowerPoint (13): create_deck, delete_deck, add_slide, edit_slides, add_image, modify_image, insert_chart, insert_table, add_shape, read_slides, read_completedeck, read_individualslide, read_image.
All match pinned static catalogue. Nested schema and upstream models not yet inspected. Existing individual functional statuses in 08 unchanged, 16 Excel models retained; CAD nine tools runtime catalog NT. Xberg/CAD service ports only, not functional PASS. No functional calls, times not measured by operator.
## Next
Read specific nonsecret deployed model definitions for slides and sheet operations, and inspect authorized Xberg/CAD schema interfaces. No direct POST until explicit nonpersistent request consent and contract/side-effect verification. E1-B separately gated by isolated test state and consent. No config, production DB, source, model or container changes.