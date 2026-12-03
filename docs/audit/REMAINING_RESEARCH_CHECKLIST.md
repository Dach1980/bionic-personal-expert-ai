# Реестр оставшихся исследований Bionic / Personal Expert AI
Дата: 2026-12-03. Контроль полноты исследования, не разрешение на изменение приложения.
Источники: [комплексный статический аудит](../BIONIC_COMPREHENSIVE_STATIC_AUDIT_2026-12-03.md), [история практических испытаний](../BIONIC_CAPABILITY_AUDIT_2026-12-01.md), [диагностика доступа](../LOCAL_AGENT_ENVIRONMENT_AUDIT_2026-12-03.md).
Статусы: PASS — ограниченное практическое подтверждение; PARTIAL — частично; FAIL — наблюдавшийся дефект; CODE/NT — изучено статически, не испытано; BLOCKED — недоступно. Не выдавать статический анализ за runtime PASS. Не повторять подтвержденные тесты без причины. Работать пакетами, не по одной функции. Qwen3.5-9B не менять. Синтетические данные, изолированная область, отдельное согласование испытаний с записью состояния и удаления. При общем блокере отметить все зависимые операции BLOCKED, продолжать независимые группы. 

## 01 Office — Excel
Исторически 1 из 12 функций испытана (не показатель полной готовности). Статический каталог всех 12 изучен.
| Функция | Статус |
|---|---|
| create_spreadsheet | PASS создание XLSX и 3 формулы; PARTIAL bool fidelity; FAIL имя/MIME; Microsoft Excel opening NT |
| add_content_text | CODE/NT |
| add_tab | CODE/NT |
| create_chart | CODE/NT |
| delete_content_cell | CODE/NT |
| delete_spreadsheet | CODE/NT |
| delete_tab | CODE/NT |
| edit_spreadsheet | CODE/NT |
| filter_tab | CODE/NT |
| list_tabs_in_spreadsheet | CODE/NT |
| read_csv | CODE/NT |
| read_tab | CODE/NT |
### 16 моделей edit_spreadsheet — все CODE/NT
- [ ] set_cell
- [ ] append_rows
- [ ] rename_sheet
- [ ] format_cells
- [ ] merge_cells
- [ ] unmerge_cells
- [ ] set_column_width
- [ ] set_row_height
- [ ] freeze_panes
- [ ] add_named_range
- [ ] delete_named_range
- [ ] add_data_validation
- [ ] add_conditional_formatting
- [ ] set_auto_filter
- [ ] set_number_format
- [ ] add_image
Пакет T03/T05/T07: проверка исходного XLSX, чтение/CSV, пакет редактирования копии, диаграммы, фильтры, типы/формулы/кэш, сохранность версий, ошибки и атомарность. Отдельно проверить каждую операцию по результатам пакета. Удаления только отдельный disposable deletion suite.

## 02 Office — Word и PowerPoint
Word: create_document PASS ограниченно (7 блоков, базовое открытие Word); get_document_overview и read_document_content FAIL 422, повтор после исправления; остальные 12 CODE/NT:
- [ ] delete_document
- [ ] read_image
- [ ] add_content_text
- [ ] edit_content_text
- [ ] delete_content_text
- [ ] add_image
- [ ] modify_image
- [ ] apply_formatting
- [ ] header_footer
- [ ] page_margins
- [ ] page_orientation
- [ ] comments
PowerPoint: все 13 CODE/NT:
- [ ] create_deck
- [ ] delete_deck
- [ ] add_slide
- [ ] edit_slides
- [ ] add_image
- [ ] modify_image
- [ ] insert_chart
- [ ] insert_table
- [ ] add_shape
- [ ] read_slides
- [ ] read_completedeck
- [ ] read_individualslide
- [ ] read_image
T03/T04/T06/T07: общие адаптеры и контракты, корректность бинарных форматов, открытие, чтение, редактирование копий, изображения, таблицы, диаграммы, неизменяемые ссылки. Общие дефекты не дублировать. 

## 03 Инженерные документы / CAD Craft
Все 8 инструментов CAD Craft CODE/NT:
- [ ] open_cadcraft
- [ ] command_line
- [ ] script
- [ ] execute
- [ ] list_commands
- [ ] inspect_drawing
- [ ] query_entities
- [ ] render
- [ ] cancel
Примечание: перечисление статического отчета фактически содержит 9 имен, хотя прежнее резюме называло 8; уточнить runtime catalog, не скрывать расхождение.
T08–T11: CAD синтетическая модель, геометрия, размеры, единицы, импорт существующих форматов (не предполагать поддержку), render, изоляция сессий; PDF/OCR/Kreuzberg, таблицы, исходные изображения в LLM, ConstructDrawingAI CIR и VK/takeoff, структурированные данные и сравнение версий. Исторические результаты PARTIAL/FAIL сохраняются.

## 04 RAG Engine
- [ ] T12 индексация, Nomic embeddings, поиск по синтетическим проектам, релевантность, источники/страницы, восстановление failed embedding.
- [ ] Авторизованный interactive PEA retrieval (исторический FAIL отсутствующего контекста).
## 05 Работа с данными
- [ ] T13 Database, Dataset Analysis, Dataset Search, Shell Data Workbench: корректные вычисления, ограниченные read-only запросы, scope, лимиты.
## 06 Агентные возможности
- [ ] T01/T02 SSE, отмена, terminal status, context, bounded tools, duplicate detection (регрессии известных дефектов).
- [ ] T14 coauthoring, presentation-builder, Typst (не повторять базовую генерацию PDF).
- [ ] T15 scheduled tasks, grant lifecycle, cron readiness; BLOCKED до доступности.
## 07 MCP
- [ ] T14 фактический runtime каталог, discovery/call синтетического локального MCP, права, ошибки, отсутствие неразрешенных сетевых вызовов.
## 08 Безопасность
- [ ] T16 tenant/VFS/DB/egress, две синтетические учетные записи, отрицательные тесты, секреты и логи, supply-chain provenance, лимиты и хранение; отдельное согласование.
## 09 Комплексное инженерное испытание (добавлено T17)
- [ ] Изолированный синтетический комплект: исходный PDF с текстом/таблицей/чертежом, две версии, известные эталонные диаметры, длины и уклоны, отсутствующий параметр.
- [ ] Загрузка и неизменяемое хранение оригиналов SHA, извлечение и quality gate, CIR/геометрия при поддержке, OCR и multimodal отдельно, authorized retrieval, вопросы с проверяемыми источниками, сравнение редакций и реестр замечаний.
- [ ] Формирование настоящих DOCX/XLSX/PDF, проверка типов/формул/содержания/цитат/версий, отсутствие вымышленных фактов, отсутствие межпроектных утечек, корректные ошибки, пользовательский сценарий завершения.
- [ ] Gate: все критические требования P0 закрыты подтвержденными регрессиями; инженерная приемка, не автоматическое одобрение ПСД.
## Правила отчетности
Репозиторий Dach1980/bionic-personal-expert-ai, main. Новые Markdown отчеты в docs/audit/03_dynamic/ (испытания), docs/audit/04_security/, docs/audit/05_integration/, docs/audit/06_final/; задания docs/audit/tasks/. Указывать точный filename в каждом задании. Исторические документы не перемещать. Обновлять этот реестр после каждого пакета, сохранять ссылки на доказательства и SHA; не подменять BLOCKED на PASS. Исходники/конфигурации/рабочие контейнеры/БД не менять без отдельного согласования.
