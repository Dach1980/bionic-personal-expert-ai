# 05 — Runtime preflight results, 2026-12-03

Задание [03](../tasks/03_RUNTIME_EXECUTION_AND_TEST_READINESS_2026-12-03.md). Существующий [03 WSL package](03_WSL_DIAGNOSTIC_PACKAGE_2026-12-03.md) прочитан целиком, без перепроектирования. Предыдущий Windows preflight не повторялся.

## Новые фактические проверки
| Команда | Результат | Статус |
|---|---|---|
| wsl -d Ubuntu -- bash -n -c ':' | Wsl/E_ACCESSDENIED, WSL exit=-1 | BLOCKED |
| Git for Windows bash.exe -n (stdin: внутренний Bash-блок из документа 03, без here-doc оболочки) | exit=0 | PASS синтаксиса, не исполнения |
| полный операторский WSL package | вывод еще не получен | NOT EXECUTED/BLOCKED |

Проверка синтаксиса не обходит ограничения доступа и не выполняет команды пакета. Границы проверены: явный kubeconfig/context k3d-k3d-bionic; локальные HTTP запросы без перехода по redirects, ограниченные агрегаты логов, без вывода сырых логов, secret/config/body и без inference. Внешнего сетевого опубликования, установки, SQL writes, restart и удаления нет.

## Состояние доказательств

Исторически в отчете 02: PowerShell/Git доступны, Docker Engine permission denied, Kubernetes context недоступен, HTTP 8000=200, 30000=302, LM Studio Windows localhost:1234 transport failure. Это не повторные измерения. Состояние readiness, фактические image digests, cron, LM registry, агрегаты ошибок текущего WSL и runtime tool catalog пока BLOCKED; не переносить исторические результаты на текущий runtime без проверки. HTTP redirect не доказывает auth. Не получен операторский вывод; новых функциональных PASS нет. После его получения дополнить этот документ фактическими exit codes, bounded counts, digests и статусами.

## Действие оператора
Запустить целиком существующий Bash-блок из документа 03 в обычном Ubuntu WSL без sudo; передать вывод в текущий диалог. Пакет остается неизменным. До получения результата этап runtime не завершен. Никаких state-changing tests не запускалось.

## 2026-12-04 — фактический операторский preflight (WSL)
Источник: полный вывод существующего блока 03, предоставленный оператором в диалоге; точное время запуска не указано. DONE получен. Это не независимый доступ агента к WSL; functional suite не выполнялся.

| Проверка | Результат |
|---|---|
| timeout, git, docker, kubectl, curl, python3 | присутствуют |
| Git | 2.53.0, exit 0 |
| Docker client/server | 29.9.3 / 29.9.3, exit 0 |
| Docker ps | exit 0; personal-expert-postgres healthy; k3d serverlb, agent, server Up 3 days |
| kubectl | v1.36.1, Kustomize v5.8.1, exit 0 |
| pods/deployments/services/images/status/cron | все команды exit 0; 10/11 pods ready, 9/10 deployments ready |
| cron | 0/1, Pending, CreateContainerConfigError, 0 restarts, no imageID; исторический блокер сохраняется; конкретная причина сейчас не проверена |
| HTTP PEA /health | 200 curl exit 0, только доступность |
| HTTP Bionic / | 302 curl exit 0, не auth |
| LM Studio WSL host /v1/models | 200 curl exit 0; model_count 7, qwen3.5-9b_listed True; parser exit 0; не loaded/inference/no-fallback proof |
| nginx и bionic-gpt | каждый kubectl/parser exit 0, все 4 marker counts=0 (upstream timed out, error generating sse, no user query found, streaming failed); только bounded 30min/1000 lines/1MiB, не закрывает SSE regression |

| Repo | HEAD | status entries |
|---|---|---:|
| Bionic | 46b01dd7f6ae2cecc4a24f762805e49a8f4fafdd | 1 |
| PEA | d2cc831e65d7d05153f4e28c55a54aec54f4356d | 45 |
| PEA Web | 308a9f16e2c7eeed60a92ce4daf41db1806abe97 | 0 |
| ConstructDrawingAI | 4dd6b7c904003927ffed373f357f582030159085 | 10 |
Все HEAD/status exit 0. PEA 45 entries в WSL против 0 в предыдущем Windows snapshot; причина не установлена (возможны различия filemode/line endings или реальные изменения). Не сбрасывать, не считать это доказательством изменения кода агентом.

### Доказательство deployed images и readiness
Все перечисленные ниже кроме cron Running 1/1, restarts 0. Digest как сообщен kubelet; local imageID не обязательно registry manifest digest. Tag latest не гарантирует воспроизводимость, фактический digest сохранен.
| Component | Image tag | SHA256 |
|---|---|---|
| bionic-gpt | local-web:pea-46b01dd7 | 419b81509e6f522214194347765e77992199048e970d4a592681e6e239b1b42e |
| PostgreSQL | 18.1-system-trixie | 51bc94428be3df3e234447278e33803544a93d27a57a4b6af737f218d6472d12 |
| CAD Craft | latest | 72c549b839d4d45eb8de961c8c223ddcc3ee55ce9164de207125be1b0b83c6a4 |
| CLI gateway | 1.13.4 | c5d3f2960887bf0d71897d96215a6341276ab48ceb6cf8aa70d1faf60b88c9a2 |
| cron | 1.13.4 | absent |
| doc-engine Xberg | 1.0.14 | d43f4246d42843eb99efb45c0df3f5f0b28bd597af686572253a8c3e9139260d |
| integration-simulator | 1.13.4 | f5b372439511780891f110cf85d1c29100f69f924752b48db57e915d8bd26012 |
| nginx | 1.27.2 | bc5eac5eafc581aeda3008b4b1f07ebba230de2f27d47767129a6a905c84f470 |
| oauth2-proxy | v7.5.1 | 3c6012940d3cd71ecc67fd7783916df6d27972b520209af36e9567b9bdbc0c79 |
| office-tools | latest | 631c26b1ae7d7964f62c0cd5783d7bcff5d5a921cb3350e7d137799e23e3cb42 |
| rag-engine | 1.13.4 | b927f36a9b5514c17931bdc99de4eaa7dfd5579d73cdd46771a1f048b26fa2a8 |

Service inventory: 14 services, including bionic-gpt, DB r/ro/rw, CAD, CLI, doc, simulator, nginx, oauth2-proxy, office, rag (ClusterIP), keycloak ExternalName, nginx-development and postgres-development NodePort. Service existence does not prove authenticated access, security or isolated test tenancy.

### Admission
Operator preflight completed. Kubernetes reports core components ready, not functional correctness. PEA worker readiness, actual tool schemas, authenticated session, separate test workspace/database, test principals and local-only/no-fallback enforcement NOT PROVEN. No evidence of separate test DB in this inventory; the two PostgreSQL components are not evidence of test isolation. E1 state-changing execution BLOCKED pending explicit isolation and consent. No new functional E1 results; do not create report 07 yet. T15 remains BLOCKED. Preserve known Office/SSE/vision/retrieval/artefact defects; do not retest unchanged failure indiscriminately. Next request: confirm existing isolated test area and one consent for E1, no credentials, no provisioning or tests on working DB.