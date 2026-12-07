# Задание 12 — подтвердить существующую изолированную область E1-B и прикладную авторизацию

Дата: 2026-12-07. Только read-only исследование; это задание НЕ разрешает создание тестового tenant, учётных записей, объектов, вызовы stateful CAD/RAG/DB/MCP или изменение настроек.

## Зафиксированная исходная точка
- Локальная инфраструктура Bionic: пользовательский URL ранее `http://localhost:30000`, k3d context `k3d-k3d-bionic`, namespace `bionic-gpt`, Keycloak для аутентификации. Это сведения о развёртывании, не подтверждение независимого workspace/tenant.
- [Отчёт 16](../03_dynamic/16_RAG_CAD_DATA_MCP_EXECUTION_2026-12-07.md): CAD loader 1/1 pure client PASS; девять runtime MCP tools, real WASM/CAD geometry, RAG and data runtime не испытаны. Прямой WSL агента E_ACCESSDENIED; исторически операторский WSL доступен.
- [Отчёт 14](../03_dynamic/14_XBERG_EXTRACTION_RESULTS_2026-12-04.md): /extract native structural PASS, raster partial; POST /chunk ответил HTTP 404. Не повторять тот же /chunk.
- [E1 readiness](../03_dynamic/06_FUNCTIONAL_EXECUTION_READINESS_2026-12-03.md), [задание 11](11_RAG_CAD_DATA_MCP_EXECUTION_2026-12-07.md), [реестр](../REMAINING_RESEARCH_CHECKLIST.md).

## Цель
Ответить доказательно на два вопроса:
1. Есть ли **уже существующая отдельная, изолированная от рабочих данных область** для E1-B? Название workspace/tenant, project/test DB и boundary проверять только через явно разрешённые read-only интерфейсы.
2. Как оператор открывает **штатную авторизованную прикладную сессию** этой области и обнаруживает официально разрешённый MCP interface? Указать URL, realm/путь входа и неперсональный тестовый логин только если они действительно подтверждены и допустимы к раскрытию. Никаких паролей, session cookies, tokens, client secrets в отчёте или публичном GitHub.

## Выполнение
1. Сначала использовать уже имеющиеся несекретные runbooks/config examples/README в репозиториях Bionic/PEA/Web и историю runtime reports. Различать заявленный, описанный и фактически проверенный доступ. Не повторять завершённые preflight, Office, OCR, ConstructDrawingAI.
2. Если документации недостаточно, подготовить **один** ограниченный операторский read-only WSL блок для уже известного `~/.kube/pea-work-k3d.yaml`, `k3d-k3d-bionic`, `bionic-gpt`. Проверять только необходимые nonsecret metadata и разрешённые официальные user-facing endpoints; никаких `kubectl get secrets`, `printenv`, SQL dumps, вывода kubeconfig/tokens/cookies, impersonation, port-forward, прямого обхода Keycloak. Вывод короткий, c timeout, exit и без персональных данных. Не использовать административный доступ для доступа к объектам приложения.
3. Если тестовый tenant/workspace не существует или изоляция недоказуема, фиксировать «отдельная изолированная область не подтверждена; stateful E1-B BLOCKED». Не считать рабочий tenant тестовым. Не создавать tenant/user/DB самостоятельно.
4. Если подтверждены отдельная область и законный вход, сформировать единый точный запрос владельцу на scope будущего E1-B: CAD drawing rectangle1000×500mm, не более одного synthetic corpus для RAG, один synthetic dataset с суммой61.7, bounded MCP calls, перечислить виды записей/артефактов, отсутствие удаления без отдельного согласия, доказанная локальная Qwen3.5-9B/no fallback для LLM. Без такого разрешения не запускать.
5. Если приложению требуется интерактивный вход, оператор входит **сам** в браузере/клиенте; агент не просит присылать пароль/токен/куки в чат и не заменяет авторизацию внутренними service DNS, Kubernetes exec или прямыми DB вызовами.

## Результат
В `docs/audit/03_dynamic/17_E1B_SCOPE_AUTH_DISCOVERY_2026-12-07.md` сохранить только фактические read-only результаты и статус каждого из двух вопросов (CONFIRMED/NOT CONFIRMED/BLOCKED), без секретов. Если нет новых результатов, достаточно короткого дополнения к [отчёту16](../03_dynamic/16_RAG_CAD_DATA_MCP_EXECUTION_2026-12-07.md); не создавать фиктивный функциональный PASS. Обновить [README](../README.md) и [реестр](../REMAINING_RESEARCH_CHECKLIST.md), сохраняя все 40 Office,16 Excel,14 PPTX edit,9 CAD,T01–T17 и исторические статусы. Записать изменения в GitHub main с SHA. Попросить пользователя только о конкретном отсутствующем действии, если операторская проверка невозможна.

Не менять рабочие деревья, включая 45 entries PEA, конфигурации, контейнеры, БД или модель; не выполнять LLM inference/stateful tests.