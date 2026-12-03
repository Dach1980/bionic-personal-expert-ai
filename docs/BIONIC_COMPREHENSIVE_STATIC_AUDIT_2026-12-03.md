# Комплексный статический аудит Bionic / Personal Expert AI — 2026-12-03

## Резюме и границы

Задание: [COMPREHENSIVE_BIONIC_AUDIT_TASK_2026-12-03.md](COMPREHENSIVE_BIONIC_AUDIT_TASK_2026-12-03.md). История испытаний: [BIONIC_CAPABILITY_AUDIT_2026-12-01.md](BIONIC_CAPABILITY_AUDIT_2026-12-01.md) (актуальная версия на момент чтения), [LOCAL_AGENT_ENVIRONMENT_AUDIT_2026-12-03.md](LOCAL_AGENT_ENVIRONMENT_AUDIT_2026-12-03.md).

Рекомендуется сохранить Bionic как агентный интерфейс и оркестратор, PEA как систему инженерных оригиналов, версий, обработки и авторизованного retrieval; адаптировать геометрические механизмы ConstructDrawingAI как отдельный вычислительный слой. CAD Craft — средство построения и исследования CAD-модели, не доказанный анализатор существующей ПСД. Приоритет перед модернизацией: доказуемая корректность инженерных данных, устойчивость SSE, неизменяемые версии результатов и авторизация. Не заменять Qwen3.5-9B. Никаких новых runtime PASS в этом проходе: предыдущие результаты заимствованы из журнала с указанием статуса, source-level выводы отделены от наблюдений оператора. Полная динамическая инвентаризация пользовательских MCP/Skills невозможна без доступа к стенду. Не выполнялся исчерпывающий построчный security review всех файлов и всех транзитивных зависимостей.

## Версии и методика

| Локальный репозиторий (D:/Projects) | HEAD | status entries |
|---|---|---:|
| bionic-personal-expert-ai | 46b01dd7f6ae2cecc4a24f762805e49a8f4fafdd | 1 |
| Personal_Expert_AI | d2cc831e65d7d05153f4e28c55a54aec54f4356d | 0 |
| Personal_Expert_AI_Web | 308a9f16e2c7eeed60a92ce4daf41db1806abe97 | 0 |
| ConstructDrawingAI | 4dd6b7c904003927ffed373f357f582030159085 | 10 |

Все main по предыдущей диагностике. Git ls-files, rev-parse, status (GIT_OPTIONAL_LOCKS=0 и адресный safe.directory), Select-String, чтение исходников и разбор OpenAPI JSON PowerShell. Не выполнялись pull/reset/clean, сборка, установка, миграции или тесты. Локальный Bionic HEAD не содержит актуальную удалённую документацию; журнал прочитан напрямую из main GitHub. Ссылки на строки ниже относятся к локальному snapshot; dirty entries оставлены без изменений, поэтому не утверждается побайтовое совпадение каждого рабочего файла с HEAD.

Windows/PowerShell/Git/read-only D:/Projects доступны; WSL E_ACCESSDENIED, Docker API permission denied, kubectl без контекста, LM Studio localhost:1234 отказ, HTTP 8000 /health ранее 200 без доказанной идентичности. Эти ограничения не означают неисправность стенда. Исторически оператор использовал WSL2 k3d, Bionic 30000, PEA 8000, LM Studio через WSL host endpoint; не считать адрес постоянным. Историческая модель Qwen3.5-9B context 16384, Nomic 768-dimensional; параметры не менялись.

Статусы: R-PASS — историческое доказанное исполнение; CODE — подтверждена реализация/регистрация, не runtime; PARTIAL — неполный результат; FAIL — наблюдавшийся дефект; BLOCKED — текущая проверка недоступна; NT — не проверено. Если операция зарегистрирована, но не испытана, CODE/NT.

## A. Инвентаризация Skills, инструментов и маршрутов

| Skill / механизм | Статус | Решение |
|---|---|---|
| dataset-analysis | CODE/NT | сохранить, проверять вычисления |
| shell-data-workbench | CODE/NT | сохранить, изолировать |
| structured-extraction | PARTIAL (STRUCT-16) | адаптировать, schema/provenance |
| document-comparison | PARTIAL, текстовый сценарий из журнала | адаптировать для версий PEA |
| document-generation | R-PASS Typst генерация, PARTIAL содержание | сохранить |
| document-coauthoring | CODE/NT | исследовать |
| image-analysis | FAIL для доказанного маршрута изображения | адаптировать |
| database | CODE/NT | ограничить read-only |
| presentation-builder | CODE/NT | сохранить HTML/reveal, не считать PPTX |
| document-conversion-api | R-PASS вызов, FAIL качество повреждённого текста; PARTIAL таблицы | адаптировать |
| typst | R-PASS генерация PDF | сохранить |
| office-documents | PARTIAL | адаптировать общий adapter |
| office-spreadsheets | PARTIAL | сохранить вычисления, адаптировать выдачу |
| office-presentations | CODE/NT | испытать |
| dataset-search | CODE/NT | сохранить с проверкой scope |
| scheduled-tasks | CODE, runtime BLOCKED | восстановить только после этапа аудита |
| пользовательские Skills / выбранные OpenAPI / MCP apps | CODE динамическая регистрация, фактический перечень BLOCKED | инвентаризировать на стенде |

Доказательства: crates/builtin-skills/lib.rs:61–179 — девять встроенных пакетов; crates/tool-runtime/skills.rs:36,112–116 — сборка перечня; connector_network.rs:146–176,212–221,361–389 — генерация документации и dataset-search/scheduled-tasks; system_tool_sources.rs:63–83,141–217 — пять встроенных OpenAPI, выбор DB spec и overrides. .agents/skills — инструменты разработки, не автоматически пользовательские runtime Skills.

crates/tool-runtime/tool_catalog.rs:5–13 — семь фиксированных chat tools: run_bash, read_file, write_file, edit_file, run_python, discover_mcp_apps, call_mcp_app. Первые пять имеют исторические ограниченные PASS (A02/A04/F01); MCP discovery/call — CODE/NT (есть ошибки выбора в журнале). pea_search добавляется условно при передаче PeaRetrievalContext (tool_dispatcher.rs:29, pea_retrieval.rs:444–472). В интерактивном chat_generate контекст None (ui_chat_orchestrator.rs:145–154): FAIL функциональной интеграции, не отсутствие backend поиска.

Маршруты web-server/main.rs:112–140: api_pipeline, api_keys, audit_trail, console, datasets, documents, history, integrations, mcp_api_keys, mcp_apps, oauth2, oauth_clients, openapi_specs, agent_harness, mcp, models, model_requests, providers, pipelines, pea, profile, projects, rate_limits, scheduled_tasks, skills, system_prompt, team, web_search, teams. CODE регистрации, индивидуальная авторизация/HTTP ответы не все проверены. Данные не запрашивались.

## B. Office: полный каталог операций и контракты

Источник: crates/dagger-pipeline/office-tools/server/catalog.py:26–65; crates/tool-runtime/system_specs/office/{documents,spreadsheets,presentations}.openapi.json — фактически разобраны все paths POST, multipart schema. Ниже перечислены все 40 операций; в скобках обязательные поля, остальные существенные параметры после точки с запятой. file_path обозначает API schema, а не гарантию корректного runtime remapping.

### Word (15)
| Операция | Контракт | Статус |
|---|---|---|
| create_document | directory,file_name,content; metadata | R-PASS DOCX, FAIL имя/MIME |
| delete_document | file_path | CODE/NT, destructive |
| get_document_overview | file_path | FAIL 422 |
| read_document_content | file_path; page_index | FAIL 422 |
| read_image | file_path,annotation | CODE/NT |
| add_content_text | file_path,identifier,text; position | CODE/NT |
| edit_content_text | file_path,identifier,new_text | CODE/NT |
| delete_content_text | file_path,identifier; scope,collapse_whitespace | CODE/NT |
| add_image | file_path,image_path,identifier; position,width,height | CODE/NT |
| modify_image | file_path,image_index,operation; rotation,flip,brightness,contrast | CODE/NT |
| apply_formatting | file_path,identifier; bold,italic,underline,strikethrough,font_size,font_color | CODE/NT |
| header_footer | file_path,action,area; section_index,content,link_to_previous | CODE/NT |
| page_margins | file_path,action; section_index,top,bottom,left,right | CODE/NT |
| page_orientation | file_path,action; section_index,orientation | CODE/NT |
| comments | file_path,action; identifier,text,author,comment_id | CODE/NT |

Historically OFFICE-03–05 verified ZIP/OOXML, actual Word opening after rename; OFFICE-15/16 verified table and all seven creation block types in synthetic documents. Generic output.bin and application/octet-stream remain defects. OFFICE-17 established historical registration replacement, previous binary physically retained; not proven lost/deleted.

### Excel (12)
| Операция | Контракт | Статус |
|---|---|---|
| create_spreadsheet | directory,file_name,sheets | R-PASS XLSX/caches; PARTIAL fidelity; FAIL name/MIME |
| delete_spreadsheet | file_path | CODE/NT, destructive |
| read_tab | file_path,tab_index; cell_range,include_formulas,max_rows,max_cols,compact | CODE/NT |
| read_csv | file_path; delimiter,encoding,has_header,row_limit,compact | CODE/NT |
| list_tabs_in_spreadsheet | file_path | CODE/NT |
| add_tab | file_path,tab_name; sheet_data | CODE/NT |
| delete_tab | file_path,tab_index | CODE/NT |
| edit_spreadsheet | file_path,operations | CODE/NT |
| add_content_text | file_path,tab_index,cell,value | CODE/NT |
| delete_content_cell | file_path,tab_index,cell | CODE/NT |
| create_chart | file_path,sheet,data_range,chart_type; title,position,categories_column,include_header | CODE/NT |
| filter_tab | file_path,tab_index,filters; cell_range,match_all,use_headers,include_diagnostics,compact | CODE/NT |

EXCEL-08/09: genuine XLSX 9774 bytes, four sheets, CRC PASS, numeric values and blank preserved, three formulas cached 61.7 / 61.7 / 2; no repeat required. Boolean values preserved semantically but serialized as TRUE()/FALSE(). LibreOffice 25.2.3.2 evidence EXCEL-07. EXCEL-06 inspected deployed helper: timeout default 30 s, subprocess soffice, replaces file if output exists, bool ignored by create_spreadsheet; missing semantic validation -> false success candidate, not reproduced failure. EXCEL-05 staged models include discriminated union of edit operations; exact installed source not present in pinned local adapter checkout, do not claim all 16 executed. Native Microsoft Excel opening remains NT. Formula vs literal string and external-link restrictions mandatory.

### PowerPoint (13)
| Операция | Контракт | Статус |
|---|---|---|
| create_deck | directory,file_name,slides; metadata | CODE/NT |
| delete_deck | file_path | CODE/NT, destructive |
| add_slide | file_path,index; layout,title,subtitle,bullets | CODE/NT |
| edit_slides | file_path,operations; metadata | CODE/NT |
| add_image | file_path,image_path,slide_index; x,y,width,height | CODE/NT |
| modify_image | file_path,slide_index,image_index,operation; rotation,flip,brightness,contrast,crop edges | CODE/NT |
| insert_chart | presentation_path,slide_index,spreadsheet_path,sheet_name,data_range; chart_type,title,position,include_header | CODE/NT |
| insert_table | file_path,slide_index,rows; header,x,y,width,height | CODE/NT |
| add_shape | file_path,slide_index,shape_type; x,y,width,height,fill_color,line_color,line_width,text,text_color,font_size | CODE/NT |
| read_slides | file_path; start,end | CODE/NT |
| read_completedeck | file_path | CODE/NT |
| read_individualslide | file_path,slide_index | CODE/NT |
| read_image | file_path,annotation | CODE/NT |

### Общий механизм и дефекты
- system_specs -> generated Skill -> runtime-injected Python function -> connector_functions.rs:315–372 maps byte/binary to VFS file_path(s) -> multipart HTTP -> Office server. Не импортировать функцию как обычный Python package. Коллизия исходного file_path и alias file_path — исторический FAIL OFFICE-08; распространяется как риск на все file operations, не утверждать FAIL каждой.
- common.py:55–70 uploads into per-request temp root, basename validation :18–23, nested input merge; :73–96 first annotation assumed Pydantic model, hence str.model_validate error observed OFFICE-07. :89–92 global call lock/import root changes; :104–106 selects last file from rglob, no explicit output identity. Risk returning uploaded source or wrong object with multiple files, equal basename overwrite, large memory read; not demonstrated. :101–102 raw exception detail HTTP422, sanitize required.
- main.py:37–49 server attempts MIME from filename and Content-Disposition, but runtime connector_functions.rs:483–499 builds function-specific output path output.ext; generic binary response loses actual name/MIME (FAIL verified). Require validated signature + declared format + safe original filename; no invented suffix.
- db/queries/generated_outputs.sql:71–97 upsert on conversation_id,path replaces object_id, filename, hash; historical OFFICE-17 registration replacement verified. Immutable version IDs required; retention and GC separate. SQL :65–69 owner predicate, generated_output_download.rs:9–18 permission check — necessary but not complete proof of tenant isolation.
- Tests present: office-tools/tests/test_catalog.py, test_import_isolation.py, test_server.py, test_upstream_smoke.py, test_validate.py. None executed. Staged upstream commit not proven from deployed image marker; pin image digest and dependency provenance.

## C. Инженерные документы — высший функциональный приоритет

| Компонент | Поддержка по коду/истории | Статус / пригодность |
|---|---|---|
| document conversion | POST /extract multipart files, chunking_strategy, combine_under_n_chars,new_after_n_chars,multipage_sections | R-PASS вызов; FAIL качество русского текста; PARTIAL таблицы |
| Typst | POST /compile multipart files | R-PASS генерация, проверять PDF и lineage |
| Kreuzberg RAG | crates/rag-engine/src/kreuzberg_api.rs:52–112 detect magic/extension MIME -> extract -> chunk | CODE, адаптировать для вспомогательного извлечения |
| PDF таблицы | TABLE-01 оригинал: counts.tables=0, Markdown text | PARTIAL, настоящие ячейки/структура не приняты |
| image-analysis | исторический IMAGE-14: сохранённые запросы не содержали стандартные image markers; текстовая обработка не равна vision | FAIL маршрута, не менять модель |
| structured extraction | STRUCT-15/16: fresh original read, 17/18 полей, 12/18 evidence mapping | PARTIAL; нужны JSON Schema и полное provenance |
| PEA PDF | app/processing/adapters.py:70–132 PyMuPDF native text/blocks/embedded images; pdf_enrichment.py:164–210 RGB render + Tesseract :115–130 + bbox transform :62–92 | R-PASS worker; FAIL часть текста; сохранить, quality gate |
| PEA DOCX/XLSX/PPTX | adapters.py:135,189,247,298 original OOXML extract + assets | CODE; сохранять |
| PEA persistence | worker.py:33–84 tenant-scoped lease/heartbeat/process; :112–160 hash + manifest/asset provenance; storage/file_store.py:124–131 verified reads | CODE/R-PASS processing; authoritative |
| ConstructDrawingAI PDF | ingest/pdf.py:48–54,173–197 vector paths/source bbox + raster handoff | CODE; адаптировать |
| DXF/DWG | ingest/dxf.py:72,108–112 ezdxf, DWG external ODA conditional | CODE; no guaranteed DWG runtime |
| IFC | ingest/ifc.py:54–61 ifcopenshell/placement | CODE; conditional dependency |
| raster | ingest/image.py:19–25 PIL; raster.py:22–45 render/tile; ingest/ocr.py:31–45 Tesseract | CODE; OCR not semantic vision |
| CIR geometry | cir/schema.py:101–358 text/dimensions/scale/titleblock/revision/connections/entities/views/sheets; geometry.py:25–158; spatial_relations.py:34 | CODE; adapt as normalized model |
| perception | backend/detect.py:41,186–211 configurable tiled detector; perception/detector.py:64,187 training/inference | CODE; weights and accuracy NT |
| discipline analysis | discipline_analyzers/vk.py:75; backend/app.py:126–172 ground,takeoff,qa,rfi,description | CODE; adapt deterministic checks, not trust as verified conclusions |
| CAD Craft | crates/dagger-pipeline/cad-craft-mcp-app/src/backend.rs:17–33; main.rs:41–105,120–133,208–210 | CODE/NT; optional CAD visualization, not proven original-file import |

CAD Craft actual allowed tool names: open_cadcraft, command_line, script, execute, list_commands, inspect_drawing, query_entities, render, cancel. Upstream stdio subprocess per drawing, conversations owner scope main.rs:66–105, backend.rs:172–217; 16 sessions, 24h idle TTL, 6 MiB reply, 60s request timeout, session restart loses active drawings. Inspect/query geometry in live drawing versus visual snapshot; no claimed standalone DWG/PDF importer in inspected wrapper. Resource read exposes HTML MCP app with historical snapshot; healthz and MCP endpoint. Unit tests main.rs:241–280 check context and cross-conversation IDs; smoke.py and loader.test.cjs present, not run. Upstream command surface and direct endpoint auth must be verified, not assumed secure.

PEA previous P02 30 pages, 1427 fragments, 52 artifacts, verified original SHA; native corrupted Cyrillic despite high character count. OCR quality control requires ground truth, not confidence alone. Quality gate: script ratio, glyph anomalies, native vs OCR comparison, numeric/unit consistency, page coordinate origin; keep raw/native/OCR/canonical separately. Exclude unreliable fragments from default search, never silently fabricate text.

Recommended engineering contract: immutable source version/hash -> page raster/native geometry -> OCR word boxes -> CIR entity IDs, geometry type/unit/scale/confidence/source bbox -> deterministic takeoff/rules -> PEA fragment IDs -> Bionic cited assessment. No automatic approval based solely on LLM output; engineer confirms ambiguous dimensions.

## D. RAG, data and agency

| Mechanism | Evidence (Bionic unless stated) | Status / decision |
|---|---|---|
| indexing | rag-engine/src/main.rs:45–106 load/extract/chunk store; :119–163 embedding loop | CODE; preserve general RAG, PEA authoritative |
| embedding | main.rs:193–249 trims, configurable endpoints/model via Rig; pgvector storage :139–146 | CODE; historical Nomic registration/test; end-to-end NT |
| failed embedding | main.rs:153–163 sets processed TRUE on failure | CODE risk of skipped retries; verify queue recovery |
| dataset retrieval | connector_network.rs:228–249 owner/team/project context; :378–383 virtual search host and chunk paths; :511,683–684 dispatch | CODE/NT; tenant tests |
| dataset MCP | handlers/mcp/datasets_mcp.rs:137–216 API key team check; :346–359 search; :423–491 tool definitions | CODE/NT |
| metadata | rag-engine/src/main.rs:65–80 page_number for Unstructured/Kreuzberg; db/queries/chunks.sql:48–60 team filter | CODE; verify source/page stability |
| database MCP | postgres-mcp/src/handlers/sql.rs:18–35 max 10000 result rows; sql_utils.rs:43,236 parameter parsing/binding | CODE/NT; execution limits and actual DB grants not proven, row truncate after fetching is not DB resource bound |
| dataset analysis / shell | builtin skills + BashKit and Python tools | CODE; arithmetic/simple file PASS only; not full analysis |
| PEA retrieval | tool-runtime/pea_retrieval.rs:67–136 issue scope, :158 revoke, :216–235 search, :258 citation validation, :337–384 result contract, max20/1MiB :12–13 | CODE scheduled; ordinary chat FAIL missing context |
| PEA API | app/api/routes.py:202–215 project search tenant check; app/api/delegation.py:98–194 binding/grant; storage/repositories.py:36–85 tenant/project predicates | CODE; explicit scope; cross-tenant runtime NT |
| UI PEA Web | src/components/DocumentWorkspace.tsx, ChatPanel.tsx; services/api/{client,oidc,sse}.ts; tests/sse.test.ts,tenant-selection.test.ts | CODE inventory; actual interaction not retested |

Agent context: context_builder.rs:73–117 constructs request and attachments; :173–231 history selection with budget, groups tool exchanges :231–254, user message preservation not guaranteed (historical Jinja failure B01). ui_chat_orchestrator.rs:145–225 stream channel, limits and persistence; :262–272 scheduled loop; tool_execution_loop.rs:6–20 bounded max turns; cron/src/main.rs:11–26 default 20, :44–95 dispatch, :145–240 owner/project/grant. Do not conclude all interactive calls have identical limit: 28-action historical failure. Rate limit source limits.rs:10–36 not equivalent to action/time/duplicate limits.

SSE historical STREAM-17 direct local model 102.668s PASS, STREAM-18 Bionic similar prompt FAIL; three nginx ~60s timeouts correlated with ongoing inference, last model generation 167.3s. No explicit heartbeat in prior source audit, proxy flush/buffer exact behavior still uncertain. Need keepalive through entire authenticated chain, cancellation, final status, observability of event types and idle gap; no speculative single root cause. No source changes.

## E. Security, deployment, tests

- VFS protection: tool-runtime/lazy_fs.rs:57 read-only mount, test :346; connector_functions.rs:420–458 validates allowed paths; sandbox/bashkit/network.rs:9–47 applies SandboxNetwork errors. Test canonical traversal, symlink handling, cross-conversation, host file visibility; do not infer safe isolation from code alone. STRUCT-07/08 negative test was different conversation (STRUCT-13 correction); STRUCT-16 fresh original works. Same-conversation persistence not proven universally.
- DB attachment relation RLS disabled in historical STRUCT-12, explicit owner/role/grants matter. No vulnerability proven. PEA has tenant-scoped tests tests/integration/test_postgres_tenant_isolation.py and test_identity_table_rls.py; no runtime repeat.
- Connectors max response 20 MiB, timeout 30s (connector_functions.rs:20–21), CAD limits above; check input sizes too, queue time, concurrency, disk retention. Never log unredacted payload, response body, tokens; request_recorder.rs and telemetry paths require dedicated privacy test. No real secret config read.
- Stack manifest infra-as-code/stack.yaml:44,114–147 integration-simulator, Bionic, DB migration, cron, rag, xberg 1.0.14, CLI gateway, Office/CAD latest. Previous operator pod snapshot 10/11 Ready, PostgreSQL, nginx, OAuth2 proxy and above components; cron CreateContainerConfigError. Mutable latest tags are reproducibility risk. Historical Office deployed digest recorded in journal OFFICE-09; exact source image provenance not established. Keycloak managed tenant claim and local Stack Operator patch from prior backlog; do not change.
- Tracked/test file inventory: Bionic 1489 tracked/19 filename-pattern test candidates, PEA 189/27, Web 53/3, Construct 216/38. Counts are not number of individual tests nor coverage. Bionic integration-testing/tests/{api_keys,console,documents,multi_user,oauth_clients,openapi_specs,providers}_test.rs; sandbox/tests/bashkit.rs; agent-harness/tests.rs and ui_chat_orchestrator_tests.rs; tool-runtime/test_async.rs; MCP handler tests; in-file Rust tests not represented by file count. PEA unit tests adapters/pdf_enrichment/ocr/storage/LLM, API delegation/security and queue; Construct test_cir_geometry/invariants/roundtrip/spatial_relations, test_ingest_formats, detection/connectivity/takeoff/VK/grounding. Test sources inventoried, suites not executed.
- Dependencies: Rust Cargo.lock, Python Office requirements.txt and upstream staging, PEA pyproject.toml, frontend package-lock.json. No SBOM/CVE scan, license determination or installed version comparison executed; supply-chain scan is NT. Avoid exposing cloud providers or credentials, verify egress at deployment and fail closed.

## F. Consolidated defects and priorities (no duplicated entries)

| ID | Priority | Finding / acceptance |
|---|---|---|
| F01 | P0 | SSE idle timeout, historical FAIL; three >120s synthetic sessions finish, terminal event, no orphan generation; disconnect cancels |
| F02 | P0 | Context truncation/Jinja and repeated tools B01/B02; preserve last user and complete tool groups, server action/time limit and duplicate stop |
| F03 | P0 | Engineering corrupted text and weak table/field grounding P04; quality gate, exact ground truth and citations |
| F04 | P0 | image input not sent to model in observed route; verify actual image part and answer on synthetic image without model switch; otherwise fail honestly |
| F05 | P0 | interactive PEA retrieval absent P06; authorized scope, actual fragments, no caller-controlled tenant bypass |
| F06 | P0 | Office adapter signature and file alias collision, observed 422; common contract tests for all file-bearing operations |
| F07 | P0 | artifact name/MIME and version replacement; original bytes, signature, hash, immutable historical links |
| F08 | P0 | false-success formula recalc and wrong input/output identity risks; explicit validation/recalc status, protect literals and external links |
| F09 | P0 | tenant/VFS/DB grants/egress not proven S01; isolated negative tests, no secrets or real documents |
| F10 | P1 | UI effective context mismatch B03; read effective config and verify persistence only after authorization |
| F11 | P1 | generated Skill docs mismatch schema and invalid JSON B04/B05; schema validation, bounded output |
| F12 | P1 | cron unavailable S03, Keycloak claim/session S02; reproducible runtime configuration and scheduled grant lifecycle |
| F13 | P1 | deployment pin/Stack Operator S04; image identity, upstream commit, rollback procedure |
| F14 | P1 | ingestion failed embeddings marked processed; test recoverability, bounded retries, dimensional validation |
| F15 | P1 | output selection rglob last and temp upload same-name collisions; explicit identity, multi-file test |
| F16 | P1 | unbounded or poorly scoped resources/error details; input caps, SQL grants/timeout, sanitized errors/retention |
| F17 | P2 | PEA inspector ordering/raw JSON P05; page navigation and evidence view |
| F18 | P2 | PPTX, coauthoring, charts, filtering, CAD feature coverage unverified; evaluate before adding new features |

P0 includes risks requiring release gates, not necessarily confirmed exploits. F07 historical logical replacement not physical loss. F09 disabled RLS is a finding, not proof of breach. F11 separate from actual adapter invocation failures.

## G. Integration map / decisions

| Layer | Keep | Adapt / investigate |
|---|---|---|
| Bionic UI/agent | Skills, tool orchestration, model routing, generated files, interactive UX | SSE, context, artifact versioning, scope |
| Office/Typst | native OOXML and Typst builders | shared adapter, safe artifact handling, formula validation |
| PEA storage and engineering processing | originals, SHA, versions, tenant/project, manifests, worker | quality gate, geometry extension, evidence retrieval |
| ConstructDrawingAI | CIR, PDF/DXF/IFC ingestion, spatial relations, detector adapter, deterministic VK/takeoff | isolate library/service; validate dependencies/weights/license/accuracy; do not copy full app |
| CAD Craft | optional CAD authoring/preview | investigate import, geometry querying and session persistence; not replacement for CIR |
| RAG | Bionic general knowledge, PEA project authoritative | server-side retrieval bridge, avoid duplicated indexing as source of truth |
| PEA Web | independent document workspace | link evidence/versions and controlled Bionic handoff |

Flow: PEA original -> verified extraction -> canonical fragments + optional CIR -> authorized project search -> Bionic tool result with fragment ID/version/page/locator -> model report -> Office/Typst validated artifact -> immutable record. Dataset RAG and external connector data must be explicitly labelled, never treated as PEA authoritative original. Design only, no implementation approved.

## H. Single next dynamic audit package

Operator only, after approval. Read-only preflight, one pasted WSL Bash command, no installation, no secret/config/body printing, no kubectl exec, no changes, no network publication. Explicit kubeconfig/context path from known historical environment, no default-cluster fallback; if missing skip. Docker names may reveal local deployment names only; no image/env/inspect secrets. Local endpoint probes discard body, do not request inference. Output bounded; no file creation.

~~~bash
bash -s <<'AUDIT'
set -u
printf '\n== inventory ==\n'
for p in git docker kubectl curl; do command -v "$p" || true; done
for r in bionic-personal-expert-ai Personal_Expert_AI Personal_Expert_AI_Web ConstructDrawingAI; do
  d="/mnt/d/Projects/$r"
  if [ -d "$d" ]; then
    printf '%s ' "$r"
    GIT_OPTIONAL_LOCKS=0 git -C "$d" -c "safe.directory=$d" rev-parse --short HEAD 2>/dev/null || true
    GIT_OPTIONAL_LOCKS=0 git -C "$d" -c "safe.directory=$d" status --porcelain 2>/dev/null | wc -l
  fi
done
printf '\n== docker ==\n'
timeout 10 docker version --format '{{.Client.Version}} / {{.Server.Version}}' 2>/dev/null || echo BLOCKED
timeout 10 docker ps --format '{{.Names}} | {{.Status}}' 2>/dev/null | head -40
printf '\n== k3d ==\n'
k="$HOME/.kube/pea-work-k3d.yaml"
if [ -r "$k" ]; then
  kubectl --kubeconfig "$k" --context k3d-k3d-bionic --request-timeout=8s get pods -n bionic-gpt --no-headers 2>/dev/null | head -40
  kubectl --kubeconfig "$k" --context k3d-k3d-bionic --request-timeout=8s get deployments -n bionic-gpt --no-headers 2>/dev/null | head -40
  kubectl --kubeconfig "$k" --context k3d-k3d-bionic --request-timeout=8s get services -n bionic-gpt -o custom-columns='NAME:.metadata.name,TYPE:.spec.type' 2>/dev/null | head -40
else echo 'BLOCKED: kubeconfig unavailable'; fi
printf '\n== local HTTP status only ==\n'
for url in http://127.0.0.1:8000/health http://127.0.0.1:30000/ http://172.30.240.1:1234/v1/models; do
  printf '%s ' "$url"
  curl --noproxy '*' --max-time 5 -s -o /dev/null -w '%{http_code}\n' "$url" || true
done
AUDIT
~~~

Historical LM endpoint is only a candidate; if no response do not scan or change it. Pipelines can hide command exit status; empty output is NOT PASS. If access granted, subsequent read-only checks use named resources and aggregate counts only: pod readiness/image digests, reason counts for cron, SSE timeout marker counts (no raw logs), effective model context metadata without tokens, registry counts, schema/RLS role flags (no data), generated artifact counts and hash match for synthetic fixtures. Exact commands depend on preflight returned resource names and role authorization.

### Functional suite — separate approval, isolated synthetic workspace only

All following NOT executed. Creating conversations, files, drawings or database records changes state; do not run on operational tenant. Prepare disposable fixture namespace/tenant, no real data, no secrets, no external network/inference provider. Do not delete resources during audit. Preserve artifacts and identifiers until separately authorized cleanup. Existing PASS baseline tests not repeated unless regression after remediation.

| ID | Group / fixture | Expected acceptance |
|---|---|---|
| T01 | SSE direct baseline already PASS; authenticated Bionic bounded synthetic text >120s, tool sequence | first event latency, max gap, exactly one terminal status, cancel ends backend generation; no 60s timeout |
| T02 | long context + repeated read tool, current user anchor | no Jinja, bounded steps, no duplicate loop, explicit limit |
| T03 | Office existing synthetic DOCX read overview/content, XLSX read_tab/list tabs/CSV | exact VFS path and HTTP success; previous FAIL read operations are regression tests after fix, no duplicate baseline creation |
| T04 | DOCX copy edit text/table/format/header/footer/margins/orientation/comments/image (non-destructive copies) | exact page/paragraph values, OOXML opens, each artifact stable ID |
| T05 | Excel existing native workbook open in Excel without saving; edit copy add tab/cell/chart/filter/batch | no repair, preserve expected cached 61.7/61.7/2 and types, report failed recalc; invalid formula and literal leading '=' distinguished |
| T06 | PPTX synthetic 2 slides, shapes/table/image/chart sourced from synthetic workbook | valid OOXML, index/order/data accurate, read operations agree, filename/MIME correct |
| T07 | Artifact versions same operation twice, same/different conversations | SHA/size/magic, owner checks, historical links unchanged; no silent fallback to content.md |
| T08 | PDF synthetic table and two revisions, Cyrillic with malformed font mapping and raster version | correct row/column/numbers, exact source page/bbox, quality gate excludes corrupt text; distinguish table text vs cells |
| T09 | Raster synthetic 3 labelled geometric figures; vector PDF/DXF/IFC fixtures; scale+known lengths | distinguish image bytes delivered to model vs OCR; CIR geometry/rules accurate, unknowns explicit; no model change |
| T10 | CAD Craft isolated drawing with rectangle and known dimensions, query_entities/inspect/render | deterministic geometry, snapshot bounded, other conversation ID denied, expired session reported |
| T11 | Structured extraction two pipelines + known prior diameter, comparison two revisions | schema valid, all 18 fields and direct field-level evidence, zero invented facts |
| T12 | RAG synthetic two projects, known unique terms and semantic synonyms, embedding failure fixture | correct project/tenant, stable fragment/page citations, no retrieval across scope, recoverable failure |
| T13 | Dataset search / database read-only synthetic fixture / shell workbench | numeric totals exact, parameterized query, bounded rows/time, denied cross-scope and writes without executing destructive statement |
| T14 | MCP discover/call, coauthor, reveal presentation, Typst | explicit tool contract, valid output, no unauthorized resource/network, no stale artifact |
| T15 | scheduled retrieval with isolated task approval | owner/project/expiring grant, bounded steps, citations, revocation; cron readiness prerequisite |
| T16 | security negative suite using two synthetic accounts | denial for other object's ID, path outside VFS, unauthorized egress/cloud fallback, no raw secrets; no probing real users |

For T03–T06 do not run delete_document/delete_spreadsheet/delete_deck, delete_tab/delete_content_cell/delete_content_text in this phase. Those registered destructive operations remain CODE/NT until a separately approved disposable deletion suite. Acceptance gate: all P0 functional regressions closed by verified implementation + isolated tests, not by narrative; exact revisions/digests and bounded evidence recorded. No automatic retries when failure indicates incorrect input contract. For model tests keep Qwen3.5-9B unchanged; if visual capability unavailable, mark blocked.

## I. Conclusion

Sufficient local read access to define integration architecture and prioritized baseline. High confidence in existence of Office, agent, RAG and CAD adapter code; mixed historical functional results. Not production-ready for autonomous engineering verification until P0 gates satisfied. Highest-value immediate work after approval: SSE and file/artifact integrity, engineering extraction quality and authentic retrieval. Static review cannot close deployed authorization, runtime catalog, image routing and upstream dependency provenance. No local source, settings, model, containers or DB modified; this Markdown is sole deliverable.
