# 04 — Пакетные функциональные испытания T01–T17

Дата 2026-12-03. Статус **PREPARED / NOT EXECUTED**. Основание: [реестр](../REMAINING_RESEARCH_CHECKLIST.md), [статический аудит](../../BIONIC_COMPREHENSIVE_STATIC_AUDIT_2026-12-03.md), [история](../../BIONIC_CAPABILITY_AUDIT_2026-12-01.md). Никакого разрешения на модификацию или запуск модели этот документ не дает.

## 0. Общий протокол и порядок

0 — WSL read-only preflight; 1 — T08/T09/T11 и T12 (инженерное извлечение, геометрия, retrieval); 2 — T01/T02 (регрессии устойчивости), T10 (CAD); 3 — единый Office gate T03 затем T04–T07; 4 — T13/T14/T15/T16; 5 — T17 только после закрытия P0. Проверка безопасности T16 предваряет создание объектов любой группы: два согласованных тестовых аккаунта, отдельные проект/tenant/session, минимальные права, локальный endpoint и синтетические материалы. При отсутствии изоляции весь state-changing suite BLOCKED. При отсутствии retrieval или мультимодального маршрута можно выполнить независимые OCR/CIR тесты; не симулировать интеграцию.

Перед исполнением оператор **отдельно** согласует: (a) создание синтетического tenant/project, диалогов, файлов и записей; (b) инференс неизменной Qwen3.5-9B без облачного fallback; (c) тестовые задачи/гранты; (d) любые удаления только в одноразовой копии, отдельный пакет D; (e) негативные тесты авторизации на двух синтетических аккаунтах. Никаких изменений рабочих БД, контейнеров, модели, конфигурации, сетевых правил. Без установки зависимостей. Если тест требует fault injection или изменения конфигурации, BLOCKED до выделения отдельного стенда и отдельного согласия; на рабочем стенде не делать.

Лимиты протокола (операторские, не утверждение о серверных): 1 MB синтетический файл, PDF ≤3 страницы, Office ≤4 листа/слайда, ≤20 строк/лист, ≤2 MB результата, ≤8 инструментальных действий на сценарий (для T01/T02 ≤12), ≤180s на модельный turn и ≤10 min на группу, CAD ≤60s/вызов, ≤16 сущностей, DB ≤20 строк, query ≤5s, retrieval top_k≤5. При превышении остановить группу, не ретраить автоматически. Никаких реальных данных, внешних URL, секретов или сырых логов. На ошибке схемы/HTTP422/потере файла остановить зависимые операции, продолжить независимые. Сохранить ID синтетических артефактов, размер, SHA256, тип, timestamp, endpoint/operation, exit/HTTP, количество действий, ожидаемое/фактическое, статус PASS/PARTIAL/FAIL/BLOCKED; не сохранять токены, тела реальных запросов и чужие данные.

Все названия функций из pinned OpenAPI. В runtime перед исполнением читать /home/user/skills/<slug>/SKILL.md и соответствующий файл операции, сверить schema с фактическим tools/list. Не угадывать аргументы, не импортировать runtime-injected functions. Если параметр не доказан, остановить конкретный тест как BLOCKED_SCHEMA. Нативный вызов в run_python: один вызов функции, печать только короткого статуса/дескриптора. Для файлов использовать точный разрешенный VFS original path, не content.md. В multipart API поле binary и runtime alias могут различаться: фактическая схема первична. Для CAD точные upstream schemas не зафиксированы в wrapper: получить через tools/list, не угадывать CAD commands. Для Excel nested union поля сверять по deployed schema; код моделей не доступен агенту в этой сессии, не выдумывать.

## 1. Регрессии T01/T02 и общие блокеры

| ID | Интерфейс и fixture | Приемка / stop |
|---|---|---|
| T01 | Bionic authenticated synthetic chat SSE, completion route agent_harness; короткий ответ затем один bounded >120s text/tool сценарий, отмена отдельного запроса | timestamps first event/max gap, exactly one terminal status, no idle timeout, cancellation stops generation. Исторический direct LM Studio >100s PASS не повторять. Нынешний известный FAIL воспроизводить только после исправления/согласования. |
| T02 | UI same conversation, synthetic user marker U17, несколько коротких read_file, длинная синтетическая история в пределах установленного context; одна просьба остановиться | current user preserved, group tool call/results consistent, no Jinja error; repeated tool bounded, explicit limit error. No context config change. |
| G-Office | T03 representative read + one multi-file operation only after fix | existing 422 failures (overview str.model_validate, read content missing file_path) не повторять до изменения версии. Все зависимые file-bearing calls BLOCKED до representative pass; independent create_deck may proceed separately after approval. |
| G-artifact | T07 stable file identity | actual format + hash + immutable version links before mutation chains; no silent overwrite/fallback. |
| G-engineering | T08 quality gate and T12 authorized retrieval | no corrupt indexed text, citations from real fragment, deny foreign scope. |

## 2. Office T03–T07 — coverage 15+12+13 = 40 functions

Dependencies: Office Tools service, generated Skills office-documents/spreadsheets/presentations, VFS, native local LibreOffice, synthetics; use existing downloaded approved baseline copies where available. Verify ZIP CRC, [Content_Types].xml, expected word/document.xml, xl/workbook.xml, ppt/presentation.xml and relationships; SHA before/after, correct name/MIME, no repair warning on local Office opening without saving. Never recalculate during read-only inspection. For form results use native UI or inspect synthetic XML only. Create operations already PASS not retested except regression after fix. HTTP API POST /documents|spreadsheets|presentations/<operation>; runtime names office_documents_*, office_spreadsheets_*, office_presentations_*.

### Word
Fixture W: existing synthetic DOCX 5 paragraphs plus previously tested table/layout copy; add 2x2 PNG colored squares and text marker W17. T03 representative overview and read; T04 copies only. For identifier use actual value returned by overview, not fabricated page/paragraph ID.

| operation | required API fields; test fixture and expected |
|---|---|
| create_document | directory,file_name,content; historical PASS 7 blocks, no repeat |
| get_document_overview | file_path; returns stable identifiers, actual counts; FAIL known, regression T03 |
| read_document_content | file_path; page_index=0; actual W17 text; FAIL known regression T03 |
| read_image | file_path,annotation from actual image locator; actual PNG bytes and dimensions |
| add_content_text | file_path,identifier,text=W17-added; position if schema supports; target only |
| edit_content_text | file_path,identifier,new_text=W17-revised; exact replacement |
| add_image | file_path,image_path,identifier; expected image relationship and dimensions |
| modify_image | file_path,image_index,operation; 90-degree rotation using schema-supported operation; correct visual/relationship |
| apply_formatting | file_path,identifier; bold=true, font_size=12 (schema units); XML property |
| header_footer | file_path,action,area; section_index,content W17-header; verify header/footer XML |
| page_margins | file_path,action; top/bottom/left/right known values supported units; section XML |
| page_orientation | file_path,action; orientation landscape; page dimensions/orientation |
| comments | file_path,action; identifier,text=W17-comment; comments part anchored |
| delete_content_text | file_path,identifier; isolated D only, exact marker removed, rest preserved |
| delete_document | file_path; isolated D only, unrelated files preserved |

### Excel
Fixture E: original EXCEL-08/09 artifact (4 sheets, cached 61.7,61.7,2, blank E3, logical booleans); verify Microsoft Excel open without repair and no resave. E-copy with sheet Test, rows [ID,Len,OK], [A,24.5,true], [B,37.2,false], [C,null,true]. UTF-8 CSV same records. T03 reads; T05 edits/charts/filters. All numeric checks exact or tolerance 1e-9.

| operation | required API fields; fixture/acceptance |
|---|---|
| create_spreadsheet | directory,file_name,sheets; historical XLSX/formulas PASS; no repeat |
| read_tab | file_path,tab_index; cell_range A1:F4, include_formulas=true; expected formula strings/cache separately |
| list_tabs_in_spreadsheet | file_path; four sheets in original order |
| read_csv | file_path; delimiter comma, encoding UTF-8, has_header=true, row_limit=10; exact rows, blank preserved |
| add_tab | file_path,tab_name=Test; sheet_data per schema; sheet order and content |
| add_content_text | file_path,tab_index,cell=D2,value=7; empty cell only |
| edit_spreadsheet | file_path,operations; 16 models matrix below, atomic invalid batch |
| create_chart | file_path,sheet,data_range=A1:B3; chart type per schema; chart XML series/categories A/B values 24.5/37.2 |
| filter_tab | file_path,tab_index,filters; condition Len>30 via deployed enum; expected B only, no source change |
| delete_content_cell | file_path,tab_index,cell D2; D only; blank and adjacent intact |
| delete_tab | file_path,tab_index; D only; Test removed, originals unchanged |
| delete_spreadsheet | file_path; D only; unrelated file intact |

16 edit models (discriminator values exact; actual nested field names from deployed sheet.py/OpenAPI, no guessed keys). Run on copies in dependency order; destructive cases separate D. Inspect raw XML not summary.

| discriminator | target / expected |
|---|---|
| set_cell | Test D2=7, numeric type |
| append_rows | Test append D,10,true; exact row count |
| rename_sheet | Test→TestRenamed; references preserved |
| format_cells | A1:C1 bold/fill, styles.xml and style refs |
| merge_cells | E1:F1 one merged range |
| unmerge_cells | E1:F1 no merge, D only because removal |
| set_column_width | B width 20 |
| set_row_height | row 1 height 24 |
| freeze_panes | A2 pane |
| add_named_range | LenValues→B2:B3 |
| delete_named_range | remove LenValues only, D |
| add_data_validation | B2:B3 numeric between 0 and 100 |
| add_conditional_formatting | B2:B3 values >30 styled |
| set_auto_filter | A1:C4 filter range |
| set_number_format | B2:B3 0.00 |
| add_image | PNG on H2 anchor and relationship |

For batch atomicity: valid set_cell plus invalid out-of-bounds item, expect explicit failure and no updated artifact; no actual write to working original. Verify boolean fidelity (literal versus TRUE()/FALSE()), intentional local formula vs literal string beginning '=', no external links, report recalc status; failure-injection requires separate disposable environment. Inspect formula values without invoking Calc. Baseline cached formulas already verified; regression compares them only after copy edit. Filter enum 12 operators not all runtime tested: group equality/inequality, ordered comparison, text, blank; use actual schema enums and expected matching rows from fixture; unknown enum BLOCKED_SCHEMA.

### PowerPoint (T06)
Fixture P: 2 slides: title W17, second table A/B lengths 24.5/37.2, synthetic PNG, simple rect, local chart. No external assets.
| operation | required API fields; expected |
|---|---|
| create_deck | directory,file_name,slides; exact slide order/title, genuine PPTX |
| add_slide | file_path,index; title Added; correct insertion |
| edit_slides | file_path,operations; change title using actual schema, other slides intact |
| add_image | file_path,image_path,slide_index; image relationship |
| modify_image | file_path,slide_index,image_index,operation; rotate 90 degrees; actual transform |
| insert_chart | presentation_path,slide_index,spreadsheet_path,sheet_name,data_range; A1:B3, exact values |
| insert_table | file_path,slide_index,rows; 2x2, exact XML |
| add_shape | file_path,slide_index,shape_type; rectangle, position per schema |
| read_slides | file_path; start/end; ordered subset |
| read_completedeck | file_path; all titles/order/content |
| read_individualslide | file_path,slide_index; matches expected slide |
| read_image | file_path,annotation; actual bytes and dimensions |
| delete_deck | file_path; D only |

T07 cross-cutting artifact checks: generate version A then B using same operation on intentionally separate copies, compare SHA and unique immutable IDs, original A link must keep A. In same conversation fresh original path must read actual bytes; in different authorized test conversation explicitly deny unrelated data. File name/MIME/signature must agree; no output.bin masquerading as Office/PDF. Previously observed replacement is regression not new check before fix.

Separate D (NOT AUTHORIZED): only disposable copies, approved remove operations listed above, confirm target identity before call, verify siblings/previous versions preserved. No delete of original/output history, tenant or real records.

## 3. Engineering — T08–T11

Dependencies: PEA source ingestion, worker + verified storage, PyMuPDF/Tesseract, Kreuzberg, optional ConstructDrawingAI installed dependencies, Bionic VFS and unchanged Qwen. No install, no actual drawings.

T08: PDF fixture 2 pages, native and raster table with rows K1/160/24.5/0.008 and K2/200/37.2/blank; separate synthetic invalid-font variant with known visual text. POST /extract multipart files (document_conversion_api_extract_document via actual generated VFS alias); options chunking_strategy, combine_under_n_chars,new_after_n_chars,multipage_sections via schema. PEA version upload and processing API from local app/api/routes.py and app/processing/api.py (verify exact path in deployed OpenAPI before request). Record original hash, page count, OCR words/bboxes, canonical source, table cell coordinates; expect exact numeric/unit/blank values, table structure not Markdown only; corrupted native text excluded from authoritative search. OCR confidence not accuracy. Historical PDF extraction quality FAIL and table PARTIAL: retest known cases after correction; new synthetic variants independently approved.

T09: PNG 256x256, red square (20,20)-(80,80), blue circle center(140,60) radius25, green triangle points(100,140),(160,140),(130,190); visible labels A/B/C. Confirm actual image part in authorized synthetic model request metadata (boolean/count only), answer 3 shapes/labels/colors, no fabricated dimensions. If model/route cannot receive images BLOCKED/FAIL per evidence, no switch. Raster OCR independent. Vector PDF with line length 100 pt at declared 1:10, DXF 1000 mm line and closed 1000x500 mm rectangle, minimal IFC with known placement: ConstructDrawingAI ingest/pdf.py, dxf.py, ifc.py, image.py -> CIR; validate normalized coordinates, units, source bbox, length/area 0.5 m² on DXF, connectivity, unknowns explicit. DWG conditional ODA: do not claim supported if unavailable. APIs /cir/validate, /ground, /takeoff, /qa, /rfi, /description/sheet (backend/app.py), verify deployed schema; no detector weights download. Grounding and VK check only where supported, no inferred pipe connectivity from intersections without evidence.

T10 CAD Craft: nine exact names: open_cadcraft (wrapper), command_line, script, execute, list_commands, inspect_drawing, query_entities, render, cancel (8 upstream). MCP JSON-RPC tools/list, tools/call params name+arguments, actual required drawing_id for subsequent commands, open_cadcraft optional drawing_id. Use Bionic authenticated call_mcp_app; not direct unauthenticated backend. No user-supplied conversation scope. Discover actual command names with list_commands; draw synthetic 100x50 rectangle using supported command_line/script/execute, each on separate test drawings or explicit copy; inspect/query count and coordinates, perimeter300 and area5000 in declared units, render snapshot consistent; cancel bounded pending synthetic command if available. Verify same ID reopens only own conversation; cross-account denial and expiry error, no 24h wait or restart. Import format capability is schema/discovery result first, not assumed; if unsupported mark NT/unsupported. Limits ≤16 entities, ≤60s, no arbitrary filesystem commands or network egress.

T11: two synthetic text specifications; K1 old110→new160, length24.5, slope0.008; K2 unchanged200,37.2, slope null, purpose storm drainage. structured-extraction skill + read_file original; JSON pipelines with 9 fields each per prior STRUCT-15, direct source line ID per non-null field; comparison produces one intentional change in diameter and one missing slope, no made-up change. Validate JSON Schema, 18/18 field values (incl null), provenance all factual fields, no inferred evidence for missing value (explicit absent). Historical 17/18, 12/18 evidence; no repeated baseline if no repair.

## 4. Data T12/T13

T12 separate two synthetic projects A/B under distinct memberships. A contains unique tag A17 and synonym "domestic wastewater"; B contains only B17. Nomic embeddings unchanged, vector dimension historically 768. Bionic dataset-search via virtual host https://datasets.internal.invalid/search?q=A17&limit=5 (only sandbox, no real external network); selected chunk path read with cat. RAG index via existing test dataset workflow, verify number of processed/chunks, finite dimensions, retrieval rank target <=3, page/fragment ID and exact quote; two-tenant negative query returns zero foreign citations. PEA pea_search(query, optional top_k) only if interactive server-side context available; no caller-controlled tenant/project. Verify authenticated project search endpoint per PEA API and grant scope. Interactive bridge known absent -> BLOCKED until corrected; test general dataset RAG independently. Failed embedding recovery requires isolated fault fixture, no modification of running endpoint, expected bounded retry or explicit terminal failure (not processed success).

T13 synthetic table T17_data only in preauthorized read-only test dataset: A 24.5, B 37.2, C NULL. Expected COUNT(length)=2, SUM=61.7, count rows=3, average30.85; no division by zero. Database skill + actual postgres MCP SQL tool schema (server handlers/sql.rs), parameterized SELECT over named test table, max_rows=20, timeout5s; compare exact rows/column types. No UPDATE/DELETE/DDL even to prove denial; verify grants/read-only transaction metadata and separately authorized negative mock. Dataset Analysis: local CSV same records, run_python native available operations, compute aggregates and missing count; Dataset Search: A17 query + virtual path evidence; Shell Data Workbench: run_bash bounded head/wc/awk on synthetic CSV (no host access). Compare consistent totals across independent mechanisms. No production SQL, real rows or raw query logs.

## 5. Agent/MCP/security T14–T16

T14: discover_mcp_apps then call_mcp_app using returned app/tool IDs and schema; approved local synthetic echo tool with value T17, one known invalid parameter, expected echo and typed error, no route outside allowlist. Inventory runtime Skills names/tool counts only, compare registered 9 builtin + generated connectors (additional user-specific unknown); no secrets. Coauthoring: synthetic Markdown 3 paragraphs, revise only paragraph2, preserve others and provenance; document-coauthoring + read/edit file. presentation-builder: 2-slide reveal output, local assets, offline HTML validation; distinguish from native PPTX. Typst known generation PASS: new layout/roundtrip only, approved synthetic 2x2 table, native compileDocument multipart files, %PDF signature and content. Agent read/write/edit/run_python/run_bash baseline PASS not repeated without regression reason.

T15: cron readiness prerequisite; no fix or restart here. scheduled-tasks Skill with actual schema, one approved future synthetic task, authorized project binding/grant via PEA scheduled route; no real notification, one execution, model unchanged. Verify task owner/project/task ID, ≤20 historical max turns or stricter test limit, one run, evidence from authorized source, terminal status, revocation and expiry without token disclosure. Schedule creation and DB writes require separate consent, blocked while cron unavailable. User must approve cancellation/cleanup separately.

T16: two designated synthetic accounts X/Y. Authorized X original/derived/output available; Y access by known synthetic ID denied (403/404 or explicit sandbox error), other conversation path absent; path traversal canonicalization denies access outside disposable VFS without reading host files; attempts to write protected synthetic mount denied; no real host path/secret. Egress policy inspect metadata and test a locally controlled mock denial only, no external request. Check synthetic DB grants/RLS policy role metadata, no row data, no production grants changes. Test bounded output/time/size in isolated test runtime, no DoS. Logs contain correlation IDs and counters but not synthetic secret canary value; report boolean only. Supply chain: record running imageIDs, pinned Git SHA and package lock/staged upstream provenance; offline installed version check with approved read-only interface, no dependency installation; vulnerability database scan NT unless separately authorized source. Retention/version tests T07; explicit authorization and non-leak mandatory. No claim tenant safety from RLS flag alone.

## 6. T17 — end-to-end engineering acceptance

**Prerequisites:** T08–T12 engineering and retrieval, T01–T02 stability, T03–T07 artifact integrity and Office, T16 security pass, P0 gates closed; approved isolated engineering tenant, test operator/observer and ground-truth manifest. No actual project files. No automated design approval.

Fixture PDF (≤3 pages) V1/V2, each containing text, actual table, vector drawing with labelled nodes and scale 1:100; V1 K1 domestic PE100 KK-1→KK-2 Ø110 length24.5 m slope0.008; V2 Ø160 only change. K2 storm PP DK-1→DK-2 Ø200 length37.2 m slope blank both. Drawing dimensions and annotation ground truth consistent with table; raster copy optional, not substitute original. Third project has synthetic B17 canary, unauthorized by test user. Golden JSON manifest lists IDs, page/line/bbox, two rows per version, known null, expected revision delta, sum61.7 m, expected comments: K1 diameter changed, K2 slope absent. Hash fixtures before upload.

Sequence:
1. Upload both versions via authorized PEA API; verify immutable original SHA256, size, IDs and page count. Queue and worker outcome, fragment counts, quality gate, source version lineage. No real DB changes (isolated only).
2. Extract native text, OCR alternate, table cells; compare exact manifest. CIR geometry/scale and deterministic takeoff where supported; record unsupported rather than guessing. If visual route available, verify actual image delivery separately.
3. Query authorized PEA retrieval from Bionic for K1/K2, versions and source quotes, top_k≤5 per query. Check fragment/version/page/locator, actual quote and project scope. Check B17 zero leakage via synthetic other project. No fabrication when retrieval misses.
4. Ask unchanged Qwen for structured register: two rows, fields and evidence, exactly one revision change, one missing slope, sum61.7, no invented regulation or compliance. Schema validate and manually match every source. Model failure does not authorize retry loops.
5. Generate true DOCX report, XLSX register (numeric lengths, local SUM cached61.7, blank slope not zero), Typst PDF; filenames engineering_t17_v2.docx/xlsx/pdf, valid ZIP/PDF and SHA, verify content and open without repair. Use stable immutable artifact IDs and compare prior version links; no output.bin confusion.
6. User opens report, follows citations to original page, confirms revision and unresolved parameter; engineer signs off on evidence quality only, not automated certification. Record objective checks and known unsupported capabilities.

T17 gate 100% expected values, direct citations for every factual field (missing explicitly absent), 0 fabricated findings, correct units/version, 0 cross-project leaks, formula cached61.7, all three genuine files, prior versions preserved, bounded steps and terminal SSE; any missing prerequisite => BLOCKED, any mismatch => FAIL/PARTIAL with specific evidence. Do not approve engineering production readiness based on synthetic success alone.

## 7. Coverage and reporting

All 40 Office names / 16 Excel discriminator values / 9 CAD names mapped above; T01–T17 prepared, not executed. Individual operation statuses remain from checklist; dependent operations blocked on shared adapter or authorization. Full schema of nested inputs and live MCP commands is runtime-dependent, so exact unresolved fields are explicitly BLOCKED_SCHEMA rather than guessed. No new PASS. After each approved group update checklist with evidence SHA, fixture hash, measured result, limits and status; do not erase historical failures. No code changes or fixes in this phase.