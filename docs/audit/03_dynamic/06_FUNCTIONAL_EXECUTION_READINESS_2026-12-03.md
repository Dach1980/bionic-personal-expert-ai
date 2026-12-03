# 06 — Допуск к функциональному исполнению, 2026-12-03

Задание [03](../tasks/03_RUNTIME_EXECUTION_AND_TEST_READINESS_2026-12-03.md). Источник программы: [04 T01–T17](04_FUNCTIONAL_TEST_PACKAGES_2026-12-03.md), [реестр](../REMAINING_RESEARCH_CHECKLIST.md). Новая проверка WSL заблокирована, операторский результат ожидается. READY означает готовность разрешенной операции к запуску, не факт выполнения. NEEDS_APPROVAL означает зависимость от явного согласования и подтвержденных prerequisite; BLOCKED означает недоступный интерфейс/предпосылку. Никакие тестовые записи пока не созданы.

| Пакет | Допуск сейчас | Минимальная предпосылка / доказательство |
|---|---|---|
| WSL preflight | READY оператором / BLOCKED агентом | существующий блок 03, Git Bash syntax exit0, WSL exit-1 |
| T01 SSE | BLOCKED | известный timeout; regression после исправления, isolated auth и inference |
| T02 context | BLOCKED | known Jinja/loop дефект; regression после исправления |
| T03 Office read | BLOCKED | известные 422, репрезентативный regression после исправления |
| T04 Word | BLOCKED | T03/T07 shared gate, copy only |
| T05 Excel | NEEDS_APPROVAL/BLOCKED | независимое открытие существующего XLSX без сохранения допустимо при наличии fixture; file operations T03 gate, 16 моделей runtime schema |
| T06 PPTX | NEEDS_APPROVAL | independent create_deck после readiness, последующие операции shared gate |
| T07 artifact | BLOCKED | known logical version replacement/MIME дефект, regression after fix |
| T08 PDF/OCR/Kreuzberg | NEEDS_APPROVAL | authorized isolated fixture and ready doc-engine/PEA worker; independent extraction first |
| T09 geometry/vision | NEEDS_APPROVAL/BLOCKED | deterministic supported formats independently; vision known route FAIL, no model switch |
| T10 CAD | NEEDS_APPROVAL | ready CAD/MCP, actual tools/list, session owner scope |
| T11 structured/comparison | NEEDS_APPROVAL | bounded synthetic original/schema; known incomplete evidence regression after fix |
| T12 RAG | NEEDS_APPROVAL/BLOCKED | independent synthetic dataset index/search; interactive pea_search missing context, BLOCKED |
| T13 data | NEEDS_APPROVAL | approved test dataset/read-only role, no writes to operational DB |
| T14 MCP/agent | NEEDS_APPROVAL | authenticated local synthetic session and actual schema |
| T15 scheduled | BLOCKED | historical cron error; confirm readiness, grants/task approval |
| T16 security | NEEDS_APPROVAL | two isolated test principals, negative tests only synthetic; scope proof before any state creation |
| T17 E2E | BLOCKED | P0 regression gates, authorized retrieval and integrity, other prerequisites |

Full coverage unchanged: 40 Office operations, 16 Excel models, 9 CAD names (8 upstream + wrapper), all T01–T17. Exact operation matrix in document 04; do not duplicate or narrow it. Readiness not runtime PASS. Direct execution without operator currently possible only for local read-only source/docs, GitHub documentation, syntax checks; no authorized WSL or test runtime session demonstrated.

## Proposed first package E1 (T08 + independent T09/T11, T12/T10 conditional)

Single consent request: authorize **one isolated engineering package** on an already available explicitly separate test tenant/workspace and test database, not operational tenant/DB. Require operator to identify approved test account(s), isolation (two synthetic principals for scope test), local-only authenticated Bionic/PEA interface and available services. No credentials in chat, no new config/cluster, no changes to model or workers. If no separate test state exists, BLOCKED; do not provision automatically.

Create only in approved isolated state: one synthetic project, two versioned PDF fixtures (V1/V2, <=3 pages <=1MiB each) with text/table/vector diagram, optional PNG shapes and DXF rectangle <=1MiB each, at most two synthetic chats, one test dataset if authorized and one CAD drawing if supported. Ground truth: K1 diameter110→160, length24.5m slope0.008; K2 diameter200 length37.2m slope null; total61.7m, one change and one missing parameter. DXF rectangle 1000x500mm area0.5m². Use fixture manifest, SHA256, stable source page/locator. Possible effects: synthetic attachments, versions, fragments/chunks, dataset embeddings, tool call records, model usage, temporary CAD session, generated output metadata in isolated state; no removal or teardown until separately approved. No inference until explicit approval of unchanged Qwen3.5-9B local-only/no fallback verified. Do not create new tenant/account or alter roles unless separately approved outside this task.

Execution in one grouped run after consent and preflight: (1) verify isolation/readiness and actual schema; (2) upload fixtures to isolated PEA and compare extraction/OCR/table cells to manifest; use Kreuzberg extract on approved original, verify exact values, quality and provenance; (3) deterministic geometry validation using existing available ConstructDrawingAI/CIR, no dependencies installation; (4) structured extraction/comparison only if local inference/authorization approved and no known regression rerun; (5) independent dataset retrieval and CAD discovery/rectangle if runtime permits; PEA interactive retrieval blocked until context fix, visual route blocked until evidence; (6) save only sanitized evidence, no automatic retry. No new T17 run until prerequisites closed. If any subcomponent blocked, continue independent permitted parts. Limits per document 04: <=8 actions/scenario, <=180s model turn, <=10min per group, top_k<=5, CAD<=60s, output<=2MiB; stop on scope ambiguity, 422, loss of file, wrong schema, cloud egress, resource exceedance; do not retry failed known defects before correction. Acceptance: exact expected values/units/null, actual table cells distinct from Markdown, direct provenance, exact rectangle geometry, zero cross-project leaks, no fabricated facts; report independent statuses. All state changes conditional on consent and separate test environment.

## Next required action
Return output of existing WSL package, then evaluate service readiness and seek single explicit E1 consent on confirmed isolation. No state-changing execution now. If preflight passes but authenticated runtime session is unavailable to agent, operator involvement still required; do not promise autonomy prematurely.