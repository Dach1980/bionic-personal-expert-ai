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